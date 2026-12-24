import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="max-w-md space-y-5 rounded-3xl border border-line bg-surface p-8 shadow-xs">
        <div className="flex justify-center">
          <Image
            src="/images/first-things-logo.png"
            alt="FIRST THINGS"
            width={180}
            height={26}
            className="h-5 w-auto object-contain"
          />
        </div>
        <p className="text-5xl font-extrabold text-brand">404</p>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-ink">
            Halaman tidak ditemukan
          </h1>
          <p className="text-sm text-muted">
            Tautan mungkin sudah berubah atau item sudah tidak tersedia.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
