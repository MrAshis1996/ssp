"use client";

import React, { useEffect, useState } from "react";
import { useHotel } from "./HotelContext";
import {
  BrandCrest,
  MenuIcon,
  ShoppingBagIcon,
  XIcon,
} from "./Icons";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Menu", href: "#menu" },
  { label: "Reserve", href: "#reserve" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const { totalItems, setIsCartOpen } = useHotel();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-[#c9a45c]/20 bg-[#08080a]/88 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl"
            : "bg-gradient-to-b from-[#08080a]/82 via-[#08080a]/35 to-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <a href="#home" className="group flex items-center gap-3">
            <BrandCrest className="h-9 w-9 transition-transform duration-500 group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-xl font-semibold tracking-[0.2em] text-[#f5efe4] sm:text-2xl">
                SSP <span className="text-[#c9a45c]">HOTEL</span>
              </span>
              <span className="mt-1 text-[9px] font-medium tracking-[0.34em] text-[#e2c587]/70 uppercase">
                Luxury &amp; Fine Dining
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative text-xs font-medium tracking-[0.18em] text-[#f5efe4]/80 uppercase transition-colors hover:text-[#e2c587] after:absolute after:-bottom-1.5 after:left-0 after:h-[1px] after:w-0 after:bg-[#c9a45c] after:transition-all hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Cart"
              className="relative inline-flex items-center gap-2 rounded-full border border-[#c9a45c]/40 bg-[#c9a45c]/12 px-3.5 py-2 text-xs font-semibold tracking-wider text-[#f5efe4] uppercase transition hover:bg-[#c9a45c]/25"
            >
              <ShoppingBagIcon className="h-4 w-4 text-[#e2c587]" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#c9a45c] px-1 text-[11px] font-bold text-[#09090b]">
                  {totalItems}
                </span>
              )}
            </button>

            <a
              href="#reserve"
              className="btn-gold hidden rounded-full px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase xl:inline-flex"
            >
              Book Table
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a45c]/30 bg-white/[0.04] text-[#f5efe4] lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 right-0 flex w-[82%] max-w-xs flex-col border-l border-[#c9a45c]/25 bg-[#0c0c0f] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#c9a45c]/15 pb-4">
              <div className="flex items-center gap-2.5">
                <BrandCrest className="h-8 w-8" />
                <span className="font-serif text-lg tracking-[0.18em] text-[#f5efe4]">
                  SSP HOTEL
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-full border border-white/10 p-1.5 text-[#f5efe4]/80"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-6 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 font-serif text-xl tracking-wide text-[#f5efe4]/90 transition hover:bg-[#c9a45c]/10 hover:text-[#e2c587]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mt-auto space-y-2.5 border-t border-[#c9a45c]/15 pt-5">
              <a
                href="#reserve"
                onClick={() => setMobileOpen(false)}
                className="btn-gold flex w-full items-center justify-center rounded-full py-3 text-xs font-bold tracking-[0.16em] uppercase"
              >
                Reserve &amp; Pre-Order
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
