import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const USER_SESSION_COOKIE_NAME = "ft_user_session";
const USER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 hari

export interface UserSessionPayload {
  uid: string;
  email: string;
  name: string;
  role: "user";
  iat: number;
  exp: number;
  jti: string;
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim() ?? "";
  if (secret.length >= 32) return secret;
  throw new Error("AUTH_SECRET minimal 32 karakter wajib diset di .env.");
}

export function hashUserPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}

export function verifyUserPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, saltHex, keyHex] = parts;
  if (!saltHex || !keyHex || keyHex.length !== 128) return false;
  try {
    const derived = crypto.scryptSync(password, saltHex, 64);
    const expected = Buffer.from(keyHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function sign(encoded: string, secret: string): string {
  return crypto
    .createHmac("sha256", `${secret}:user`)
    .update(encoded)
    .digest("base64url");
}

export function createUserSessionToken(user: {
  id: string;
  email: string;
  name: string;
}): string {
  const secret = getAuthSecret();
  const now = Math.floor(Date.now() / 1000);
  const payload: UserSessionPayload = {
    uid: user.id,
    email: user.email.toLowerCase(),
    name: user.name,
    role: "user",
    iat: now,
    exp: now + USER_SESSION_TTL_SECONDS,
    jti: crypto.randomBytes(16).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${sign(encoded, secret)}`;
}

export function verifyUserSessionToken(
  token: string | undefined
): UserSessionPayload | null {
  if (!token) return null;
  let secret: string;
  try {
    secret = getAuthSecret();
  } catch {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = sign(encoded, secret);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<UserSessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    if (
      parsed.role !== "user" ||
      typeof parsed.uid !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.name !== "string" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.iat !== "number" ||
      parsed.exp <= now ||
      parsed.iat > now + 60
    ) {
      return null;
    }
    return parsed as UserSessionPayload;
  } catch {
    return null;
  }
}

export async function getUserSession(): Promise<UserSessionPayload | null> {
  const store = await cookies();
  return verifyUserSessionToken(store.get(USER_SESSION_COOKIE_NAME)?.value);
}

export async function requireUserSession(): Promise<
  | { session: UserSessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getUserSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "Silakan masuk ke akun terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  return { session };
}

export function buildUserCookieOptions(maxAge = USER_SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
