import { z } from "zod";
import {
  LISTING_STATUSES,
  LISTING_TYPES,
  isSafeHttpUrl,
  isValidImageUrl,
} from "@/lib/utils";

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const loginSchema = z.object({
  email: z.string().trim().min(3).max(120).email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi.").max(200),
});

export const userRegisterSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  email: z.string().trim().min(3).max(120).email("Format email tidak valid."),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(120),
});

export const safeExternalUrlSchema = z
  .string()
  .trim()
  .min(1, "Link tujuan wajib diisi.")
  .max(2048, "URL terlalu panjang.")
  .refine(isSafeHttpUrl, "Link harus diawali https:// atau http:// yang valid.");

export const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Foto wajib diisi.")
  .max(2048)
  .refine(
    isValidImageUrl,
    "Gunakan URL gambar https:// atau hasil unggahan lokal (/uploads/...)."
  );

export const optionalImageUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null))
  .refine(
    (val) => val === null || isValidImageUrl(val),
    "Gunakan URL gambar https:// atau hasil unggahan lokal (/uploads/...)."
  );

const optionalIsoDateSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? "INVALID" : d;
  })
  .refine((val) => val !== "INVALID", "Format tanggal tidak valid.");

export const listingInputSchema = z.object({
  title: z.string().trim().min(2, "Judul minimal 2 karakter.").max(140),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter.").max(8000),
  imageUrl: imageUrlSchema,
  destinationUrl: safeExternalUrlSchema,
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih.").max(64),
  type: z.enum(LISTING_TYPES).default("PRODUCT"),
  status: z.enum(LISTING_STATUSES).default("PUBLISHED"),
  isFeatured: z.boolean().default(false),
  isDeal: z.boolean().default(false),
  dealLabel: z
    .string()
    .trim()
    .max(60)
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
  dealExpiry: optionalIsoDateSchema,
  publishedAt: optionalIsoDateSchema,
  priceLabel: z
    .string()
    .trim()
    .max(80)
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const categoryUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  sidebarLabel: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().min(5).max(300).optional(),
  accentColor: z.string().trim().regex(hexColorRegex, "Warna harus format hex #RRGGBB.").optional(),
  sortOrder: z.number().int().min(0).max(100).optional(),
  isActive: z.boolean().optional(),
});

export const collectionInputSchema = z.object({
  title: z.string().trim().min(2, "Judul koleksi minimal 2 karakter.").max(120),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter.").max(600),
  coverImage: optionalImageUrlSchema,
  isFeatured: z.boolean().default(false),
  listingIds: z.array(z.string().trim().min(1).max(64)).max(30).default([]),
});

export const submissionInputSchema = z.object({
  title: z.string().trim().min(2, "Judul minimal 2 karakter.").max(140),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter.").max(2000),
  destinationUrl: safeExternalUrlSchema,
  imageUrl: optionalImageUrlSchema,
  priceLabel: z
    .string()
    .trim()
    .max(80)
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
  type: z.enum(LISTING_TYPES).default("PRODUCT"),
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih.").max(64),
  submitterName: z.string().trim().min(2, "Nama pengirim minimal 2 karakter.").max(80),
  submitterContact: z
    .string()
    .trim()
    .max(120)
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const savedToggleSchema = z.object({
  listingId: z.string().trim().min(1).max(64),
});

export const analyticsViewSchema = z.object({
  listingId: z.string().trim().min(1).max(64),
  source: z.string().trim().max(64).optional(),
  campaign: z.string().trim().max(64).optional(),
});

export function getFirstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Data yang dikirim tidak valid.";
}
