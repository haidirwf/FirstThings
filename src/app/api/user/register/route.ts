import { NextResponse } from "next/server";
import { assertSameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  USER_SESSION_COOKIE_NAME,
  buildUserCookieOptions,
  createUserSessionToken,
  hashUserPassword,
} from "@/lib/user-auth";
import { getFirstZodError, userRegisterSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`user-reg:${ip}`, 5, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan pendaftaran. Coba lagi nanti." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = userRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Email sudah terdaftar. Silakan masuk." },
      { status: 409 }
    );
  }

  try {
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash: hashUserPassword(parsed.data.password),
      },
      select: { id: true, name: true, email: true },
    });

    const token = createUserSessionToken(user);
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(USER_SESSION_COOKIE_NAME, token, buildUserCookieOptions());
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch {
    return NextResponse.json({ error: "Gagal mendaftarkan akun." }, { status: 500 });
  }
}
