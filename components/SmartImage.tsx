"use client";

import React, { useState } from "react";
import { BrandCrest } from "./Icons";

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}

/**
 * Renders verified external HTTPS images cleanly on every platform (local & Vercel),
 * showing an obsidian-gold crest only if the remote URL fails to load.
 */
export function SmartImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  loading = "lazy",
}: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,rgba(201,164,92,0.28),transparent_55%),linear-gradient(145deg,#191612_0%,#0b0b0d_55%,#1f1910_100%)] text-center ${className}`}
      >
        <div className="absolute inset-0 bg-luxury-grid opacity-40" />
        <BrandCrest className="relative mb-2 h-11 w-11 opacity-85" />
        <span className="relative max-w-[80%] font-serif text-sm tracking-widest text-[#e2c587]/90 uppercase">
          {alt}
        </span>
        <span className="relative mt-1 text-[10px] tracking-[0.24em] text-[#f5efe4]/40 uppercase">
          SSP HOTEL
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
