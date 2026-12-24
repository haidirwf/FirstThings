import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

/**
 * Merapikan format harga agar selalu seragam di katalog & detail:
 * - "Rp289.000" / "289000" -> "Rp 289.000"
 * - "Rp30.000 - Rp65.000" -> "Rp 30.000 - 65.000"
 * - "Rp85.000 / 250g" -> "Rp 85.000 / 250g"
 * - "Gratis Dibaca" -> "Gratis Dibaca"
 */
export function formatPriceLabel(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Format angka murni tanpa "Rp" (mis. "125000")
  if (/^\d[\d.]*$/.test(trimmed)) {
    const num = Number(trimmed.replace(/\./g, ""));
    if (Number.isFinite(num) && num > 0) {
      return `Rp ${formatNumber(num)}`;
    }
  }

  // Rentang harga: "Rp30.000 - Rp65.000" -> "Rp 30.000 - 65.000"
  const rangeMatch = trimmed.match(
    /^Rp\s*([\d.]+)\s*[-–—]\s*(?:Rp\s*)?([\d.]+)(.*)$/i
  );
  if (rangeMatch) {
    const min = Number(rangeMatch[1].replace(/\./g, ""));
    const max = Number(rangeMatch[2].replace(/\./g, ""));
    const suffix = rangeMatch[3]?.trim() ? ` ${rangeMatch[3].trim()}` : "";
    if (Number.isFinite(min) && Number.isFinite(max)) {
      return `Rp ${formatNumber(min)} - ${formatNumber(max)}${suffix}`;
    }
  }

  // Harga tunggal dengan "Rp": "Rp289.000 / 250g" -> "Rp 289.000 / 250g"
  const singleMatch = trimmed.match(/^Rp\s*([\d.]+)(.*)$/i);
  if (singleMatch) {
    const num = Number(singleMatch[1].replace(/\./g, ""));
    const suffix = singleMatch[2]?.trim() ? ` ${singleMatch[2].trim()}` : "";
    if (Number.isFinite(num)) {
      return `Rp ${formatNumber(num)}${suffix}`;
    }
  }

  return trimmed;
}

export function formatCTR(clicks: number, views: number): string {
  if (views <= 0) return "0,0%";
  const pct = (clicks / views) * 100;
  return `${pct.toFixed(1).replace(".", ",")}%`;
}

export function formatDateID(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Validasi ketat URL eksternal agar hanya menerima protokol http: atau https:.
 * Mencegah serangan XSS/Open Redirect melalui skema javascript:, data:, vbscript:, dll.
 */
export function isSafeHttpUrl(raw: string): boolean {
  if (!raw || raw.length > 2048) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Mengizinkan URL gambar lokal (/uploads/..., /images/...) tanpa path traversal
 * atau URL https:// yang valid.
 */
export function isValidImageUrl(raw: string): boolean {
  if (!raw || raw.length > 2048) return false;
  if (raw.startsWith("/")) {
    if (raw.startsWith("//") || raw.includes("..") || raw.includes("\\")) {
      return false;
    }
    return /^\/(?:images|uploads)\/[a-zA-Z0-9._-]+$/.test(raw);
  }
  return isSafeHttpUrl(raw) && raw.startsWith("https://");
}

/**
 * Menetralkan potensi CSV Formula Injection (DDE/Excel injection).
 * Setiap cell yang diawali =, +, -, @, tab, atau CR akan diberi prefix tanda kutip tunggal.
 */
export function csvCell(value: string | number | boolean | null | undefined): string {
  const str = value == null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export const LISTING_TYPES = [
  "PRODUCT",
  "PLACE",
  "SERVICE",
  "EXPERIENCE",
  "CONTENT",
] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

export const LISTING_STATUSES = [
  "DRAFT",
  "PUBLISHED",
  "SCHEDULED",
  "ARCHIVED",
] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const DESTINATION_TYPES = [
  "AFFILIATE",
  "WEBSITE",
  "BOOKING",
  "SOCIAL",
] as const;
export type DestinationType = (typeof DESTINATION_TYPES)[number];

export const LISTING_TYPE_LABELS: Record<string, string> = {
  PRODUCT: "Produk",
  PLACE: "Tempat",
  SERVICE: "Layanan",
  EXPERIENCE: "Pengalaman",
  CONTENT: "Konten",
};

export const LISTING_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draf",
  PUBLISHED: "Tayang",
  SCHEDULED: "Terjadwal",
  ARCHIVED: "Arsip",
};

export const DESTINATION_TYPE_LABELS: Record<string, string> = {
  AFFILIATE: "Link Affiliate",
  WEBSITE: "Website Resmi",
  BOOKING: "Reservasi / Booking",
  SOCIAL: "Media Sosial",
};

export function getDestinationCtaLabel(destinationType: string, type: string): string {
  if (destinationType === "BOOKING") return "Reservasi Sekarang";
  if (destinationType === "AFFILIATE") return "Cek Harga & Beli";
  if (type === "CONTENT") return "Baca Selengkapnya";
  if (type === "PLACE") return "Lihat Lokasi & Info";
  if (destinationType === "SOCIAL") return "Kunjungi Profil";
  return "Kunjungi Website";
}
