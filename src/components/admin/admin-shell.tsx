"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3,
  ExternalLink,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/listings", label: "Listing", icon: ListChecks, exact: false },
  { href: "/admin/collections", label: "Koleksi", icon: Layers, exact: false },
  { href: "/admin/categories", label: "Kategori", icon: FolderKanban, exact: false },
  { href: "/admin/submissions", label: "Kiriman", icon: Inbox, exact: false },
  { href: "/admin/analytics", label: "Analitik", icon: BarChart3, exact: false },
];

export function AdminShell({
  children,
  adminEmail,
}: {
  children: ReactNode;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function renderNavContent(showCloseButton = false) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-line pb-4 mb-5 flex items-start justify-between gap-3">
          <div>
            <Image
              src="/images/first-things-logo.png"
              alt="FIRST THINGS"
              width={168}
              height={24}
              className="h-5 w-auto object-contain"
            />
            <p className="mt-2 text-xs font-bold text-brand">
              CMS Admin Panel
            </p>
          </div>
          {showCloseButton && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-ink hover:bg-canvas"
              aria-label="Tutup menu CMS"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="space-y-1 flex-1 overflow-y-auto" aria-label="Navigasi CMS">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors",
                  active
                    ? "bg-brand text-white shadow-xs"
                    : "text-ink hover:bg-brand-soft hover:text-brand-dark"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line pt-4 mt-6 space-y-2 pb-2">
          <p className="px-2 text-[11px] font-medium text-muted truncate">
            {adminEmail}
          </p>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Lihat Website Publik
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-soft px-3 py-2.5 text-xs font-bold text-brand-dark hover:bg-brand hover:text-white transition-colors disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex overflow-x-clip">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-line bg-surface p-5 sticky top-0 h-dvh">
        {renderNavContent(false)}
      </aside>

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
          className="absolute inset-0 bg-ink/45 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={cn(
            "absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-surface p-5 shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {renderNavContent(true)}
        </aside>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/95 backdrop-blur-md px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink active:bg-canvas"
            aria-label="Buka menu CMS"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/admin" className="inline-flex items-center">
            <Image
              src="/images/first-things-logo.png"
              alt="FIRST THINGS CMS"
              width={150}
              height={22}
              className="h-4.5 w-auto object-contain"
            />
          </Link>

          <div className="w-10" aria-hidden="true" />
        </header>

        <main className="animate-page-enter flex-1 px-4 py-5 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
