"use client";

import React from "react";
import { AnimatedCounter, Reveal, Tilt3DCard } from "./Motion";
import { SmartImage } from "./SmartImage";
import { SSP_IMAGES } from "@/lib/images";
import {
  AwardIcon,
  CrownIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UtensilsIcon,
} from "./Icons";

const PILLARS = [
  {
    icon: CrownIcon,
    title: "Timeless Hospitality",
    desc: "Warm, intuitive Indian grace paired with discreet international five-star butler standards.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Impeccable Hygiene",
    desc: "FSSAI-certified stainless-steel kitchens, temperature-logged ingredients, and daily culinary audits.",
  },
  {
    icon: UtensilsIcon,
    title: "Culinary Craftsmanship",
    desc: "Single-origin spices ground in-house, 24-hour ember-simmered dals, and heirloom brass dum cooking.",
  },
  {
    icon: AwardIcon,
    title: "Zero-Wait Precision",
    desc: "Smart pre-ordering coordinates kitchen timing with your reservation so every course arrives at peak warmth.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#f5efe4] py-24 text-[#111114]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Left Layered Editorial Imagery */}
          <Reveal className="lg:col-span-6">
            <div className="relative">
              <Tilt3DCard maxTilt={6} className="rounded-[2rem]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-[#9a7834]/30 shadow-[0_30px_70px_-20px_rgba(17,17,20,0.4)]">
                  <SmartImage
                    src={SSP_IMAGES.lobby}
                    alt="SSP Hotel Grand Marble Lobby"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/55 via-transparent to-transparent" />
                </div>
              </Tilt3DCard>

              {/* Inset Floating Secondary Photo */}
              <div className="mt-4 overflow-hidden rounded-[1.5rem] border-4 border-[#f5efe4] shadow-2xl sm:absolute sm:-right-6 sm:-bottom-8 sm:mt-0 sm:w-[52%]">
                <div className="relative aspect-[4/3]">
                  <SmartImage
                    src={SSP_IMAGES.restaurant}
                    alt="Candlelit Fine Dining Hall at SSP Hotel"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Heritage Badge */}
              <div className="absolute top-6 left-6 rounded-2xl border border-[#e2c587]/45 bg-[#0d0d10]/88 px-5 py-3 text-center text-[#faf7f1] shadow-xl backdrop-blur-md">
                <p className="font-serif text-3xl font-semibold text-[#e2c587]">
                  1999
                </p>
                <p className="text-[10px] tracking-[0.22em] text-[#f5efe4]/70 uppercase">
                  Established
                </p>
              </div>
            </div>
          </Reveal>

          {/* Right Narrative */}
          <Reveal delay={120} className="lg:col-span-6 lg:pl-6">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.26em] text-[#9a7834] uppercase">
              <SparklesIcon className="h-3.5 w-3.5" />
              About SSP Hotel
            </span>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-tight sm:text-5xl">
              A Sanctuary of{" "}
              <span className="italic text-[#9a7834]">
                Refined Taste &amp; Royal Warmth
              </span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#464137] sm:text-base">
              Founded in the heart of Saheed Nagar, Bhubaneswar,{" "}
              <strong className="font-semibold text-[#111114]">
                SSP HOTEL
              </strong>{" "}
              was envisioned as a timeless destination where architectural
              serenity meets India&apos;s finest culinary traditions. Whether
              you arrive for a peaceful luxury stay, a candlelit anniversary
              dinner, a multi-generational celebration, or a grand gala, our
              dedicated team anticipates every wish before it is spoken.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#464137] sm:text-base">
              Our chefs source farm-direct produce, Kashmiri saffron, organic
              ghee, and heirloom spices daily—preparing every plate in gleaming
              open kitchens governed by strict international hygiene protocols.
            </p>

            {/* 4 Pillars */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-[#9a7834]/20 bg-white/80 p-4 shadow-sm transition hover:border-[#9a7834]/55 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111114] text-[#e2c587]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-semibold text-[#111114]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#575146]">
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Stats Row */}
            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#9a7834]/25 pt-7 sm:grid-cols-4">
              <div>
                <p className="font-serif text-3xl font-bold text-[#111114]">
                  <AnimatedCounter end={25} suffix="+" />
                </p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#9a7834] uppercase">
                  Years Legacy
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-bold text-[#111114]">
                  <AnimatedCounter end={4.9} decimals={1} suffix="★" />
                </p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#9a7834] uppercase">
                  Guest Rating
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-bold text-[#111114]">
                  <AnimatedCounter end={65} suffix="+" />
                </p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#9a7834] uppercase">
                  Dishes Crafted
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-bold text-[#111114]">
                  <AnimatedCounter end={180} suffix="+" />
                </p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#9a7834] uppercase">
                  Dining Seats
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
