"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Login gagal. Periksa kembali email dan password.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex flex-col items-center gap-2 rounded-2xl bg-surface px-6 py-4 border border-line shadow-xs">
            <Image
              src="/images/first-things-logo.png"
              alt="FIRST THINGS"
              width={210}
              height={30}
              className="h-6 w-auto object-contain"
              priority
            />
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
              by
              <Image
                src="/images/persulungan-logo.png"
                alt="Persulungan"
                width={90}
                height={20}
                className="h-3.5 w-auto object-contain"
              />
            </span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">
            Masuk CMS
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-sm space-y-5"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-sm font-medium text-brand-dark"
            >
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-muted"
            >
              Email Admin
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@persulungan.id"
              className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-muted"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60 transition-colors"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Memverifikasi..." : "Masuk"}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke halaman publik
          </Link>
        </div>
      </div>
    </div>
  );
}
