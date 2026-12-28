"use client";

import React, { useMemo, useRef, useState } from "react";
import { GALLERY_CATEGORIES, INITIAL_GALLERY } from "@/lib/seed-data";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { Reveal, Tilt3DCard } from "./Motion";
import { SmartImage } from "./SmartImage";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  SparklesIcon,
  XIcon,
} from "./Icons";

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<"All" | GalleryCategory>("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const filtered = useMemo(() => {
    if (activeCategory === "All") return INITIAL_GALLERY;
    return INITIAL_GALLERY.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const scrollByAmount = (delta: number) => {
    sliderRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = sliderRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !sliderRef.current) return;
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.4;
    sliderRef.current.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const endDrag = () => {
    dragState.current.active = false;
  };

  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-[#faf7f1] py-24 text-[#121216]"
    >
      {/* Subtle architectural accent */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a45c]/50 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.26em] text-[#9a7834] uppercase">
                <SparklesIcon className="h-3.5 w-3.5" />
                Curated Visual Journey
              </span>
              <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111114] sm:text-5xl">
                Interactive Hotel &amp;{" "}
                <span className="italic text-[#9a7834]">Culinary Gallery</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4a463d] sm:text-base">
                Drag horizontally to wander through our marble colonnades,
                candlelit dining hall, signature saffron creations, and grand
                celebration salons. Hover any card for 3D tilt depth.
              </p>
            </div>

            {/* Arrows */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollByAmount(-420)}
                aria-label="Scroll gallery left"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#9a7834]/35 bg-white text-[#111114] shadow-sm transition hover:border-[#9a7834] hover:bg-[#111114] hover:text-[#e2c587]"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount(420)}
                aria-label="Scroll gallery right"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#9a7834]/35 bg-white text-[#111114] shadow-sm transition hover:border-[#9a7834] hover:bg-[#111114] hover:text-[#e2c587]"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Reveal>

        {/* Category Filter Tabs */}
        <div className="mt-9 flex flex-wrap items-center gap-2.5">
          {(["All", ...GALLERY_CATEGORIES] as const).map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  sliderRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={`rounded-full px-5 py-2 text-xs font-semibold tracking-[0.14em] uppercase transition ${
                  active
                    ? "bg-[#111114] text-[#e2c587] shadow-lg"
                    : "border border-[#9a7834]/25 bg-white/80 text-[#3c382f] hover:border-[#9a7834]/60 hover:text-[#111114]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Horizontal Draggable 3D Tilt Slider */}
        <div
          ref={sliderRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          className="no-scrollbar mt-10 flex cursor-grab gap-6 overflow-x-auto pb-6 pt-2 active:cursor-grabbing snap-x snap-mandatory"
        >
          {filtered.map((item) => (
            <div
              key={item.id}
              className="w-[84vw] shrink-0 snap-start sm:w-[400px] lg:w-[430px]"
            >
              <Tilt3DCard maxTilt={9} className="rounded-[1.75rem]">
                <article
                  onClick={() => setLightbox(item)}
                  className="group relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] border border-[#c9a45c]/25 bg-[#111114] shadow-[0_24px_60px_-20px_rgba(17,17,20,0.45)]"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08080a]/92 via-[#08080a]/25 to-transparent transition-opacity duration-500" />

                  <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                    <span className="rounded-full border border-[#e2c587]/40 bg-[#08080a]/65 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#e2c587] uppercase backdrop-blur-md">
                      {item.tag}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#08080a]/55 text-[#faf7f1] opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
                      <EyeIcon className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="absolute right-6 bottom-6 left-6">
                    <p className="text-[11px] font-medium tracking-[0.22em] text-[#e2c587]/90 uppercase">
                      {item.category}
                    </p>
                    <h3 className="mt-1.5 font-serif text-3xl font-medium leading-tight text-[#faf7f1]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#f5efe4]/75">
                      {item.subtitle}
                    </p>
                  </div>
                </article>
              </Tilt3DCard>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Preview */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-[#c9a45c]/35 bg-[#0e0e11] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close gallery preview"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-[#faf7f1] hover:border-[#c9a45c] hover:text-[#e2c587]"
            >
              <XIcon className="h-5 w-5" />
            </button>
            <div className="relative aspect-[16/10] w-full">
              <SmartImage
                src={lightbox.image}
                alt={lightbox.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between gap-2 p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.24em] text-[#e2c587] uppercase">
                  {lightbox.category} • {lightbox.tag}
                </p>
                <h3 className="mt-1 font-serif text-3xl text-[#faf7f1]">
                  {lightbox.title}
                </h3>
                <p className="mt-1 text-sm text-[#f5efe4]/70">
                  {lightbox.subtitle}
                </p>
              </div>
              <a
                href="#reserve"
                onClick={() => setLightbox(null)}
                className="btn-gold shrink-0 rounded-full px-6 py-2.5 text-center text-xs font-bold tracking-[0.14em] uppercase"
              >
                Book Experience
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
