"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

export function UserAuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") ?? "/tersimpan";
  // Pastikan redirect hanya ke path internal yang aman (anti open redirect)
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/tersimpan";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint =
        mode === "register" ? "/api/user/register" : "/api/user/login";
      const payload =
        mode === "register" ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal memproses permintaan.");
        return;
      }
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-base sm:text-sm text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none";

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {mode === "login" ? "Masuk" : "Buat Akun"}
        </h1>
        <p className="text-sm text-muted">
          Simpan item favorit dan dapatkan rekomendasi khusus untukmu.
        </p>
      </div>

      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs space-y-5">
        <div className="grid grid-cols-2 rounded-xl bg-canvas p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`h-9 rounded-lg text-xs font-bold transition-colors ${
              mode === "login"
                ? "bg-surface text-ink shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`h-9 rounded-lg text-xs font-bold transition-colors ${
              mode === "register"
                ? "bg-surface text-ink shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            Daftar
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-xs font-semibold text-brand-dark"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-1.5">
              <label htmlFor="name" className="block text-xs font-semibold text-muted">
                Nama
              </label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama panggilan"
                className={inputClass}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-semibold text-muted">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-xs font-semibold text-muted">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={mode === "register" ? 8 : 1}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "Minimal 8 karakter" : "Password"}
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60 transition-colors"
          >
            {loading
              ? "Memproses..."
              : mode === "login"
              ? "Masuk"
              : "Daftar Sekarang"}
          </button>
        </form>
      </div>
    </div>
  );
}
