import { NextResponse } from "next/server";
import { assertSameOrigin, requireAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { saveValidatedImageUpload } from "@/lib/upload";

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`upload:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak unggahan dalam waktu singkat." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Format form upload tidak valid." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Pilih file gambar untuk diunggah." }, { status: 400 });
  }

  try {
    const result = await saveValidatedImageUpload(file);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memproses file gambar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
