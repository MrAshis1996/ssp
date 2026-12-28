"use client";

import React from "react";
import Link from "next/link";
import { HOTEL_INFO, MENU_CATEGORIES } from "@/lib/seed-data";
import {
  BrandCrest,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  YoutubeIcon,
} from "./Icons";

export function Footer() {
  const year = 2026;

  return (
    <footer className="relative border-t border-[#c9a45c]/25 bg-[#070709] pt-16 pb-10 text-[#f5efe4]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandCrest className="h-10 w-10" />
              <div>
                <p className="font-serif text-2xl font-semibold tracking-[0.2em] text-[#faf7f1]">
                  SSP <span className="text-[#c9a45c]">HOTEL</span>
                </p>
                <p className="text-[10px] tracking-[0.28em] text-[#e2c587]/70 uppercase">
                  Luxury Hospitality &amp; Fine Dining
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#f5efe4]/65">
              Experience Luxury. Taste Perfection. An iconic destination for
              grand stays, handcrafted Indian &amp; global cuisine, bespoke
              celebrations, and zero-wait pre-ordered dining.
            </p>
            <div className="mt-6 flex items-center gap-3">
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
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a45c]/30 bg-white/[0.04] text-[#e2c587] transition hover:bg-[#c9a45c] hover:text-[#09090b]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-[0.22em] text-[#e2c587] uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#f5efe4]/70">
              {[
                { label: "Home", href: "#home" },
                { label: "Food Menu", href: "#menu" },
                { label: "Reserve & Pre-Order", href: "#reserve" },
                { label: "About Us", href: "#about" },
                { label: "Admin Portal", href: "/admin", isRoute: true },
              ].map((link) => (
                <li key={link.label}>
                  {link.isRoute ? (
                    <Link href={link.href} className="transition hover:text-[#e2c587]">
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} className="transition hover:text-[#e2c587]">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-[0.22em] text-[#e2c587] uppercase">
              Our Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#f5efe4]/70">
              {[
                "Luxury Accommodation",
                "Restaurant & Dining",
                "Family Dining",
                "Birthday Celebrations",
                "Party & Events",
                "Online Food Ordering",
                "Table Reservations",
              ].map((s) => (
                <li key={s}>
                  <a href={s === "Online Food Ordering" ? "#menu" : "#reserve"} className="transition hover:text-[#e2c587]">
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Menu Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-[0.22em] text-[#e2c587] uppercase">
              Menu Categories
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-[#f5efe4]/70 lg:grid-cols-1">
              {MENU_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <a href="#menu" className="transition hover:text-[#e2c587]">
                    {cat}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-[0.22em] text-[#e2c587] uppercase">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#f5efe4]/70">
              <li className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c9a45c]" />
                <span>{HOTEL_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-[#c9a45c]" />
                <span>{HOTEL_INFO.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <MailIcon className="h-3.5 w-3.5 shrink-0 text-[#c9a45c]" />
                <span>{HOTEL_INFO.email}</span>
              </li>
            </ul>
            <a
              href="#reserve"
              className="btn-gold mt-5 inline-flex w-full items-center justify-center rounded-full py-2.5 text-[11px] font-bold tracking-[0.14em] uppercase"
            >
              Reserve Table
            </a>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#c9a45c]/15 pt-7 text-xs text-[#f5efe4]/50 sm:flex-row">
          <p>© {year} SSP HOTEL. All rights reserved.</p>
          <p className="tracking-wider">
            Crafted for Luxury Hospitality • Bhubaneswar, Odisha
          </p>
        </div>
      </div>
    </footer>
  );
}
