"use client";

import { useEffect, useRef } from "react";

// Same publisher ID as the auto-ads script in app/layout.tsx.
const ADSENSE_CLIENT = "ca-pub-6429027443057424";
// AdSense unit "pdfdark-below-tool" (created 2026-12-02, AdSense round-2 experiment).
const BELOW_TOOL_SLOT = "9330193438";

/**
 * One manual display unit under the tool area. The size is fixed per
 * breakpoint (300×250 on phones, 728×90 from 780px) — AdSense's documented
 * "exact size per screen width" setup — so the reserved box never resizes
 * when the ad fills in (no CLS).
 */
export function BelowToolAd({ label = "Advertisement" }: { label?: string }) {
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    const el = ref.current;
    // Skip units AdSense already filled (React Strict Mode runs effects twice).
    if (!el || el.getAttribute("data-adsbygoogle-status")) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      // Ad blockers or a failed script load must never break the tool.
    }
  }, []);

  return (
    <div className="mt-10">
      <div className="text-[11px] uppercase tracking-wider text-neutral-500 mb-1.5">
        {label}
      </div>
      <ins
        ref={ref}
        className="adsbygoogle inline-block w-[300px] h-[250px] min-[780px]:w-[728px] min-[780px]:h-[90px] max-w-full"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={BELOW_TOOL_SLOT}
      />
    </div>
  );
}
