import { NextResponse } from "next/server";
import { assertSameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getFirstZodError, submissionInputSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`submit:${ip}`, 5, 60 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Batas pengiriman tercapai. Coba lagi nanti." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = submissionInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const category = await prisma.category.findFirst({
    where: { id: parsed.data.categoryId, isActive: true },
    select: { id: true },
  });
  if (!category) {
    return NextResponse.json({ error: "Kategori tidak valid." }, { status: 400 });
  }

  try {
    const created = await prisma.submission.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        destinationUrl: parsed.data.destinationUrl,
        imageUrl: parsed.data.imageUrl,
        priceLabel: parsed.data.priceLabel,
        type: parsed.data.type,
        categoryId: category.id,
        submitterName: parsed.data.submitterName,
        submitterContact: parsed.data.submitterContact,
        status: "PENDING",
      },
      select: { id: true, status: true },
    });

    return NextResponse.json({ submission: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengirim rekomendasi." },
      { status: 500 }
    );
  }
}
