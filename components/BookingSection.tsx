"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  formatINR,
  HOTEL_INFO,
  MENU_CATEGORIES,
  TABLE_ZONES,
  TIME_SLOTS,
} from "@/lib/seed-data";
import { useBookingForm } from "@/lib/useBookingForm";
import type { MenuCategory, Reservation, TableZone } from "@/lib/types";
import { useHotel } from "./HotelContext";
import { Reveal } from "./Motion";
import { SmartImage } from "./SmartImage";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  FlameIcon,
  MessageCircleIcon,
  MinusIcon,
  PlusIcon,
  PrinterIcon,
  SparklesIcon,
  UsersIcon,
  UtensilsIcon,
  VegIndicator,
} from "./Icons";

const STEPS = [
  { id: 1, title: "Date & Time", desc: "Pick your slot" },
  { id: 2, title: "Select Table", desc: "Live floor plan" },
  { id: 3, title: "Pre-Order Food", desc: "Zero-wait dining" },
  { id: 4, title: "Confirm", desc: "Review & book" },
];

export function BookingSection() {
  const {
    tables,
    menuItems,
    cart,
    addToCart,
    updateQuantity,
    subtotal,
    tax,
    grandTotal,
    totalItems,
    toOrderRecords,
    clearCart,
    refreshAllData,
    preferredStep,
    clearPreferredStep,
    notify,
    openTrackerWithOrder,
    setLastConfirmedReservation,
  } = useHotel();

  const [today, setToday] = useState("2026-12-28");
  const [step, setStep] = useState(1);
  const [date, setDate] = useState("2026-12-28");

  useEffect(() => {
    const isoToday = new Date().toISOString().split("T")[0];
    setToday(isoToday);
    setDate(isoToday);
  }, []);
  const [timeSlot, setTimeSlot] = useState("07:45 PM");
  const [guests, setGuests] = useState(4);
  const [zonePreference, setZonePreference] = useState<TableZone>("Royal Booth");
  const [selectedTableId, setSelectedTableId] = useState<string>("");
  const [preOrderCategory, setPreOrderCategory] = useState<"All" | MenuCategory>("Biryani");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  const form = useBookingForm({
    customerName: "",
    mobileNumber: "",
    email: "",
    specialRequests: "",
  });

  // Pre-select first available table fitting guest count
  useEffect(() => {
    if (!selectedTableId && tables.length > 0) {
      const available =
        tables.find((t) => t.status === "Available" && t.seats >= guests) ??
        tables.find((t) => t.status === "Available");
      if (available) {
        setSelectedTableId(available.id);
        setZonePreference(available.zone);
      }
    }
  }, [tables, selectedTableId, guests]);

  useEffect(() => {
    if (preferredStep) {
      setStep(preferredStep);
      clearPreferredStep();
    }
  }, [preferredStep, clearPreferredStep]);

  const selectedTable =
    tables.find((t) => t.id === selectedTableId) ??
    tables.find((t) => t.status === "Available") ??
    tables[0];

  const preOrderMenu = useMemo(() => {
    return menuItems.filter(
      (m) => m.isAvailable && (preOrderCategory === "All" || m.category === preOrderCategory)
    );
  }, [menuItems, preOrderCategory]);

  const getCartQty = (menuId: string) =>
    cart.find((c) => c.item.id === menuId)?.quantity ?? 0;

  const availableTableCount = tables.filter((t) => t.status === "Available").length;

  const onConfirmReservation = form.handleSubmit(async (data) => {
    if (!selectedTable) {
      notify({ title: "Select a table", description: "Please pick an available table.", variant: "error" });
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: data.customerName,
          mobileNumber: data.mobileNumber,
          email: data.email,
          date,
          timeSlot,
          guests,
          tableId: selectedTable.id,
          tablePreference: selectedTable.zone,
          specialRequests: data.specialRequests,
          preOrderItems: cart.length > 0 ? toOrderRecords() : undefined,
        }),
      });

      const json = await response.json();
      if (!response.ok) {
        notify({
          title: "Booking failed",
          description: json.error ?? "Please verify your details.",
          variant: "error",
        });
        return;
      }

      setConfirmed(json.reservation as Reservation);
      setLastConfirmedReservation(json.reservation as Reservation);
      if (cart.length > 0) clearCart();
      await refreshAllData();

      notify({
        title: `Table ${selectedTable.label} Reserved!`,
        description: `Booking ID: ${json.reservation.id}${
          json.order ? ` • Pre-Order ${json.order.id}` : ""
        }`,
        variant: "success",
      });
    } catch {
      notify({
        title: "Network error",
        description: "Unable to confirm right now. Please try again.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  });

  const startNewBooking = () => {
    setConfirmed(null);
    setStep(1);
    setSelectedTableId("");
    form.reset();
  };

  return (
    <section
      id="reserve"
      className="relative overflow-hidden bg-[#09090b] py-24 text-[#f5efe4]"
    >
      <div className="pointer-events-none absolute inset-0 bg-luxury-grid opacity-30" />
      <div className="pointer-events-none absolute top-0 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full bg-[#c9a45c]/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c9a45c]/35 bg-[#c9a45c]/10 px-4 py-1 text-[11px] font-semibold tracking-[0.24em] text-[#e2c587] uppercase">
              <FlameIcon className="h-3.5 w-3.5" />
              Zero-Wait Smart Dining
            </span>
            <h2 className="mt-4 font-serif text-4xl font-medium sm:text-5xl">
              Reserve Your Table &amp;{" "}
              <span className="italic text-gold-gradient">Pre-Order Cuisine</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#f5efe4]/70 sm:text-base">
              Choose your preferred floor-plan table and pre-order freshly
              cooked dishes in the same seamless booking. Our kitchen times your
              meal so it arrives piping hot the moment you are seated.
            </p>
          </div>
        </Reveal>

        {/* Confirmation Receipt View */}
        {confirmed ? (
          <div className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-[2rem] border border-[#c9a45c]/45 bg-[linear-gradient(160deg,#14120e_0%,#0c0c0f_100%)] p-8 shadow-[0_35px_90px_-20px_rgba(201,164,92,0.3)] sm:p-10">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-300 shadow-[0_0_40px_-8px_rgba(52,211,153,0.6)]">
                <CheckCircleIcon className="h-8 w-8" />
              </div>
              <p className="mt-4 text-[11px] font-semibold tracking-[0.26em] text-[#e2c587] uppercase">
                Reservation Confirmed
              </p>
              <h3 className="mt-1 font-serif text-4xl font-medium text-[#faf7f1]">
                We Await You, {confirmed.customerName}
              </h3>
              <p className="mt-2 text-sm text-[#f5efe4]/70">
                Confirmation details have been prepared for {confirmed.email} &amp;{" "}
                {confirmed.mobileNumber}.
              </p>

              {/* Unique IDs */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <div className="rounded-2xl border border-[#c9a45c]/40 bg-[#c9a45c]/12 px-5 py-3">
                  <p className="text-[10px] tracking-[0.2em] text-[#e2c587] uppercase">
                    Booking ID
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-[#faf7f1]">
                    {confirmed.id}
                  </p>
                </div>
                {confirmed.preOrderId && (
                  <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-5 py-3">
                    <p className="text-[10px] tracking-[0.2em] text-emerald-300 uppercase">
                      Pre-Order ID
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-bold text-[#faf7f1]">
                      {confirmed.preOrderId}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Summary Details */}
            <div className="mt-8 grid gap-4 rounded-2xl border border-white/10 bg-black/35 p-5 sm:grid-cols-2">
              <div>
                <p className="text-[11px] tracking-[0.18em] text-[#e2c587] uppercase">
                  Date &amp; Time
                </p>
                <p className="mt-1 text-sm font-medium text-[#faf7f1]">
                  {confirmed.date} at {confirmed.timeSlot}
                </p>
              </div>
              <div>
                <p className="text-[11px] tracking-[0.18em] text-[#e2c587] uppercase">
                  Table &amp; Guests
                </p>
                <p className="mt-1 text-sm font-medium text-[#faf7f1]">
                  Table {confirmed.tableLabel} ({confirmed.tablePreference}) •{" "}
                  {confirmed.guests} Guests
                </p>
              </div>
              {confirmed.specialRequests && (
                <div className="sm:col-span-2">
                  <p className="text-[11px] tracking-[0.18em] text-[#e2c587] uppercase">
                    Special Requests
                  </p>
                  <p className="mt-1 text-sm text-[#f5efe4]/80">
                    {confirmed.specialRequests}
                  </p>
                </div>
              )}
            </div>

            {/* Pre-Ordered Items */}
            {confirmed.preOrderItems && confirmed.preOrderItems.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#c9a45c]/22 bg-black/30 p-5">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#e2c587] uppercase">
                  Kitchen Pre-Order Summary
                </p>
                <div className="mt-3 space-y-2">
                  {confirmed.preOrderItems.map((it) => (
                    <div
                      key={it.menuItemId}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-[#f5efe4]/85">
                        {it.quantity}× {it.name}
                      </span>
                      <span className="font-medium text-[#e2c587]">
                        {formatINR(it.price * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 space-y-1 border-t border-white/10 pt-3 text-sm">
                  <div className="flex justify-between text-[#f5efe4]/65">
                    <span>Subtotal</span>
                    <span>{formatINR(confirmed.preOrderSubtotal ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-[#f5efe4]/65">
                    <span>GST (5%)</span>
                    <span>{formatINR(confirmed.preOrderTax ?? 0)}</span>
                  </div>
                  <div className="flex justify-between pt-1 text-base font-bold text-[#e2c587]">
                    <span>Grand Total</span>
                    <span>{formatINR(confirmed.preOrderTotal ?? 0)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {confirmed.preOrderId && (
                <button
                  type="button"
                  onClick={() => openTrackerWithOrder(confirmed.preOrderId!)}
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold tracking-[0.14em] uppercase"
                >
                  <ClockIcon className="h-4 w-4" />
                  Track Pre-Order Live
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full border border-[#c9a45c]/35 bg-white/[0.05] px-5 py-3 text-xs font-semibold tracking-wider text-[#faf7f1] uppercase hover:bg-white/[0.1]"
              >
                <PrinterIcon className="h-4 w-4 text-[#e2c587]" />
                Print Receipt
              </button>
              <a
                href={`https://wa.me/${HOTEL_INFO.whatsapp}?text=${encodeURIComponent(
                  `Hello SSP Hotel! My booking ID is ${confirmed.id} for Table ${confirmed.tableLabel} on ${confirmed.date} at ${confirmed.timeSlot} (${confirmed.guests} guests).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-5 py-3 text-xs font-semibold tracking-wider text-emerald-200 uppercase hover:bg-emerald-500/20"
              >
                <MessageCircleIcon className="h-4 w-4" />
                WhatsApp Concierge
              </a>
              <button
                type="button"
                onClick={startNewBooking}
                className="rounded-full border border-white/15 px-5 py-3 text-xs font-semibold tracking-wider text-[#f5efe4]/80 uppercase hover:text-[#e2c587]"
              >
                New Booking
              </button>
            </div>
          </div>
        ) : (
          /* Interactive 4-Step Wizard */
          <div className="mt-12 overflow-hidden rounded-[2rem] border border-[#c9a45c]/28 bg-[#0f0f13]/90 shadow-[0_35px_90px_-25px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            {/* Step Progress Header */}
            <div className="grid grid-cols-2 border-b border-[#c9a45c]/18 bg-black/35 sm:grid-cols-4">
              {STEPS.map((s) => {
                const isActive = step === s.id;
                const isDone = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`relative flex items-center gap-3 px-4 py-5 text-left transition sm:px-6 ${
                      isActive
                        ? "bg-[#c9a45c]/12 text-[#faf7f1]"
                        : "text-[#f5efe4]/55 hover:bg-white/[0.03] hover:text-[#f5efe4]/85"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        isDone
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                          : isActive
                            ? "border-[#e2c587] bg-[#c9a45c] text-[#09090b]"
                            : "border-white/15 bg-white/[0.03] text-[#f5efe4]/60"
                      }`}
                    >
                      {isDone ? <CheckIcon className="h-4 w-4" /> : `0${s.id}`}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold tracking-[0.14em] uppercase">
                        {s.title}
                      </p>
                      <p className="truncate text-[11px] text-[#f5efe4]/55">
                        {s.id === 3 && totalItems > 0
                          ? `${totalItems} item${totalItems > 1 ? "s" : ""} selected`
                          : s.desc}
                      </p>
                    </div>
                    {isActive && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#a8833c] via-[#f3deb0] to-[#a8833c]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-12">
              {/* Main Wizard Body */}
              <div className="p-6 sm:p-8 lg:col-span-8">
                {/* STEP 1: Date, Time & Guests */}
                {step === 1 && (
                  <div className="space-y-8">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#e2c587] uppercase">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          Booking Date
                        </label>
                        <input
                          type="date"
                          min={today}
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="ssp-input"
                        />
                      </div>

                      <div>
                        <label className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#e2c587] uppercase">
                          <UsersIcon className="h-3.5 w-3.5" />
                          Number of Guests
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {[2, 4, 6, 8, 10, 12].map((count) => (
                            <button
                              key={count}
                              type="button"
                              onClick={() => setGuests(count)}
                              className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                                guests === count
                                  ? "border-[#e2c587] bg-[#c9a45c] text-[#09090b]"
                                  : "border-white/15 bg-white/[0.03] text-[#f5efe4]/80 hover:border-[#c9a45c]/50"
                              }`}
                            >
                              {count}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Time Slots */}
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <label className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#e2c587] uppercase">
                          <ClockIcon className="h-3.5 w-3.5" />
                          Available Time Slots
                        </label>
                        <span className="text-[11px] text-[#f5efe4]/55">
                          Live seat availability
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {TIME_SLOTS.map((slot) => {
                          const isFull = slot.status === "Full";
                          const active = timeSlot === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={isFull}
                              onClick={() => setTimeSlot(slot.time)}
                              className={`rounded-2xl border p-3 text-left transition ${
                                isFull
                                  ? "cursor-not-allowed border-rose-500/20 bg-rose-500/5 opacity-50"
                                  : active
                                    ? "border-[#e2c587] bg-[#c9a45c]/20 shadow-[0_0_24px_-6px_rgba(201,164,92,0.5)]"
                                    : "border-white/12 bg-white/[0.03] hover:border-[#c9a45c]/45"
                              }`}
                            >
                              <p className="text-sm font-bold text-[#faf7f1]">
                                {slot.time}
                              </p>
                              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#f5efe4]/55">
                                {slot.period}
                              </p>
                              <p
                                className={`mt-1.5 text-[10px] font-semibold uppercase tracking-wider ${
                                  isFull
                                    ? "text-rose-400"
                                    : slot.status === "Limited"
                                      ? "text-amber-300"
                                      : "text-emerald-400"
                                }`}
                              >
                                {isFull
                                  ? "Fully Booked"
                                  : `${slot.seatsLeft} seats left`}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Table Preference Zone */}
                    <div>
                      <label className="mb-3 block text-xs font-semibold tracking-[0.18em] text-[#e2c587] uppercase">
                        Table Preference
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {TABLE_ZONES.map((zone) => (
                          <button
                            key={zone}
                            type="button"
                            onClick={() => setZonePreference(zone)}
                            className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                              zonePreference === zone
                                ? "border-[#e2c587] bg-[#c9a45c]/20 text-[#f3deb0]"
                                : "border-white/15 bg-white/[0.03] text-[#f5efe4]/70 hover:border-[#c9a45c]/45"
                            }`}
                          >
                            {zone}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-bold tracking-[0.16em] uppercase"
                      >
                        Choose Your Table
                        <ArrowRightIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Interactive Table Floor Plan */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-2xl text-[#faf7f1]">
                          Interactive Dining Floor Plan
                        </h3>
                        <p className="text-xs text-[#f5efe4]/60">
                          {availableTableCount} tables currently available for{" "}
                          {guests} guests on {date} at {timeSlot}.
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] uppercase tracking-wider">
                        <span className="flex items-center gap-1.5 text-emerald-300">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                          Available
                        </span>
                        <span className="flex items-center gap-1.5 text-[#e2c587]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#c9a45c]" />
                          Selected
                        </span>
                        <span className="flex items-center gap-1.5 text-rose-300">
                          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                          Reserved
                        </span>
                      </div>
                    </div>

                    {/* Visual Floor Plan Grid */}
                    <div className="relative min-h-[380px] overflow-hidden rounded-3xl border border-[#c9a45c]/25 bg-[radial-gradient(circle_at_50%_40%,rgba(201,164,92,0.08),transparent_70%),#09090c] p-5">
                      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-2 text-[10px] font-semibold tracking-[0.25em] text-[#e2c587]/70 uppercase">
                        <span>← Reflection Pool Windows</span>
                        <span>Grand Chandelier Atrium</span>
                        <span>Terrace Garden →</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {tables.map((table) => {
                          const isReserved = table.status === "Reserved";
                          const isSelected = selectedTable?.id === table.id;
                          return (
                            <button
                              key={table.id}
                              type="button"
                              disabled={isReserved}
                              onClick={() => {
                                setSelectedTableId(table.id);
                                setZonePreference(table.zone);
                              }}
                              className={`group relative flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                                isReserved
                                  ? "cursor-not-allowed border-rose-500/25 bg-rose-950/20 opacity-60"
                                  : isSelected
                                    ? "border-[#e2c587] bg-[#c9a45c]/22 shadow-[0_0_28px_-6px_rgba(201,164,92,0.6)]"
                                    : "border-emerald-400/28 bg-emerald-950/15 hover:border-[#c9a45c] hover:bg-[#c9a45c]/10"
                              }`}
                            >
                              <div className="flex w-full items-center justify-between">
                                <span
                                  className={`font-serif text-xl font-semibold ${
                                    isReserved
                                      ? "text-rose-200"
                                      : isSelected
                                        ? "text-[#f3deb0]"
                                        : "text-[#faf7f1]"
                                  }`}
                                >
                                  {table.label}
                                </span>
                                <span
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    isReserved
                                      ? "bg-rose-500"
                                      : isSelected
                                        ? "bg-[#e2c587] shadow-[0_0_10px_#e2c587]"
                                        : "bg-emerald-400"
                                  }`}
                                />
                              </div>
                              <p className="mt-1 text-[10px] font-semibold tracking-wider text-[#e2c587]/80 uppercase">
                                {table.zone}
                              </p>
                              <p className="mt-2 text-xs text-[#f5efe4]/75">
                                {table.seats} Seats •{" "}
                                {isReserved ? "Reserved" : isSelected ? "Selected" : "Available"}
                              </p>
                              <p className="mt-1 line-clamp-2 text-[11px] text-[#f5efe4]/50">
                                {table.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="rounded-full border border-white/15 px-6 py-2.5 text-xs font-semibold tracking-wider text-[#f5efe4]/80 uppercase hover:text-[#e2c587]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-bold tracking-[0.16em] uppercase"
                      >
                        Pre-Order Food (Recommended)
                        <UtensilsIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Pre-Order Food While Booking */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#c9a45c]/30 bg-[#c9a45c]/10 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <SparklesIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#e2c587]" />
                        <div>
                          <p className="text-xs font-bold tracking-[0.16em] text-[#e2c587] uppercase">
                            Zero Waiting Time Experience
                          </p>
                          <p className="mt-0.5 text-xs text-[#f5efe4]/80">
                            Select dishes now so our chefs begin cooking 25
                            minutes before your {timeSlot} arrival at Table{" "}
                            {selectedTable?.label}.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="shrink-0 rounded-full border border-[#e2c587]/40 px-4 py-1.5 text-[11px] font-semibold tracking-wider text-[#f3deb0] uppercase hover:bg-[#c9a45c]/20"
                      >
                        Skip Pre-Order
                      </button>
                    </div>

                    {/* Menu Category Strip */}
                    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                      {(["All", ...MENU_CATEGORIES] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setPreOrderCategory(cat)}
                          className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase transition ${
                            preOrderCategory === cat
                              ? "bg-[#c9a45c] text-[#09090b]"
                              : "border border-white/15 bg-white/[0.03] text-[#f5efe4]/75 hover:border-[#c9a45c]/50"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Compact Pre-Order Dish Grid */}
                    <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                      {preOrderMenu.map((item) => {
                        const qty = getCartQty(item.id);
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                              qty > 0
                                ? "border-[#c9a45c]/60 bg-[#c9a45c]/10"
                                : "border-white/10 bg-white/[0.03] hover:border-[#c9a45c]/35"
                            }`}
                          >
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                              <SmartImage
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <VegIndicator isVeg={item.isVeg} />
                                <p className="truncate font-serif text-base font-medium text-[#faf7f1]">
                                  {item.name}
                                </p>
                              </div>
                              <p className="text-xs font-semibold text-[#e2c587]">
                                {formatINR(item.price)}
                              </p>
                              <div className="mt-1.5">
                                {qty === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => addToCart(item, 1, false)}
                                    className="rounded-full border border-[#c9a45c]/45 bg-[#c9a45c]/15 px-3 py-1 text-[10px] font-bold tracking-wider text-[#f3deb0] uppercase hover:bg-[#c9a45c] hover:text-[#09090b]"
                                  >
                                    + Add to Table
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center rounded-full border border-[#c9a45c]/60 bg-[#0b0b0e] p-0.5">
                                    <button
                                      type="button"
                                      onClick={() => updateQuantity(item.id, qty - 1)}
                                      className="flex h-6 w-6 items-center justify-center rounded-full text-[#e2c587] hover:bg-white/10"
                                    >
                                      <MinusIcon className="h-3 w-3" />
                                    </button>
                                    <span className="min-w-[22px] text-center text-xs font-bold text-[#faf7f1]">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateQuantity(item.id, qty + 1)}
                                      className="flex h-6 w-6 items-center justify-center rounded-full text-[#e2c587] hover:bg-white/10"
                                    >
                                      <PlusIcon className="h-3 w-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="rounded-full border border-white/15 px-6 py-2.5 text-xs font-semibold tracking-wider text-[#f5efe4]/80 uppercase hover:text-[#e2c587]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-bold tracking-[0.16em] uppercase"
                      >
                        Review &amp; Confirm ({totalItems} dishes)
                        <ArrowRightIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: Guest Details & Confirm */}
                {step === 4 && (
                  <form onSubmit={onConfirmReservation} className="space-y-5">
                    <div>
                      <h3 className="font-serif text-2xl text-[#faf7f1]">
                        Guest Details &amp; Final Confirmation
                      </h3>
                      <p className="text-xs text-[#f5efe4]/60">
                        Complete your details to lock Table {selectedTable?.label}
                        {cart.length > 0
                          ? ` and dispatch your ${totalItems}-dish pre-order to our chefs.`
                          : "."}
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold tracking-[0.16em] text-[#e2c587] uppercase">
                          Customer Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Aarav Deshmukh"
                          {...form.register("customerName", {
                            required: "Full name is required.",
                            minLength: {
                              value: 2,
                              message: "Please enter at least 2 characters.",
                            },
                          })}
                          className="ssp-input"
                        />
                        {form.errors.customerName && (
                          <p className="mt-1 text-xs text-rose-400">
                            {form.errors.customerName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold tracking-[0.16em] text-[#e2c587] uppercase">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          placeholder="+91 98765 43210"
                          {...form.register("mobileNumber", {
                            required: "Mobile number is required.",
                            pattern: {
                              value: /^[+\d\s-]{8,16}$/,
                              message: "Enter a valid mobile number.",
                            },
                          })}
                          className="ssp-input"
                        />
                        {form.errors.mobileNumber && (
                          <p className="mt-1 text-xs text-rose-400">
                            {form.errors.mobileNumber}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold tracking-[0.16em] text-[#e2c587] uppercase">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          placeholder="guest@example.com"
                          {...form.register("email", {
                            required: "Email address is required.",
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: "Enter a valid email address.",
                            },
                          })}
                          className="ssp-input"
                        />
                        {form.errors.email && (
                          <p className="mt-1 text-xs text-rose-400">
                            {form.errors.email}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold tracking-[0.16em] text-[#e2c587] uppercase">
                          Special Requests (Optional)
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Birthday cake surprise, anniversary decor, Jain/mild spice preference, baby high chair..."
                          {...form.register("specialRequests")}
                          className="ssp-input resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="rounded-full border border-white/15 px-6 py-2.5 text-xs font-semibold tracking-wider text-[#f5efe4]/80 uppercase hover:text-[#e2c587]"
                      >
                        Modify Pre-Order
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-gold inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-xs font-bold tracking-[0.16em] uppercase disabled:opacity-60"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        {submitting
                          ? "Confirming..."
                          : cart.length > 0
                            ? `Confirm Table & Pre-Order (${formatINR(grandTotal)})`
                            : "Confirm Table Reservation"}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Sticky Summary Sidebar */}
              <aside className="flex flex-col border-t border-[#c9a45c]/18 bg-black/40 p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
                <p className="text-[11px] font-semibold tracking-[0.24em] text-[#e2c587] uppercase">
                  Live Booking Summary
                </p>

                <div className="mt-4 space-y-3 rounded-2xl border border-[#c9a45c]/20 bg-[#121216]/90 p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#f5efe4]/55">Date</span>
                    <span className="font-medium text-[#faf7f1]">{date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#f5efe4]/55">Time</span>
                    <span className="font-medium text-[#faf7f1]">{timeSlot}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#f5efe4]/55">Guests</span>
                    <span className="font-medium text-[#faf7f1]">
                      {guests} Guests
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#f5efe4]/55">Table</span>
                    <span className="font-semibold text-[#e2c587]">
                      {selectedTable
                        ? `${selectedTable.label} • ${selectedTable.zone}`
                        : "Select in Step 2"}
                    </span>
                  </div>
                </div>

                {/* Pre-Order Cart Inside Sidebar */}
                <div className="mt-6 flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-[0.22em] text-[#e2c587] uppercase">
                    Pre-Order Items ({totalItems})
                  </p>
                  {step !== 3 && (
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-[11px] font-medium text-[#e2c587] underline underline-offset-4"
                    >
                      Edit Menu
                    </button>
                  )}
                </div>

                {cart.length === 0 ? (
                  <div className="mt-3 rounded-2xl border border-dashed border-[#c9a45c]/25 bg-white/[0.02] p-5 text-center">
                    <UtensilsIcon className="mx-auto h-6 w-6 text-[#c9a45c]/60" />
                    <p className="mt-2 text-xs text-[#f5efe4]/65">
                      No dishes pre-ordered yet. Add food in Step 3 so it&apos;s
                      prepared right before you arrive!
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                    {cart.map(({ item, quantity }) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#faf7f1]">
                            {item.name}
                          </p>
                          <p className="text-[#e2c587]">
                            {quantity} × {formatINR(item.price)}
                          </p>
                        </div>
                        <span className="shrink-0 font-semibold text-[#faf7f1]">
                          {formatINR(item.price * quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Totals */}
                <div className="mt-auto space-y-2 border-t border-[#c9a45c]/18 pt-5 text-sm">
                  <div className="flex justify-between text-[#f5efe4]/65">
                    <span>Food Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#f5efe4]/65">
                    <span>Taxes (GST 5%)</span>
                    <span>{formatINR(tax)}</span>
                  </div>
                  <div className="flex justify-between text-[#f5efe4]/65">
                    <span>Table Reservation</span>
                    <span className="text-emerald-400">Complimentary</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="font-semibold text-[#faf7f1]">
                      Grand Total
                    </span>
                    <span className="font-serif text-2xl font-bold text-[#e2c587]">
                      {formatINR(grandTotal)}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
