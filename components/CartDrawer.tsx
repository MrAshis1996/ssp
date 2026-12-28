"use client";

import React, { useState } from "react";
import { formatINR } from "@/lib/seed-data";
import { useBookingForm } from "@/lib/useBookingForm";
import type { DiningType } from "@/lib/types";
import { useHotel } from "./HotelContext";
import { SmartImage } from "./SmartImage";
import {
  CalendarIcon,
  CheckCircleIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
  VegIndicator,
  XIcon,
} from "./Icons";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    tax,
    grandTotal,
    totalItems,
    toOrderRecords,
    scrollToBooking,
    notify,
    refreshAllData,
    openTrackerWithOrder,
    setLastConfirmedOrder,
  } = useHotel();

  const [diningType, setDiningType] = useState<DiningType>("Takeaway");
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [placing, setPlacing] = useState(false);

  const form = useBookingForm({
    customerName: "",
    customerPhone: "",
    specialInstructions: "",
  });

  if (!isCartOpen) return null;

  const placeOrder = form.handleSubmit(async (data) => {
    setPlacing(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          diningType,
          items: toOrderRecords(),
          specialInstructions: data.specialInstructions,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        notify({
          title: "Order failed",
          description: json.error ?? "Please try again.",
          variant: "error",
        });
        return;
      }

      setLastConfirmedOrder(json.order);
      clearCart();
      setCheckoutMode(false);
      form.reset();
      setIsCartOpen(false);
      await refreshAllData();

      notify({
        title: `Order ${json.order.id} Placed!`,
        description: `Status: Pending • Estimated ready in ${json.order.estimatedReadyMinutes} mins`,
        variant: "success",
      });
      openTrackerWithOrder(json.order.id);
    } catch {
      notify({
        title: "Network error",
        description: "Unable to place order right now.",
        variant: "error",
      });
    } finally {
      setPlacing(false);
    }
  });

  return (
    <div className="fixed inset-0 z-[92] flex justify-end">
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#c9a45c]/30 bg-[#0d0d10] text-[#f5efe4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#c9a45c]/18 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a45c]/40 bg-[#c9a45c]/15 text-[#e2c587]">
              <ShoppingBagIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#faf7f1]">
                Your Order
              </h2>
              <p className="text-[11px] tracking-[0.18em] text-[#e2c587] uppercase">
                {totalItems} {totalItems === 1 ? "dish" : "dishes"} selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="rounded-full border border-white/15 p-2 text-[#f5efe4]/80 hover:border-[#c9a45c] hover:text-[#e2c587]"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#c9a45c]/25 bg-[#c9a45c]/10 text-[#c9a45c]">
              <ShoppingBagIcon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-serif text-2xl text-[#faf7f1]">
              Your tray is empty
            </h3>
            <p className="mt-2 max-w-xs text-sm text-[#f5efe4]/60">
              Explore our Royal Kitchen menu to add delicacies for delivery,
              takeaway, or table pre-order.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                document
                  .getElementById("menu")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-gold mt-6 rounded-full px-6 py-2.5 text-xs font-bold tracking-[0.16em] uppercase"
            >
              Browse Menu
            </button>
          </div>
        ) : checkoutMode ? (
          <form onSubmit={placeOrder} className="flex flex-1 flex-col overflow-y-auto p-6">
            <button
              type="button"
              onClick={() => setCheckoutMode(false)}
              className="mb-4 self-start text-xs font-semibold tracking-wider text-[#e2c587] uppercase hover:underline"
            >
              ← Back to Items
            </button>

            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#e2c587] uppercase">
              Dining Preference
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["Takeaway", "Delivery", "Dine-In Pre-Order"] as DiningType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDiningType(type)}
                    className={`rounded-xl border px-2 py-2.5 text-[11px] font-semibold transition ${
                      diningType === type
                        ? "border-[#e2c587] bg-[#c9a45c]/20 text-[#f3deb0]"
                        : "border-white/12 bg-white/[0.03] text-[#f5efe4]/65"
                    }`}
                  >
                    {type === "Dine-In Pre-Order" ? "Pre-Order" : type}
                  </button>
                )
              )}
            </div>

            {diningType === "Dine-In Pre-Order" && (
              <div className="mt-3 rounded-xl border border-[#c9a45c]/30 bg-[#c9a45c]/10 p-3 text-xs text-[#f3deb0]">
                Want to pick a table on our floor plan too?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    scrollToBooking(true);
                  }}
                  className="font-bold underline"
                >
                  Open Booking Wizard
                </button>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold tracking-wider text-[#e2c587] uppercase">
                  Your Name *
                </label>
                <input
                  type="text"
                  placeholder="Full name"
                  {...form.register("customerName", {
                    required: "Name is required.",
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
                <label className="mb-1 block text-xs font-semibold tracking-wider text-[#e2c587] uppercase">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  {...form.register("customerPhone", {
                    required: "Mobile number is required.",
                  })}
                  className="ssp-input"
                />
                {form.errors.customerPhone && (
                  <p className="mt-1 text-xs text-rose-400">
                    {form.errors.customerPhone}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold tracking-wider text-[#e2c587] uppercase">
                  Kitchen Note (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Spice preference, cutlery, delivery landmark..."
                  {...form.register("specialInstructions")}
                  className="ssp-input resize-none"
                />
              </div>
            </div>

            <div className="mt-auto space-y-2 border-t border-[#c9a45c]/18 pt-5 text-sm">
              <div className="flex justify-between text-[#f5efe4]/65">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#f5efe4]/65">
                <span>GST (5%)</span>
                <span>{formatINR(tax)}</span>
              </div>
              <div className="flex justify-between pt-2 text-lg font-bold text-[#e2c587]">
                <span>Grand Total</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
              <button
                type="submit"
                disabled={placing}
                className="btn-gold mt-3 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-xs font-bold tracking-[0.16em] uppercase disabled:opacity-60"
              >
                <CheckCircleIcon className="h-4 w-4" />
                {placing ? "Placing Order..." : `Place Order • ${formatINR(grandTotal)}`}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {cart.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-2xl border border-[#c9a45c]/18 bg-white/[0.03] p-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <VegIndicator isVeg={item.isVeg} />
                        <p className="truncate font-serif text-base font-medium text-[#faf7f1]">
                          {item.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#f5efe4]/40 hover:text-rose-400"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#e2c587]">
                      {formatINR(item.price)} each
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border border-[#c9a45c]/35 bg-black/50 p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, quantity - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#e2c587] hover:bg-white/10"
                        >
                          <MinusIcon className="h-3 w-3" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-bold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, quantity + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#e2c587] hover:bg-white/10"
                        >
                          <PlusIcon className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-semibold text-[#faf7f1]">
                        {formatINR(item.price * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Totals & CTAs */}
            <div className="space-y-3 border-t border-[#c9a45c]/20 bg-black/40 p-6">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#f5efe4]/65">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#f5efe4]/65">
                  <span>Taxes (GST 5%)</span>
                  <span>{formatINR(tax)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
                  <span className="font-semibold text-[#faf7f1]">Grand Total</span>
                  <span className="font-serif text-2xl font-bold text-[#e2c587]">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutMode(true)}
                className="btn-gold w-full rounded-full py-3.5 text-xs font-bold tracking-[0.16em] uppercase"
              >
                Proceed to Order Checkout
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  scrollToBooking(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#c9a45c]/40 bg-[#c9a45c]/10 py-3 text-xs font-semibold tracking-[0.14em] text-[#f3deb0] uppercase hover:bg-[#c9a45c]/20"
              >
                <CalendarIcon className="h-4 w-4" />
                Attach to Table Reservation
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
