import "server-only";
import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB
const UPLOAD_DIR = path.resolve(process.cwd(), "public", "uploads");

interface DetectedImageType {
  ext: "jpg" | "png" | "webp";
  mime: "image/jpeg" | "image/png" | "image/webp";
}

function detectImageType(buffer: Buffer): DetectedImageType | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", mime: "image/png" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }

  return null;
}

async function uploadToSupabaseStorage(
  buffer: Buffer,
  filename: string,
  mime: string
): Promise<string | null> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "listings";

  if (!supabaseUrl || !serviceKey) {
    return null;
  }

  const endpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(
    bucket
  )}/${filename}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": mime,
      "x-upsert": "false",
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    throw new Error("Gagal mengunggah foto ke Supabase Storage.");
  }

  return `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(
    bucket
  )}/${filename}`;
}

export async function saveValidatedImageUpload(
  file: File
): Promise<{ url: string; mime: string; size: number }> {
  if (!file || file.size === 0) {
    throw new Error("File gambar kosong.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Ukuran gambar maksimal 4 MB.");
  }

  const allowedMimes = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (!allowedMimes.has(file.type)) {
    throw new Error("Format gambar hanya mendukung JPG, PNG, atau WebP.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectImageType(buffer);

  if (!detected) {
    throw new Error("Isi file tidak cocok dengan format gambar JPG, PNG, atau WebP.");
  }

  const safeFilename = `${crypto.randomUUID()}.${detected.ext}`;

  // Jika env Supabase Storage dikonfigurasi, unggah langsung ke Supabase Storage
  const supabasePublicUrl = await uploadToSupabaseStorage(
    buffer,
    safeFilename,
    detected.mime
  );
  if (supabasePublicUrl) {
    return {
      url: supabasePublicUrl,
      mime: detected.mime,
      size: buffer.length,
    };
  }

  // Di Vercel/produksi, tolak fallback disk lokal karena filesystem bersifat ephemeral
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    throw new Error(
      "SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib dikonfigurasi untuk unggah foto di produksi."
    );
  }

  // Fallback lokal untuk development
  await mkdir(UPLOAD_DIR, { recursive: true });
  const targetPath = path.resolve(UPLOAD_DIR, safeFilename);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    throw new Error("Lokasi penyimpanan tidak valid.");
  }

  await writeFile(targetPath, buffer, { flag: "wx" });

  return {
    url: `/uploads/${safeFilename}`,
    mime: detected.mime,
    size: buffer.length,
  };
}
