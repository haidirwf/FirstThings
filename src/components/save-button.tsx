"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

interface SaveButtonProps {
  listingId: string;
  initialSaved?: boolean;
  variant?: "icon" | "button";
  className?: string;
}

export function SaveButton({
  listingId,
  initialSaved = false,
  variant = "icon",
  className,
}: SaveButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  async function handleToggle(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/user/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });

      if (res.status === 401) {
        router.push(`/masuk?next=${encodeURIComponent(pathname || "/")}`);
        return;
      }

      if (res.ok) {
        const data = (await res.json()) as { saved: boolean };
        setSaved(data.saved);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold transition-colors disabled:opacity-60",
          saved
            ? "border-brand bg-brand-soft text-brand"
            : "border-line bg-surface text-ink hover:border-brand hover:text-brand",
          className
        )}
      >
        <Bookmark className={cn("h-4 w-4", saved && "fill-brand text-brand")} />
        {saved ? "Tersimpan" : "Simpan"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-label={saved ? "Hapus dari tersimpan" : "Simpan item"}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 backdrop-blur-xs shadow-xs transition-all hover:scale-105 disabled:opacity-60",
        saved ? "text-brand" : "text-ink/75 hover:text-brand",
        className
      )}
    >
      <Bookmark className={cn("h-4 w-4", saved && "fill-brand text-brand")} />
    </button>
  );
}
