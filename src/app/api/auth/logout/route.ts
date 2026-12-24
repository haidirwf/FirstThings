import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  assertSameOrigin,
  buildSessionCookieOptions,
} from "@/lib/auth";

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", buildSessionCookieOptions(0));
  response.headers.set("Cache-Control", "no-store");
  return response;
}
