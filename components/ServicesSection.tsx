"use client";

import React, { useRef } from "react";
import { useHotel } from "./HotelContext";
import { Reveal } from "./Motion";
import { SmartImage } from "./SmartImage";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ServiceIcon,
  SparklesIcon,
} from "./Icons";

export function ServicesSection() {
  const { services, scrollToBooking } = useHotel();
  const trackRef = useRef<HTMLDivElement>(null);

  const activeServices = services.filter((s) => s.isActive);

  const nudge = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-[#0a0a0d] py-24 text-[#f5efe4]"
    >
      <div className="pointer-events-none absolute inset-0 bg-luxury-grid opacity-30" />
      <div className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-[#c9a45c]/10 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.26em] text-[#e2c587] uppercase">
                <SparklesIcon className="h-3.5 w-3.5" />
                Signature Hospitality
              </span>
              <h2 className="mt-3 font-serif text-4xl font-medium sm:text-5xl">
                Our Distinguished{" "}
                <span className="italic text-gold-gradient">Services</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#f5efe4]/70 sm:text-base">
                From serene presidential suites and grand wedding celebrations
                to zero-wait pre-ordered fine dining—every moment is orchestrated
                with quiet elegance.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => nudge(-380)}
                aria-label="Scroll services left"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c9a45c]/30 bg-white/[0.04] text-[#f5efe4] transition hover:border-[#c9a45c] hover:bg-[#c9a45c] hover:text-[#09090b]"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => nudge(380)}
                aria-label="Scroll services right"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c9a45c]/30 bg-white/[0.04] text-[#f5efe4] transition hover:border-[#c9a45c] hover:bg-[#c9a45c] hover:text-[#09090b]"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Horizontal Scrolling Showcase */}
      <div
        ref={trackRef}
        className="no-scrollbar relative mt-12 flex gap-6 overflow-x-auto px-4 pb-6 sm:px-8 lg:px-16 snap-x snap-mandatory"
      >
        {activeServices.map((service, idx) => (
          <article
            key={service.id}
            className="group glass-dark relative flex w-[85vw] shrink-0 snap-start flex-col overflow-hidden rounded-[1.75rem] transition-all duration-500 hover:-translate-y-2 hover:border-[#c9a45c]/55 hover:shadow-[0_30px_70px_-20px_rgba(201,164,92,0.28)] sm:w-[360px]"
          >
            {/* Image */}
            <div className="relative h-56 overflow-hidden">
              <SmartImage
                src={service.image}
                alt={service.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d11] via-[#0d0d11]/20 to-transparent" />
              <span className="absolute top-4 left-4 rounded-full border border-[#e2c587]/35 bg-[#08080a]/75 px-3 py-1 text-[10px] font-semibold tracking-[0.22em] text-[#e2c587] uppercase backdrop-blur-md">
                0{idx + 1}
              </span>
              <div className="absolute right-4 bottom-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c9a45c]/45 bg-[#0b0b0e]/85 text-[#e2c587] shadow-lg backdrop-blur-md transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">
                <ServiceIcon name={service.icon} className="h-5 w-5" />
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col p-6">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#e2c587]/85 uppercase">
                {service.subtitle}
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#faf7f1]">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#f5efe4]/70">
                {service.description}
              </p>

              {/* Highlights */}
              <div className="mt-5 flex flex-wrap gap-2">
                {service.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#c9a45c]/22 bg-[#c9a45c]/8 px-2.5 py-1 text-[10px] font-medium tracking-wider text-[#f3deb0]/90 uppercase"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  service.title.toLowerCase().includes("ordering")
                    ? document
                        .getElementById("menu")
                        ?.scrollIntoView({ behavior: "smooth" })
                    : scrollToBooking(
                        service.title.toLowerCase().includes("reservation")
                      )
                }
                className="mt-auto inline-flex items-center gap-2 pt-6 text-xs font-semibold tracking-[0.18em] text-[#e2c587] uppercase transition group-hover:text-[#f3deb0]"
              >
                Explore Service
                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Infinite Gold Ticker Strip */}
      <div className="mt-10 overflow-hidden border-y border-[#c9a45c]/18 bg-[#0e0d0a] py-4">
        <div className="animate-marquee-slow flex w-max items-center gap-10 whitespace-nowrap">
          {[...activeServices, ...activeServices].map((srv, i) => (
            <span
              key={`${srv.id}-${i}`}
              className="inline-flex items-center gap-3 font-serif text-lg tracking-[0.18em] text-[#e2c587]/75 uppercase"
            >
              <SparklesIcon className="h-3.5 w-3.5 text-[#c9a45c]" />
              {srv.title}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
