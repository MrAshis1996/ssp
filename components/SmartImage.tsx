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
 * Serves static `/images/<name>` directly first (so Vercel, Netlify, VPS & CDNs
 * serve images reliably without hitting a serverless function). If missing in
 * local dev before copying, falls back once to `/api/media/<name>`, then to
 * an elegant obsidian-gold crest placeholder.
 */
export function SmartImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  loading = "lazy",
}: SmartImageProps) {
  const [stage, setStage] = useState<"primary" | "api-fallback" | "broken">("primary");
  const isLocalImage = src.startsWith("/images/");
  const apiFallbackSrc = isLocalImage ? `/api/media/${src.slice("/images/".length)}` : src;

  const activeSrc = stage === "api-fallback" ? apiFallbackSrc : src;

  const handleError = () => {
    if (stage === "primary" && isLocalImage) {
      setStage("api-fallback");
    } else {
      setStage("broken");
    }
  };

  if (stage === "broken") {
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
      src={activeSrc}
      alt={alt}
      loading={loading}
      onError={handleError}
      className={className}
    />
  );
}
