import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "ft_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 jam

interface SessionPayload {
  sub: string;
  role: "admin";
  iat: number;
  exp: number;
  jti: string;
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim() ?? "";
  if (secret.length >= 32) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET minimal 32 karakter wajib diset di environment produksi.");
  }
  // Fail-closed juga untuk secret yang kosong
  throw new Error("AUTH_SECRET belum dikonfigurasi di .env.");
}

function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}

function verifyScryptPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, saltHex, keyHex] = parts;
  if (!saltHex || !keyHex || keyHex.length !== 128) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(password, saltHex, 64);
    const expected = Buffer.from(keyHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyAdminCredentials(emailInput: string, passwordInput: string): boolean {
  const configuredEmail = getAdminEmail();
  const configuredHash = (process.env.ADMIN_PASSWORD_HASH ?? "").trim();

  if (!configuredEmail || !configuredHash) {
    return false;
  }

  const normalizedEmail = emailInput.trim().toLowerCase();
  const emailA = Buffer.from(normalizedEmail, "utf8");
  const emailB = Buffer.from(configuredEmail, "utf8");

  // Hindari short-circuit timing dengan tetap menjalankan scrypt meski email tidak cocok
  const emailMatch =
    emailA.length === emailB.length && crypto.timingSafeEqual(emailA, emailB);
  const passwordMatch = verifyScryptPassword(passwordInput, configuredHash);

  return emailMatch && passwordMatch;
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(email: string): string {
  const secret = getAuthSecret();
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: email.trim().toLowerCase(),
    role: "admin",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    jti: crypto.randomBytes(16).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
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

  const expectedSig = signPayload(encoded, secret);
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    if (
      parsed.role !== "admin" ||
      typeof parsed.sub !== "string" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.iat !== "number" ||
      parsed.exp <= now ||
      parsed.iat > now + 60
    ) {
      return null;
    }
    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<
  { session: SessionPayload; errorResponse?: never } | { session?: never; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "Sesi tidak valid atau telah berakhir. Silakan login kembali." },
        { status: 401 }
      ),
    };
  }
  return { session };
}

export function buildSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/**
 * Perlindungan CSRF: memverifikasi bahwa header Origin/Referer berasal dari host yang sama.
 */
export function assertSameOrigin(request: Request): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const host = request.headers.get("host")?.toLowerCase();
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  if (!host) {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
  }

  const allowedOrigins = new Set<string>([
    `http://${host}`,
    `https://${host}`,
  ]);

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSiteUrl) {
    try {
      allowedOrigins.add(new URL(configuredSiteUrl).origin.toLowerCase());
    } catch {
      // Abaikan jika format salah
    }
  }

  if (origin) {
    if (!allowedOrigins.has(origin.toLowerCase())) {
      return NextResponse.json(
        { error: "Akses ditolak (origin tidak sah)." },
        { status: 403 }
      );
    }
    return null;
  }

  if (referer) {
    try {
      const refOrigin = new URL(referer).origin.toLowerCase();
      if (!allowedOrigins.has(refOrigin)) {
        return NextResponse.json(
          { error: "Akses ditolak (referer tidak sah)." },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json(
        { error: "Akses ditolak (referer tidak valid)." },
        { status: 403 }
      );
    }
  }

  // Untuk API mutasi, tolak jika tidak ada Origin maupun Referer
  return NextResponse.json(
    { error: "Akses ditolak (header origin tidak ditemukan)." },
    { status: 403 }
  );
}
