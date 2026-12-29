"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Bookmark, Globe, LogOut, Menu, User, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavCategory {
  id: string;
  slug: string;
  name: string;
  sidebarLabel: string;
  accentColor: string;
}

export interface SiteUser {
  uid: string;
  name: string;
  email: string;
}

interface SiteShellProps {
  children: ReactNode;
  categories: NavCategory[];
  user?: SiteUser | null;
}

export function SiteShell({ children, categories, user = null }: SiteShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  async function handleUserLogout() {
    await fetch("/api/user/logout", { method: "POST" });
    setDrawerOpen(false);
    router.refresh();
  }

  const primaryNav = [
    { href: "/", label: "Beranda", active: pathname === "/" },
    { href: "/discover", label: "Jelajahi", active: pathname === "/discover" },
    {
      href: "/curated",
      label: "Koleksi",
      active: pathname.startsWith("/curated"),
    },
    { href: "/deals", label: "Promo", active: pathname === "/deals" },
    {
      href: "/rekomendasi",
      label: "Usulkan",
      active: pathname === "/rekomendasi",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* Header Putih Satu Baris */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8">
          {/* Kiri: Hamburger (mobile) + Brand Lockup (desktop) */}
          <div className="flex items-center lg:shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink hover:bg-canvas lg:hidden transition-colors"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href="/"
              className="hidden lg:inline-flex flex-col items-start gap-1 hover:opacity-90 transition-opacity"
              aria-label="FIRST THINGS oleh Persulungan Beranda"
            >
              <Image
                src="/images/first-things-logo.png"
                alt="FIRST THINGS"
                width={210}
                height={30}
                className="h-[22px] w-auto object-contain"
                priority
              />
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium leading-none text-muted">
                <span>by</span>
                <Image
                  src="/images/persulungan-logo.png"
                  alt="Persulungan"
                  width={96}
                  height={22}
                  className="h-[13px] w-auto object-contain"
                  priority
                />
              </span>
            </Link>
          </div>

          {/* Tengah: Brand Lockup (mobile) / Navigasi Utama (desktop) */}
          <Link
            href="/"
            className="inline-flex flex-col items-center justify-center gap-1 hover:opacity-90 transition-opacity lg:hidden"
            aria-label="FIRST THINGS oleh Persulungan Beranda"
          >
            <Image
              src="/images/first-things-logo.png"
              alt="FIRST THINGS"
              width={200}
              height={29}
              className="h-[19px] w-auto object-contain sm:h-[21px]"
              priority
            />
            <span className="inline-flex items-center gap-1 text-[10px] font-medium leading-none text-muted">
              <span>by</span>
              <Image
                src="/images/persulungan-logo.png"
                alt="Persulungan"
                width={84}
                height={19}
                className="h-[11px] w-auto object-contain sm:h-3"
                priority
              />
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex h-full items-center justify-center gap-7 overflow-x-auto"
          >
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={cn(
                  "relative flex h-full items-center whitespace-nowrap text-[13px] font-semibold transition-colors",
                  item.active
                    ? "text-brand font-bold"
                    : "text-ink/75 hover:text-ink"
                )}
              >
                {item.label}
                {item.active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand" />
                )}
              </Link>
            ))}
          </nav>

          {/* Kanan: Aksi Akun & Tentang */}
          <div className="flex items-center justify-end gap-4 lg:shrink-0">
            <Link
              href="/about"
              prefetch={true}
              className={cn(
                "hidden lg:inline-flex items-center text-[13px] font-semibold transition-colors",
                pathname === "/about"
                  ? "text-brand font-bold"
                  : "text-muted hover:text-ink"
              )}
            >
              Tentang
            </Link>
            {user ? (
              <>
                <Link
                  href="/tersimpan"
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors",
                    pathname === "/tersimpan"
                      ? "text-brand font-bold"
                      : "text-ink/80 hover:text-brand"
                  )}
                >
                  <Bookmark className="h-4 w-4" />
                  <span className="hidden sm:inline">Tersimpan</span>
                </Link>
                <button
                  type="button"
                  onClick={handleUserLogout}
                  className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-brand transition-colors"
                  aria-label="Keluar akun"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <Link
                href="/masuk"
                className={cn(
                  "inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors",
                  pathname === "/masuk"
                    ? "text-brand font-bold"
                    : "text-ink/80 hover:text-brand"
                )}
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Masuk</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer dengan animasi slide + fade halus */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ease-out",
          drawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
        aria-hidden={!drawerOpen}
      >
        <div
          className="absolute inset-0 bg-ink/40 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={cn(
            "absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] overflow-y-auto bg-surface p-5 shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
            <Image
              src="/images/first-things-logo.png"
              alt="FIRST THINGS"
              width={180}
              height={26}
              className="h-5 w-auto object-contain"
            />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink hover:bg-canvas"
              aria-label="Tutup menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Navigasi mobile">
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  item.active
                    ? "bg-brand-soft text-brand font-bold"
                    : "text-ink hover:bg-canvas"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/about"
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                pathname === "/about"
                  ? "bg-brand-soft text-brand font-bold"
                  : "text-ink hover:bg-canvas"
              )}
            >
              Tentang
            </Link>
          </nav>

          <div className="mt-5 border-t border-line pt-4">
            <p className="px-3.5 text-xs font-bold text-muted mb-1.5">
              Kategori
            </p>
            <div className="flex flex-col gap-0.5">
              {categories.map((cat) => {
                const href = `/categories/${cat.slug}`;
                const active = pathname === href;
                return (
                  <Link
                    key={cat.id}
                    href={href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors",
                      active
                        ? "bg-brand-soft text-brand font-bold"
                        : "text-ink/80 hover:bg-canvas"
                    )}
                  >
                    {cat.sidebarLabel}
                  </Link>
                );
              })}
            </div>
          </div>

          {user && (
            <div className="mt-5 border-t border-line pt-4 space-y-2">
              <p className="px-3.5 text-xs font-semibold text-ink truncate">
                {user.name}
              </p>
              <button
                type="button"
                onClick={handleUserLogout}
                className="flex w-full items-center gap-2 rounded-xl bg-brand-soft px-3.5 py-2.5 text-xs font-bold text-brand-dark"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>
          )}

          <div className="mt-6 border-t border-line pt-5">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
              <span>by</span>
              <Image
                src="/images/persulungan-logo.png"
                alt="Persulungan"
                width={110}
                height={25}
                className="h-4 w-auto object-contain"
              />
            </span>
          </div>
        </aside>
      </div>

      {/* Main Content */}
      <main
        key={pathname}
        className="animate-page-enter mx-auto w-full max-w-[1360px] flex-1 px-4 py-7 sm:px-8 lg:py-10"
      >
        {children}
      </main>

      {/* Footer Bersih */}
      <footer className="mt-16 border-t border-line bg-canvas/70">
        <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-8">
          <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-3 md:justify-start">
                <Image
                  src="/images/first-things-logo.png"
                  alt="FIRST THINGS"
                  width={180}
                  height={26}
                  className="h-5 w-auto object-contain"
                />
                <span className="text-xs font-medium text-muted">by</span>
                <Image
                  src="/images/persulungan-logo.png"
                  alt="Persulungan"
                  width={108}
                  height={24}
                  className="h-4 w-auto object-contain"
                />
              </div>
              <p className="text-xs text-muted">
                Hidupmu. Awalmu. Pilihanmu.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs font-semibold text-ink/80 md:justify-start">
                <a
                  href="https://instagram.com/per.sulung.an"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-brand transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5 text-brand"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  @per.sulung.an
                </a>
                <a
                  href="https://persulungan.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-brand transition-colors"
                >
                  <Globe className="h-3.5 w-3.5 text-brand" />
                  persulungan.vercel.app
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-muted">
              <Link href="/curated" className="hover:text-brand transition-colors">
                Koleksi
              </Link>
              <Link href="/deals" className="hover:text-brand transition-colors">
                Promo
              </Link>
              <Link href="/rekomendasi" className="hover:text-brand transition-colors">
                Usulkan
              </Link>
              <Link href="/about" className="hover:text-brand transition-colors">
                Tentang
              </Link>
            </div>
          </div>
          <div className="mt-8 border-t border-line pt-5 text-center text-[11px] text-muted md:text-left">
            © {new Date().getFullYear()} Persulungan. FIRST THINGS. For the firstborn in you.
          </div>
        </div>
      </footer>
    </div>
  );
}
