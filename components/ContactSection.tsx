"use client";

import React from "react";
import { HOTEL_INFO } from "@/lib/seed-data";
import { Reveal } from "./Motion";
import {
  ClockIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  SparklesIcon,
  YoutubeIcon,
} from "./Icons";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#faf7f1] py-24 text-[#111114]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.26em] text-[#9a7834] uppercase">
              <SparklesIcon className="h-3.5 w-3.5" />
              Visit &amp; Connect
            </span>
            <h2 className="mt-3 font-serif text-4xl font-medium sm:text-5xl">
              Location &amp;{" "}
              <span className="italic text-[#9a7834]">Concierge</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#4e493f] sm:text-base">
              Our hospitality desk is available around the clock for private
              events, suite reservations, and instant dining assistance.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Contact Details Panel */}
          <div className="flex flex-col justify-between rounded-[2rem] border border-[#9a7834]/25 bg-[#0e0e12] p-8 text-[#f5efe4] shadow-[0_30px_70px_-20px_rgba(17,17,20,0.45)] lg:col-span-5">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#c9a45c]/35 bg-[#c9a45c]/15 text-[#e2c587]">
                  <MapPinIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#e2c587] uppercase">
                    Hotel Address
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#faf7f1]/90">
                    {HOTEL_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#c9a45c]/35 bg-[#c9a45c]/15 text-[#e2c587]">
                  <PhoneIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#e2c587] uppercase">
                    Direct Lines
                  </p>
                  <p className="mt-1 text-sm text-[#faf7f1]">
                    <a
                      href={`tel:${HOTEL_INFO.phone.replace(/\s+/g, "")}`}
                      className="hover:text-[#e2c587]"
                    >
                      {HOTEL_INFO.phone}
                    </a>
                  </p>
                  <p className="text-xs text-[#f5efe4]/65">
                    Reception: {HOTEL_INFO.landline}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#c9a45c]/35 bg-[#c9a45c]/15 text-[#e2c587]">
                  <MailIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#e2c587] uppercase">
                    Email Concierge
                  </p>
                  <a
                    href={`mailto:${HOTEL_INFO.email}`}
                    className="mt-1 block text-sm text-[#faf7f1] hover:text-[#e2c587]"
                  >
                    {HOTEL_INFO.email}
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="rounded-2xl border border-[#c9a45c]/20 bg-white/[0.03] p-4">
                <p className="mb-3 flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-[#e2c587] uppercase">
                  <ClockIcon className="h-3.5 w-3.5" />
                  Opening &amp; Dining Hours
                </p>
                <div className="space-y-1.5 text-xs">
                  {HOTEL_INFO.hours.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-2 text-[#f5efe4]/80"
                    >
                      <span>{row.label}</span>
                      <span className="font-medium text-[#f3deb0]">
                        {row.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* WhatsApp & Social */}
            <div className="mt-8 space-y-4">
              <a
                href={`https://wa.me/${HOTEL_INFO.whatsapp}?text=${encodeURIComponent(
                  "Hello SSP HOTEL Concierge! I would like to inquire about a table reservation / event."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 rounded-full bg-emerald-600 px-6 py-3.5 text-xs font-bold tracking-[0.16em] text-white uppercase shadow-lg transition hover:bg-emerald-500"
              >
                <MessageCircleIcon className="h-4 w-4" />
                Chat on WhatsApp
              </a>

              <div className="flex items-center justify-center gap-3 pt-1">
                {[
                  { Icon: InstagramIcon, label: "Instagram", href: "https://instagram.com" },
                  { Icon: FacebookIcon, label: "Facebook", href: "https://facebook.com" },
                  { Icon: YoutubeIcon, label: "YouTube", href: "https://youtube.com" },
                ].map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a45c]/30 bg-white/[0.04] text-[#e2c587] transition hover:bg-[#c9a45c] hover:text-[#09090b]"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="overflow-hidden rounded-[2rem] border border-[#9a7834]/25 bg-white shadow-[0_30px_70px_-20px_rgba(17,17,20,0.2)] lg:col-span-7">
            <iframe
              title="SSP Hotel Location on Google Maps"
              src={HOTEL_INFO.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[460px] w-full border-0 lg:h-full lg:min-h-[540px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
