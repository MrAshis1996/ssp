"use client";

import React, { useEffect, useRef, useState } from "react";
import { INITIAL_REVIEWS } from "@/lib/seed-data";
import { Reveal, Tilt3DCard } from "./Motion";
import {
  AwardIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CrownIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
} from "./Icons";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const ACCOLADES = [
  { icon: CrownIcon, title: "Travellers' Choice", sub: "Luxury Hospitality 2026" },
  { icon: AwardIcon, title: "Times Food Award", sub: "Best Royal Dining — BBSR" },
  { icon: ShieldCheckIcon, title: "FSSAI 5-Star", sub: "Gold Hygiene Rating" },
  { icon: SparklesIcon, title: "Guest Favorite", sub: "98% Would Recommend" },
];

const GUEST_FALLBACK_MEDIA: Record<string, string> = {
  "1": "gallery-restaurant.jpg",
  "2": "gallery-family.jpg",
  "3": "gallery-events.jpg",
  "4": "gallery-interior.jpg",
};

const SLIDE_DURATION_MS = 4800;

export function ReviewsSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [customPhotos, setCustomPhotos] = useState<Record<string, string>>({});
  const [imgFallbacks, setImgFallbacks] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeUploadIdRef = useRef<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const slides = INITIAL_REVIEWS.map((rev, idx) => ({
    ...rev,
    slot: String((idx % 4) + 1),
  }));
  const total = slides.length;

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Auto-advance one full card at a time with live progress bar
  useEffect(() => {
    if (paused) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const tickMs = 80;
    const step = (tickMs / SLIDE_DURATION_MS) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActive((curr) => (curr + 1) % total);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [paused, total]);

  const goTo = (idx: number) => {
    setActive((idx + total) % total);
    setProgress(0);
  };

  const triggerPhotoUpload = (reviewId: string) => {
    activeUploadIdRef.current = reviewId;
    fileInputRef.current?.click();
  };

  const handlePhotoPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = activeUploadIdRef.current;
    if (!file || !targetId) return;
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    setCustomPhotos((prev) => ({ ...prev, [targetId]: url }));
    e.target.value = "";
  };

  return (
    <section
      id="reviews"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden bg-[#070709] py-28 text-[#f5efe4]"
    >
      {/* Hidden file picker for instant custom customer photo preview */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handlePhotoPicked}
        className="hidden"
      />

      {/* Luxury architectural glow & dividers */}
      <div className="pointer-events-none absolute inset-0 bg-luxury-grid opacity-25" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a45c]/55 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#c9a45c]/45 to-transparent" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[520px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c9a45c]/10 blur-[160px]" />

      {/* Oversized faint watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 select-none font-serif text-[7rem] font-semibold tracking-[0.22em] text-[#e2c587]/[0.03] uppercase sm:text-[11rem] lg:text-[14rem]"
      >
        Voices
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#c9a45c]" />
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.3em] text-[#e2c587] uppercase">
                <SparklesIcon className="h-3.5 w-3.5" />
                Voices of Our Guests
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#c9a45c]" />
            </div>

            <h2 className="mt-4 font-serif text-5xl font-medium tracking-tight text-[#faf7f1] sm:text-6xl">
              Cherished{" "}
              <span className="italic text-gold-gradient">Reviews</span>
            </h2>

            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3.5 rounded-full border border-[#c9a45c]/30 bg-[#12110e]/85 px-6 py-2.5 backdrop-blur-xl">
              <div className="flex items-center gap-1 text-[#e2c587]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarIcon key={i} className="h-4 w-4" />
                ))}
              </div>
              <span className="h-4 w-px bg-[#c9a45c]/30" />
              <span className="font-serif text-xl font-semibold text-[#faf7f1]">
                4.9{" "}
                <span className="text-sm font-normal text-[#e2c587]">/ 5.0</span>
              </span>
              <span className="hidden h-4 w-px bg-[#c9a45c]/30 sm:inline-block" />
              <span className="text-[11px] tracking-[0.18em] text-[#f5efe4]/65 uppercase">
                1,240+ Verified Stories
              </span>
            </div>
          </div>
        </Reveal>

        {/* One-by-One Auto-Sliding Card Stage */}
        <div className="relative mt-14">
          {/* Left Arrow */}
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            aria-label="Previous review"
            className="absolute top-1/2 -left-2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#c9a45c]/45 bg-[#0e0d0b]/92 text-[#f3deb0] shadow-2xl backdrop-blur-md transition hover:border-[#e2c587] hover:bg-[#c9a45c] hover:text-[#09090b] lg:-left-6 lg:flex"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            aria-label="Next review"
            className="absolute top-1/2 -right-2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#c9a45c]/45 bg-[#0e0d0b]/92 text-[#f3deb0] shadow-2xl backdrop-blur-md transition hover:border-[#e2c587] hover:bg-[#c9a45c] hover:text-[#09090b] lg:-right-6 lg:flex"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>

          {/* Viewport */}
          <div className="overflow-hidden rounded-[2.25rem]">
            <div
              className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translate3d(-${active * 100}%, 0, 0)` }}
            >
              {slides.map((rev) => {
                const staticFallback = `/images/${GUEST_FALLBACK_MEDIA[rev.slot]}`;
                const apiFallback = `/api/media/${GUEST_FALLBACK_MEDIA[rev.slot]}`;
                const photoSrc =
                  customPhotos[rev.id] ??
                  imgFallbacks[rev.id] ??
                  staticFallback;
                const handleImgErr = () => {
                  if (customPhotos[rev.id]) return;
                  if (imgFallbacks[rev.id] !== apiFallback) {
                    setImgFallbacks((prev) => ({
                      ...prev,
                      [rev.id]: apiFallback,
                    }));
                  }
                };
                return (
                  <div key={rev.id} className="w-full shrink-0 px-0.5">
                    <Tilt3DCard maxTilt={3} className="rounded-[2.25rem]">
                      <article className="relative overflow-hidden rounded-[2.25rem] border border-[#c9a45c]/38 bg-[linear-gradient(155deg,#15130f_0%,#0b0b0e_56%,#14110c_100%)] p-2.5 shadow-[0_36px_90px_-24px_rgba(0,0,0,0.92)] sm:p-3.5">
                        <div className="relative overflow-hidden rounded-[1.75rem] border border-[#c9a45c]/20 bg-black/20">
                          {/* Corner Filigree */}
                          <span className="pointer-events-none absolute top-4 left-4 z-10 h-5 w-5 border-t border-l border-[#c9a45c]/60" />
                          <span className="pointer-events-none absolute top-4 right-4 z-10 h-5 w-5 border-t border-r border-[#c9a45c]/60" />
                          <span className="pointer-events-none absolute bottom-4 left-4 z-10 h-5 w-5 border-b border-l border-[#c9a45c]/60" />
                          <span className="pointer-events-none absolute bottom-4 right-4 z-10 h-5 w-5 border-b border-r border-[#c9a45c]/60" />

                          <div className="grid md:grid-cols-12">
                            {/* Left Custom Customer Photo */}
                            <div className="relative min-h-[260px] overflow-hidden bg-[#12110e] md:col-span-5 md:min-h-[410px]">
                              <img
                                src={photoSrc}
                                alt={`${rev.name} at SSP Hotel`}
                                onError={handleImgErr}
                                className="h-full w-full object-cover object-center"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0a]/90 via-transparent to-black/25 md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#0d0c0a]/85" />

                              <button
                                type="button"
                                onClick={() => triggerPhotoUpload(rev.id)}
                                title="Change custom customer photo"
                                className="absolute top-5 right-5 z-10 inline-flex items-center gap-1 rounded-full border border-[#e2c587]/50 bg-black/72 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#f3deb0] uppercase backdrop-blur-md transition hover:bg-[#c9a45c] hover:text-[#09090b]"
                              >
                                <PlusIcon className="h-3 w-3" />
                                Photo
                              </button>

                              <div className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 rounded-full border border-[#e2c587]/45 bg-black/75 px-3.5 py-1.5 text-[#e2c587] backdrop-blur-md">
                                {Array.from({ length: rev.rating }).map((_, i) => (
                                  <StarIcon key={i} className="h-3.5 w-3.5" />
                                ))}
                                <span className="ml-1 text-xs font-bold text-[#faf7f1]">
                                  {rev.rating}.0
                                </span>
                              </div>
                            </div>

                            {/* Right Review Content */}
                            <div className="flex flex-col justify-between p-7 sm:p-10 md:col-span-7">
                              <div>
                                <div className="flex items-center justify-between gap-4">
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a45c]/30 bg-[#c9a45c]/10 px-3.5 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#f3deb0] uppercase">
                                    <SparklesIcon className="h-3 w-3 text-[#c9a45c]" />
                                    {rev.visitType}
                                  </span>
                                  <span className="font-mono text-xs tracking-[0.22em] text-[#e2c587]/75">
                                    0{active + 1} / 0{total}
                                  </span>
                                </div>

                                <div className="relative mt-6">
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none -top-8 -left-3 hidden select-none font-serif text-8xl leading-none text-[#c9a45c]/22 sm:absolute sm:block"
                                  >
                                    &ldquo;
                                  </span>
                                  <blockquote className="relative font-serif text-2xl italic leading-[1.48] text-[#faf7f1] sm:pl-6 sm:text-[1.95rem]">
                                    {rev.comment}
                                  </blockquote>
                                </div>
                              </div>

                              {/* Guest Identity */}
                              <div className="mt-8 flex items-center gap-4 border-t border-[#c9a45c]/18 pt-6">
                                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#c9a45c]/60 bg-[#1a1610]">
                                  <img
                                    src={photoSrc}
                                    alt={rev.name}
                                    onError={handleImgErr}
                                    className="h-full w-full object-cover"
                                  />
                                  <span className="sr-only">
                                    {getInitials(rev.name)}
                                  </span>
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <p className="font-serif text-2xl font-semibold text-[#faf7f1]">
                                      {rev.name}
                                    </p>
                                    <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
                                  </div>
                                  <p className="text-xs font-semibold tracking-[0.18em] text-[#e2c587] uppercase">
                                    {rev.role}
                                  </p>
                                  <p className="text-[11px] text-[#f5efe4]/55">
                                    Verified Guest • {rev.date}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    </Tilt3DCard>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progress Dots & Mobile Prev/Next */}
          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label="Previous review"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a45c]/35 bg-white/[0.04] text-[#f3deb0] lg:hidden"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              {slides.map((rev, idx) => {
                const isCurrent = idx === active;
                return (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`Show review by ${rev.name}`}
                    className={`relative h-2 overflow-hidden rounded-full transition-all ${
                      isCurrent
                        ? "w-14 bg-white/20"
                        : "w-2.5 bg-white/25 hover:bg-white/45"
                    }`}
                  >
                    {isCurrent && (
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#c9a45c] to-[#f3deb0] transition-[width] duration-100"
                        style={{ width: `${progress}%` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label="Next review"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a45c]/35 bg-white/[0.04] text-[#f3deb0] lg:hidden"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Luxury Recognition & Trust Accolades Bar */}
        <div className="mt-14 grid gap-4 rounded-3xl border border-[#c9a45c]/20 bg-[#0d0c0a]/85 p-6 sm:grid-cols-2 lg:grid-cols-4">
          {ACCOLADES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 px-2 py-1"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#c9a45c]/35 bg-[#c9a45c]/12 text-[#e2c587]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-serif text-lg font-semibold leading-tight text-[#faf7f1]">
                    {item.title}
                  </p>
                  <p className="text-[11px] tracking-[0.12em] text-[#f5efe4]/55 uppercase">
                    {item.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
