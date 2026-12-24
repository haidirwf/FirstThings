import Image from "next/image";
import { Compass, Lightbulb, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { getActiveCategories } from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [categories, user] = await Promise.all([
    getActiveCategories(),
    getUserSession(),
  ]);

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-8">
        <section className="rounded-3xl bg-brand p-8 text-white sm:p-10">
          <div className="inline-flex rounded-xl bg-white px-4 py-2 shadow-sm">
            <Image
              src="/images/persulungan-logo.png"
              alt="Persulungan"
              width={168}
              height={38}
              className="h-7 w-auto object-contain"
            />
          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Tentang FIRST THINGS.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            <strong>Persulungan memahami anak sulung.</strong> FIRST THINGS. hadir membantu
            mereka menemukan apa yang benar-benar mereka inginkan untuk diri sendiri,
            melampaui daftar tanggung jawab dan ekspektasi harian.
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-line bg-surface p-6 space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Lightbulb className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-ink">The Insight</h2>
            <p className="text-sm leading-relaxed text-muted">
              Anak sulung sering sibuk mencari solusi sendiri dan memenuhi ekspektasi.
              Mereka juga berhak memiliki ruang untuk mengeksplorasi hal-hal yang mereka sukai secara personal.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-ink">The Gap</h2>
            <p className="text-sm leading-relaxed text-muted">
              Rekomendasi sering tersebar di media sosial, marketplace, blog, dan komunitas
              yang berbeda-beda sehingga proses menemukan sesuatu terasa terpecah.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-ink">The Opportunity</h2>
            <p className="text-sm leading-relaxed text-muted">
              Menghadirkan satu destinasi yang terkurasi agar lebih mudah menemukan produk,
              tempat, layanan, pengalaman, dan bacaan yang relevan.
            </p>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
