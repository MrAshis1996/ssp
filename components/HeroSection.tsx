"use client";

import React, { useEffect, useState } from "react";
import { Hero3DCanvas } from "./Hero3DCanvas";
import { useHotel } from "./HotelContext";
import {
  ArrowRightIcon,
  AwardIcon,
  CalendarIcon,
  FlameIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  UtensilsIcon,
} from "./Icons";

export function HeroSection() {
  const { scrollToBooking } = useHotel();
  const [heroImageUrl, setHeroImageUrl] = useState("/images/hero-hotel.jpg");
  const [fallbackTried, setFallbackTried] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  // Check if user saved a custom image at `public/images/hero-custom.(png|jpg|jpeg|webp)`
  useEffect(() => {
    let active = true;
    fetch("/api/hero-image", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { url?: string; isCustom?: boolean } | null) => {
        if (active && data?.isCustom && data?.url) {
          setHeroImageUrl(data.url);
        }
      })
      .catch(() => {
        // Keep static /images/hero-hotel.jpg
      });
    return () => {
      active = false;
    };
  }, []);

  // Subtle parallax scroll depth
  useEffect(() => {
    const onScroll = () => setScrollY(Math.min(window.scrollY, 900));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      id="home"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#060608] pt-24 pb-20"
    >
      {/* Full-Screen Parallax Luxury Hero Image */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          transform: `translate3d(0, ${(scrollY * 0.18).toFixed(1)}px, 0) scale(${(
            1.04 +
            scrollY * 0.00014
          ).toFixed(3)})`,
        }}
      >
        <img
          src={heroImageUrl}
          alt="SSP HOTEL — Experience Luxury"
          onError={() => {
            if (!fallbackTried) {
              setFallbackTried(true);
              setHeroImageUrl("/api/media/hero-hotel.jpg");
            }
          }}
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Rich cinematic scrim so header & typography stay razor sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,8,0.72)_0%,rgba(6,6,8,0.42)_48%,rgba(6,6,8,0.92)_100%)]"
      />

      {/* Subtle floating golden embers & 3D orbital rings overlay */}
      <Hero3DCanvas overlayOnly isPlaying />

      {/* Centered Clean Hero Text */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#c9a45c]/45 bg-[#0d0c09]/75 px-4 py-1.5 backdrop-blur-md">
          <SparklesIcon className="h-3.5 w-3.5 text-[#e2c587]" />
          <span className="text-[11px] font-semibold tracking-[0.26em] text-[#e2c587] uppercase">
            Five-Star Hospitality &amp; Fine Dining
          </span>
        </div>

        <h1 className="font-serif text-5xl font-medium leading-[1.03] tracking-tight text-[#faf7f1] drop-shadow-[0_6px_30px_rgba(0,0,0,0.6)] sm:text-7xl lg:text-[5.25rem]">
          Experience Luxury.{" "}
          <span className="block italic text-gold-gradient">
            Taste Perfection.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base font-light leading-relaxed text-[#f5efe4]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-xl">
          Exceptional Hospitality, Delicious Food and Memorable Moments.
        </p>

        {/* Primary CTAs */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#menu"
            className="btn-gold inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold tracking-[0.12em] uppercase"
          >
            <UtensilsIcon className="h-4 w-4" />
            Explore Our Menu
          </a>
          <button
            type="button"
            onClick={() => scrollToBooking(false)}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#e2c587]/55 bg-black/45 px-8 py-4 text-sm font-semibold tracking-[0.12em] text-[#faf7f1] uppercase backdrop-blur-md transition hover:border-[#e2c587] hover:bg-[#c9a45c]/22"
          >
            <CalendarIcon className="h-4 w-4 text-[#e2c587]" />
            Reserve Your Table
          </button>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => scrollToBooking(true)}
            className="group inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-[#f3deb0]/90 uppercase transition hover:text-[#e2c587]"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            Pre-order food while reserving your table — zero wait
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Luxury Trust Metrics Strip */}
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-5 border-t border-[#c9a45c]/25 pt-7 sm:grid-cols-4">
          <div>
            <div className="flex items-center justify-center gap-1 text-[#e2c587]">
              <StarIcon className="h-4 w-4" />
              <span className="font-serif text-2xl font-semibold text-[#faf7f1]">
                4.9
              </span>
            </div>
            <p className="mt-0.5 text-[11px] tracking-[0.18em] text-[#f5efe4]/65 uppercase">
              Happy Guests
            </p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1.5 text-[#e2c587]">
              <AwardIcon className="h-4 w-4" />
              <span className="font-serif text-2xl font-semibold text-[#faf7f1]">
                25+
              </span>
            </div>
            <p className="mt-0.5 text-[11px] tracking-[0.18em] text-[#f5efe4]/65 uppercase">
              Years Legacy
            </p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1.5 text-[#e2c587]">
              <ShieldCheckIcon className="h-4 w-4" />
              <span className="font-serif text-2xl font-semibold text-[#faf7f1]">
                100%
              </span>
            </div>
            <p className="mt-0.5 text-[11px] tracking-[0.18em] text-[#f5efe4]/65 uppercase">
              Hygiene Grade
            </p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1.5 text-[#e2c587]">
              <FlameIcon className="h-4 w-4" />
              <span className="font-serif text-2xl font-semibold text-[#faf7f1]">
                0 min
              </span>
            </div>
            <p className="mt-0.5 text-[11px] tracking-[0.18em] text-[#f5efe4]/65 uppercase">
              Pre-Order Wait
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
