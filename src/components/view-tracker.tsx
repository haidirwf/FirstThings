"use client";

import { useEffect, useRef } from "react";

interface ViewTrackerProps {
  listingId: string;
  source?: string;
}

export function ViewTracker({ listingId, source = "detail" }: ViewTrackerProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;

    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, source }),
      keepalive: true,
    }).catch(() => {
      // Abaikan error analitik agar pengalaman pengguna tetap mulus
    });
  }, [listingId, source]);

  return null;
}
