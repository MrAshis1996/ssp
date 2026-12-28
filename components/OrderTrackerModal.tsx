"use client";

import React, { useEffect, useState } from "react";
import { formatINR } from "@/lib/seed-data";
import type { Order, OrderStatus } from "@/lib/types";
import { useHotel } from "./HotelContext";
import { CheckCircleIcon, ClockIcon, SearchIcon, XIcon } from "./Icons";

const STAGES: { status: OrderStatus; desc: string }[] = [
  { status: "Pending", desc: "Order received by SSP concierge" },
  { status: "Confirmed", desc: "Accepted & assigned to station" },
  { status: "Preparing", desc: "Master chefs cooking fresh" },
  { status: "Ready", desc: "Plated & warm for pickup/table" },
  { status: "Completed", desc: "Served & enjoyed" },
];

export function OrderTrackerModal() {
  const { isTrackerOpen, setIsTrackerOpen, trackedOrderId, orders, refreshAllData } =
    useHotel();
  const [queryId, setQueryId] = useState(trackedOrderId);
  const [found, setFound] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setQueryId(trackedOrderId);
  }, [trackedOrderId]);

  useEffect(() => {
    if (!isTrackerOpen) return;
    void refreshAllData();
  }, [isTrackerOpen, refreshAllData]);

  useEffect(() => {
    if (!queryId.trim()) {
      setFound(null);
      return;
    }
    const match = orders.find(
      (o) => o.id.toUpperCase() === queryId.trim().toUpperCase()
    );
    if (match) {
      setFound(match);
      setError("");
    } else {
      setFound(null);
    }
  }, [queryId, orders]);

  if (!isTrackerOpen) return null;

  const lookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(queryId.trim())}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Order ID not found. Try SSP-ORD-4821 or SSP-ORD-4819.");
        setFound(null);
        return;
      }
      const data = await res.json();
      setFound(data.order);
      setError("");
    } catch {
      setError("Unable to check status right now.");
    }
  };

  const activeStageIndex = found
    ? STAGES.findIndex((s) => s.status === found.status)
    : -1;

  return (
    <div
      onClick={() => setIsTrackerOpen(false)}
      className="fixed inset-0 z-[94] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-[#c9a45c]/35 bg-[#0e0e12] p-6 text-[#f5efe4] shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={() => setIsTrackerOpen(false)}
          aria-label="Close tracker"
          className="absolute top-5 right-5 rounded-full border border-white/15 p-2 text-[#f5efe4]/80 hover:border-[#c9a45c] hover:text-[#e2c587]"
        >
          <XIcon className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#c9a45c]/40 bg-[#c9a45c]/15 text-[#e2c587]">
            <ClockIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#e2c587] uppercase">
              Live Kitchen Telemetry
            </p>
            <h2 className="font-serif text-3xl text-[#faf7f1]">
              Track Your Order
            </h2>
          </div>
        </div>

        {/* Lookup Form */}
        <form onSubmit={lookupOrder} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#c9a45c]" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Order ID (e.g. SSP-ORD-4821)"
              className="ssp-input pl-11 font-mono"
            />
          </div>
          <button
            type="submit"
            className="btn-gold rounded-xl px-5 text-xs font-bold tracking-wider uppercase"
          >
            Track
          </button>
        </form>

        {/* Quick Sample IDs */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#f5efe4]/55">
          <span>Recent:</span>
          {orders.slice(0, 3).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setQueryId(o.id);
                setError("");
              }}
              className="rounded-full border border-[#c9a45c]/25 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[#e2c587] hover:bg-[#c9a45c]/20"
            >
              {o.id}
            </button>
          ))}
        </div>

        {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}

        {/* Found Order Timeline */}
        {found && (
          <div className="mt-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c9a45c]/25 bg-black/40 p-4">
              <div>
                <p className="font-mono text-lg font-bold text-[#e2c587]">
                  {found.id}
                </p>
                <p className="text-xs text-[#f5efe4]/70">
                  {found.customerName} • {found.diningType}
                  {found.tableLabel ? ` • Table ${found.tableLabel}` : ""}
                </p>
              </div>
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold tracking-wider text-emerald-300 uppercase">
                {found.status}
              </span>
            </div>

            {/* 5-Stage Required Timeline */}
            <div className="space-y-3">
              {STAGES.map((stage, idx) => {
                const done = idx <= activeStageIndex;
                const current = idx === activeStageIndex;
                return (
                  <div
                    key={stage.status}
                    className={`flex items-center gap-4 rounded-2xl border p-3.5 transition ${
                      current
                        ? "border-[#e2c587]/65 bg-[#c9a45c]/15"
                        : done
                          ? "border-emerald-400/25 bg-emerald-500/5"
                          : "border-white/10 bg-white/[0.02] opacity-50"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        done
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                          : "border-white/20 text-[#f5efe4]/60"
                      }`}
                    >
                      {done ? <CheckCircleIcon className="h-4 w-4" /> : idx + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#faf7f1]">
                        {stage.status}
                      </p>
                      <p className="text-xs text-[#f5efe4]/65">{stage.desc}</p>
                    </div>
                    {current && found.estimatedReadyMinutes > 0 && (
                      <span className="rounded-full bg-[#c9a45c]/25 px-3 py-1 text-[11px] font-semibold text-[#f3deb0]">
                        ~{found.estimatedReadyMinutes} mins
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Order Items */}
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#e2c587] uppercase">
                Dishes in Order
              </p>
              <div className="mt-2.5 space-y-1.5 text-sm">
                {found.items.map((it) => (
                  <div
                    key={it.menuItemId}
                    className="flex justify-between text-[#f5efe4]/85"
                  >
                    <span>
                      {it.quantity}× {it.name}
                    </span>
                    <span className="text-[#e2c587]">
                      {formatINR(it.price * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-white/10 pt-2.5 font-bold text-[#faf7f1]">
                <span>Grand Total (incl. 5% GST)</span>
                <span className="text-[#e2c587]">
                  {formatINR(found.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
