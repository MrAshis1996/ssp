"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { formatINR, MENU_CATEGORIES } from "@/lib/seed-data";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { useHotel } from "./HotelContext";
import { Reveal } from "./Motion";
import { SmartImage } from "./SmartImage";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  FlameIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  SparklesIcon,
  StarIcon,
  VegIndicator,
} from "./Icons";

const DEPARTMENT_META: Record<
  MenuCategory,
  { subtitle: string; image: string; order: number }
> = {
  Breakfast: {
    subtitle: "Crisp Morning Classics & Brass Filter Coffee",
    image: "/images/food-breakfast.jpg",
    order: 1,
  },
  Starters: {
    subtitle: "Live Clay Tandoor & Charcoal Grills",
    image: "/images/food-starters.jpg",
    order: 2,
  },
  Lunch: {
    subtitle: "Royal Silver Thalis & Midday Curries",
    image: "/images/food-main-course.jpg",
    order: 3,
  },
  "Main Course": {
    subtitle: "Hammered Copper Gravies & Slow-Simmered Dals",
    image: "/images/food-main-course.jpg",
    order: 4,
  },
  Biryani: {
    subtitle: "Heirloom Saffron & Sealed Brass Handi Dum",
    image: "/images/hero-dish.jpg",
    order: 5,
  },
  Chinese: {
    subtitle: "High-Flame Wok Noodles & Crispy Starters",
    image: "/images/food-chinese.jpg",
    order: 6,
  },
  Dinner: {
    subtitle: "Grand Evening Feasts & Private Table Platters",
    image: "/images/gallery-family.jpg",
    order: 7,
  },
  Beverages: {
    subtitle: "Artisanal Saffron Mocktails & Cold Brews",
    image: "/images/food-beverage.jpg",
    order: 8,
  },
  Desserts: {
    subtitle: "Gold-Leaf Indian Sweets & Patisserie Finales",
    image: "/images/food-dessert.jpg",
    order: 9,
  },
};

export function MenuSection() {
  const { menuItems, addToCart } = useHotel();
  const [selectedDept, setSelectedDept] = useState<"All" | MenuCategory>("All");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const deptStripRef = useRef<HTMLDivElement>(null);
  const stripPausedRef = useRef(false);

  // Smooth ping-pong auto-scroll (left → right → left) for Department Photo Strip
  useEffect(() => {
    const el = deptStripRef.current;
    if (!el) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    let rafId = 0;
    let direction = 1; // 1 = right, -1 = left
    let pauseUntil = 0;
    let exactScroll = el.scrollLeft;
    const speedPxPerFrame = 0.85;

    const step = (now: number) => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (!stripPausedRef.current && maxScroll > 2 && now >= pauseUntil) {
        exactScroll += direction * speedPxPerFrame;
        if (exactScroll >= maxScroll) {
          exactScroll = maxScroll;
          direction = -1;
          pauseUntil = now + 900;
        } else if (exactScroll <= 0) {
          exactScroll = 0;
          direction = 1;
          pauseUntil = now + 900;
        }
        el.scrollLeft = exactScroll;
      } else {
        // Keep tracker synced if user manually scrolled or clicked arrows
        exactScroll = el.scrollLeft;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const nudgeDeptStrip = (delta: number) => {
    deptStripRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const getQty = (id: string) => quantities[id] ?? 1;
  const setQty = (id: string, val: number) =>
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, Math.min(12, val)) }));

  const filtered = useMemo(() => {
    return menuItems.filter((item) => {
      if (!item.isAvailable) return false;
      if (selectedDept !== "All" && item.category !== selectedDept) return false;
      return true;
    });
  }, [menuItems, selectedDept]);

  // Group dishes department-wise in curated culinary order
  const groupedDepartments = useMemo(() => {
    const map = new Map<MenuCategory, MenuItem[]>();
    filtered.forEach((item) => {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    });

    return Array.from(map.entries())
      .sort((a, b) => DEPARTMENT_META[a[0]].order - DEPARTMENT_META[b[0]].order)
      .map(([dept, items]) => ({
        department: dept,
        meta: DEPARTMENT_META[dept],
        items,
      }));
  }, [filtered]);

  // Count per department (for top visual strip)
  const deptCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    menuItems.forEach((m) => {
      if (!m.isAvailable) return;
      counts[m.category] = (counts[m.category] ?? 0) + 1;
    });
    return counts;
  }, [menuItems]);

  const orderedCategories = useMemo(
    () =>
      [...MENU_CATEGORIES].sort(
        (a, b) => DEPARTMENT_META[a].order - DEPARTMENT_META[b].order
      ),
    []
  );

  return (
    <section
      id="menu"
      className="relative overflow-hidden bg-[#faf7f1] py-24 text-[#111114]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.26em] text-[#9a7834] uppercase">
              <SparklesIcon className="h-3.5 w-3.5" />
              Department-Wise Culinary Showcase
            </span>
            <h2 className="mt-3 font-serif text-4xl font-medium sm:text-5xl">
              Explore Our{" "}
              <span className="italic text-[#9a7834]">Kitchen Departments</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4f4a40] sm:text-base">
              Browse high-resolution dishes organized by every department — from
              Breakfast and Live Tandoor Starters to Saffron Dum Biryani, Wok
              Chinese, Artisan Beverages, and Gold-Leaf Desserts.
            </p>
          </div>
        </Reveal>

        {/* Visual Department Photo Cards Strip — Auto-Scrolling Left ↔ Right */}
        <div
          className="relative mt-10"
          onMouseEnter={() => {
            stripPausedRef.current = true;
          }}
          onMouseLeave={() => {
            stripPausedRef.current = false;
          }}
          onTouchStart={() => {
            stripPausedRef.current = true;
          }}
          onTouchEnd={() => {
            stripPausedRef.current = false;
          }}
        >
          <button
            type="button"
            onClick={() => nudgeDeptStrip(-320)}
            aria-label="Scroll departments left"
            className="absolute top-1/2 -left-3 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#c9a45c]/50 bg-[#0d0d10]/90 text-[#f3deb0] shadow-lg transition hover:bg-[#c9a45c] hover:text-[#09090b] sm:flex"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => nudgeDeptStrip(320)}
            aria-label="Scroll departments right"
            className="absolute top-1/2 -right-3 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#c9a45c]/50 bg-[#0d0d10]/90 text-[#f3deb0] shadow-lg transition hover:bg-[#c9a45c] hover:text-[#09090b] sm:flex"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>

          <div
            ref={deptStripRef}
            className="no-scrollbar flex gap-3.5 overflow-x-auto pb-3 pt-1"
          >
          {/* All Departments Card */}
          <button
            type="button"
            onClick={() => setSelectedDept("All")}
            className={`group relative flex h-28 w-36 shrink-0 flex-col justify-end overflow-hidden rounded-2xl border p-3 text-left transition ${
              selectedDept === "All"
                ? "border-[#c9a45c] ring-2 ring-[#c9a45c]/50 shadow-lg"
                : "border-[#9a7834]/22 hover:border-[#c9a45c]"
            }`}
          >
            <SmartImage
              src="/images/gallery-family.jpg"
              alt="All Kitchen Departments"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />
            <span className="relative text-[10px] font-bold tracking-[0.16em] text-[#e2c587] uppercase">
              {menuItems.filter((i) => i.isAvailable).length} Dishes
            </span>
            <span className="relative font-serif text-lg font-semibold leading-tight text-[#faf7f1]">
              All Depts
            </span>
          </button>

          {orderedCategories.map((cat) => {
            const meta = DEPARTMENT_META[cat];
            const active = selectedDept === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedDept(cat)}
                className={`group relative flex h-28 w-40 shrink-0 flex-col justify-end overflow-hidden rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-[#c9a45c] ring-2 ring-[#c9a45c]/55 shadow-lg"
                    : "border-[#9a7834]/22 hover:border-[#c9a45c]"
                }`}
              >
                <SmartImage
                  src={meta.image}
                  alt={`${cat} department`}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />
                <span className="relative text-[10px] font-bold tracking-[0.16em] text-[#e2c587] uppercase">
                  {deptCounts[cat] ?? 0} Items
                </span>
                <span className="relative truncate font-serif text-lg font-semibold leading-tight text-[#faf7f1]">
                  {cat}
                </span>
              </button>
            );
          })}
          </div>
        </div>

        {/* Department-Wise Grouped Food Galleries */}
        {groupedDepartments.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-[#9a7834]/20 bg-white p-14 text-center">
            <p className="font-serif text-2xl text-[#111114]">
              No dishes matched your filter
            </p>
            <p className="mt-2 text-sm text-[#5d574c]">
              Try clearing your search term or selecting another department.
            </p>
          </div>
        ) : (
          <div className="mt-10 space-y-16">
            {groupedDepartments.map(({ department, meta, items }) => (
              <div key={department} className="scroll-mt-24">
                {/* Department Header Banner */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#9a7834]/25 pb-5 sm:flex-row sm:items-end">
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#c9a45c]/50 shadow-md sm:h-20 sm:w-20">
                      <SmartImage
                        src={meta.image}
                        alt={department}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold tracking-[0.26em] text-[#9a7834] uppercase">
                        Department 0{meta.order} • {items.length}{" "}
                        {items.length === 1 ? "Dish" : "Dishes"}
                      </span>
                      <h3 className="font-serif text-3xl font-medium text-[#111114] sm:text-4xl">
                        {department}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#5d574c] sm:text-sm">
                        {meta.subtitle}
                      </p>
                    </div>
                  </div>

                  {selectedDept === "All" ? (
                    <button
                      type="button"
                      onClick={() => setSelectedDept(department)}
                      className="self-start rounded-full border border-[#9a7834]/35 bg-white px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#111114] uppercase transition hover:bg-[#111114] hover:text-[#e2c587] sm:self-auto"
                    >
                      View {department} Only
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedDept("All")}
                      className="self-start rounded-full border border-[#9a7834]/35 bg-white px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#9a7834] uppercase transition hover:bg-[#111114] hover:text-[#e2c587] sm:self-auto"
                    >
                      ← Show All Departments
                    </button>
                  )}
                </div>

                {/* Department Food Image Cards Grid */}
                <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => {
                    const qty = getQty(item.id);
                    return (
                      <article
                        key={item.id}
                        className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-[#9a7834]/18 bg-white shadow-[0_18px_45px_-22px_rgba(17,17,20,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#c9a45c]/60 hover:shadow-[0_28px_60px_-20px_rgba(154,120,52,0.3)]"
                      >
                        {/* Food Image */}
                        <div className="relative aspect-[16/11] overflow-hidden bg-[#141418]">
                          <SmartImage
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />

                          {/* Top Badges */}
                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <VegIndicator isVeg={item.isVeg} />
                              {item.isChefSpecial && (
                                <span className="rounded-full bg-[#c9a45c] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#09090b] uppercase shadow">
                                  Chef Special
                                </span>
                              )}
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-[#e2c587] backdrop-blur-md">
                              <StarIcon className="h-3 w-3" />
                              {item.rating.toFixed(1)}
                            </span>
                          </div>

                          {/* Price Pill */}
                          <span className="absolute right-3.5 bottom-3 rounded-full border border-[#e2c587]/40 bg-[#0b0b0e]/85 px-3.5 py-1 font-serif text-lg font-semibold text-[#f3deb0] backdrop-blur-md">
                            {formatINR(item.price)}
                          </span>
                        </div>

                        {/* Body */}
                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#9a7834] uppercase">
                            <span>{item.category}</span>
                            <span className="inline-flex items-center gap-1 text-[#6e675a]">
                              <ClockIcon className="h-3 w-3" />
                              {item.prepTime}
                            </span>
                          </div>

                          <h4 className="mt-1.5 font-serif text-[1.45rem] font-semibold leading-snug text-[#111114]">
                            {item.name}
                          </h4>

                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#544e43]">
                            {item.description}
                          </p>

                          {item.spiceLevel && (
                            <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-[#7b6742]">
                              <FlameIcon className="h-3.5 w-3.5 text-[#c9a45c]" />
                              {item.spiceLevel}
                            </div>
                          )}

                          {/* Controls */}
                          <div className="mt-auto pt-5">
                            <div className="flex items-center justify-between gap-2.5 border-t border-[#9a7834]/12 pt-4">
                              <div className="inline-flex items-center rounded-full border border-[#9a7834]/30 bg-[#faf7f1] p-0.5">
                                <button
                                  type="button"
                                  onClick={() => setQty(item.id, qty - 1)}
                                  aria-label="Decrease quantity"
                                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#111114] transition hover:bg-[#e8dcc8]"
                                >
                                  <MinusIcon className="h-3.5 w-3.5" />
                                </button>
                                <span className="min-w-[24px] text-center text-xs font-bold text-[#111114]">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setQty(item.id, qty + 1)}
                                  aria-label="Increase quantity"
                                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#111114] transition hover:bg-[#e8dcc8]"
                                >
                                  <PlusIcon className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    addToCart(item, qty, false);
                                    setQty(item.id, 1);
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#111114]/20 bg-white px-3.5 py-2 text-[11px] font-bold tracking-wider text-[#111114] uppercase transition hover:border-[#111114] hover:bg-[#111114] hover:text-[#e2c587]"
                                >
                                  <ShoppingBagIcon className="h-3.5 w-3.5" />
                                  Add
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    addToCart(item, qty, true);
                                    setQty(item.id, 1);
                                  }}
                                  className="btn-gold rounded-full px-3.5 py-2 text-[11px] font-bold tracking-wider uppercase"
                                >
                                  Order Now
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
