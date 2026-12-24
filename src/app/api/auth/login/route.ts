import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  assertSameOrigin,
  buildSessionCookieOptions,
  createSessionToken,
  verifyAdminCredentials,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getFirstZodError, loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`login:ip:${ip}`, 5, 15 * 60_000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Silakan coba lagi nanti." },
      {
        status: 429,
        headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
      }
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

  const emailKey = parsed.data.email.toLowerCase();
  const emailLimit = checkRateLimit(`login:email:${emailKey}`, 8, 15 * 60_000);
  if (!emailLimit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login untuk akun ini." },
      {
        status: 429,
        headers: { "Retry-After": String(emailLimit.retryAfterSeconds) },
      }
    );
  }

  const ok = verifyAdminCredentials(parsed.data.email, parsed.data.password);
  if (!ok) {
    return NextResponse.json(
      { error: "Email atau password tidak sesuai." },
      { status: 401 }
    );
  }

  try {
    const token = createSessionToken(parsed.data.email);
    const response = NextResponse.json({ ok: true, email: emailKey });
    response.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json(
      { error: "Konfigurasi autentikasi server belum lengkap." },
      { status: 500 }
    );
  }
}
