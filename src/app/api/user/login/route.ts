import { NextResponse } from "next/server";
import { assertSameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  USER_SESSION_COOKIE_NAME,
  buildUserCookieOptions,
  createUserSessionToken,
  verifyUserPassword,
} from "@/lib/user-auth";
import { getFirstZodError, loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`user-login:${ip}`, 8, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan masuk. Coba lagi nanti." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, passwordHash: true },
  });

  if (!user || !verifyUserPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Email atau password tidak sesuai." },
      { status: 401 }
    );
  }

  const token = createUserSessionToken(user);
  const res = NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
  });
  res.cookies.set(USER_SESSION_COOKIE_NAME, token, buildUserCookieOptions());
  res.headers.set("Cache-Control", "no-store");
  return res;
}
