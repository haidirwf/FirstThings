import { NextResponse } from "next/server";
import { assertSameOrigin } from "@/lib/auth";
import {
  USER_SESSION_COOKIE_NAME,
  buildUserCookieOptions,
} from "@/lib/user-auth";

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_SESSION_COOKIE_NAME, "", buildUserCookieOptions(0));
  res.headers.set("Cache-Control", "no-store");
  return res;
}
