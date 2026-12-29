"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  title: string;
  url?: string;
  className?: string;
}

export function ShareButton({ title, url: customUrl, className }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = customUrl
      ? new URL(customUrl, window.location.origin).toString()
      : window.location.href;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User batal share atau browser tidak mendukung
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink hover:border-brand hover:text-brand transition-colors",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-600" />
          Tersalin
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" />
          Bagikan
        </>
      )}
    </button>
  );
}
