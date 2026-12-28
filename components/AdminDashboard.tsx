"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatINR, MENU_CATEGORIES } from "@/lib/seed-data";
import { SSP_IMAGES } from "@/lib/images";
import type {
  MenuCategory,
  MenuItem,
  Order,
  OrderStatus,
  Reservation,
  ReservationStatus,
  RestaurantTable,
  ServiceItem,
  UserSession,
} from "@/lib/types";
import {
  BrandCrest,
  CalendarIcon,
  CheckIcon,
  EditIcon,
  LayoutDashboardIcon,
  LockIcon,
  LogOutIcon,
  PlusIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TrashIcon,
  UsersIcon,
  UtensilsIcon,
  VegIndicator,
  XIcon,
} from "./Icons";
import { SmartImage } from "./SmartImage";

type Tab =
  | "overview"
  | "reservations"
  | "tables"
  | "menu"
  | "orders"
  | "customers"
  | "services";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready",
  "Completed",
];

const NAV_TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboardIcon className="h-4 w-4" /> },
  { id: "reservations", label: "Reservations", icon: <CalendarIcon className="h-4 w-4" /> },
  { id: "tables", label: "Floor Tables", icon: <SparklesIcon className="h-4 w-4" /> },
  { id: "menu", label: "Menu Manager", icon: <UtensilsIcon className="h-4 w-4" /> },
  { id: "orders", label: "Pre-Orders & Orders", icon: <ShoppingBagIcon className="h-4 w-4" /> },
  { id: "customers", label: "Customers", icon: <UsersIcon className="h-4 w-4" /> },
  { id: "services", label: "Hotel Services", icon: <SparklesIcon className="h-4 w-4" /> },
];

const BLANK_MENU_DRAFT = {
  name: "",
  description: "",
  category: "Main Course" as MenuCategory,
  price: "450",
  isVeg: true,
  prepTime: "20 mins",
  image: SSP_IMAGES.curryMain as string,
  isChefSpecial: false,
  isAvailable: true,
};

export function AdminDashboard() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("admin@ssphotel.in");
  const [password, setPassword] = useState("ssp2026");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<Tab>("overview");
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [notice, setNotice] = useState<string>("");

  // Menu modal state
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [menuDraft, setMenuDraft] = useState(BLANK_MENU_DRAFT);

  // Add service draft
  const [srvTitle, setSrvTitle] = useState("");
  const [srvSubtitle, setSrvSubtitle] = useState("");
  const [srvDesc, setSrvDesc] = useState("");

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3200);
  };

  const loadData = async () => {
    const [m, t, r, o, s] = await Promise.all([
      fetch("/api/menu", { cache: "no-store" }),
      fetch("/api/tables", { cache: "no-store" }),
      fetch("/api/reservations", { cache: "no-store" }),
      fetch("/api/orders", { cache: "no-store" }),
      fetch("/api/services", { cache: "no-store" }),
    ]);
    if (m.ok) setMenu((await m.json()).items ?? []);
    if (t.ok) setTables((await t.json()).tables ?? []);
    if (r.ok) setReservations((await r.json()).reservations ?? []);
    if (o.ok) setOrders((await o.json()).orders ?? []);
    if (s.ok) setServices((await s.json()).services ?? []);
  };

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.session?.role === "admin") {
            setSession(data.session);
            await loadData();
          }
        }
      } finally {
        setAuthLoading(false);
      }
    };
    void init();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, mode: "admin" }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error ?? "Sign-in failed.");
      return;
    }
    setSession(json.session);
    await loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setSession(null);
  };

  // Actions
  const updateResStatus = async (id: string, status: ReservationStatus) => {
    const res = await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flash(`Reservation ${id} marked as ${status}.`);
      await loadData();
    }
  };

  const toggleTable = async (table: RestaurantTable) => {
    const nextStatus = table.status === "Available" ? "Reserved" : "Available";
    const res = await fetch("/api/tables", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: table.id, status: nextStatus }),
    });
    if (res.ok) {
      flash(`Table ${table.label} set to ${nextStatus}.`);
      await loadData();
    }
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flash(`Order ${id} updated to ${status}.`);
      await loadData();
    }
  };

  const openNewMenu = () => {
    setEditingMenuId(null);
    setMenuDraft(BLANK_MENU_DRAFT);
    setMenuModalOpen(true);
  };

  const openEditMenu = (item: MenuItem) => {
    setEditingMenuId(item.id);
    setMenuDraft({
      name: item.name,
      description: item.description,
      category: item.category,
      price: String(item.price),
      isVeg: item.isVeg,
      prepTime: item.prepTime,
      image: item.image,
      isChefSpecial: Boolean(item.isChefSpecial),
      isAvailable: item.isAvailable,
    });
    setMenuModalOpen(true);
  };

  const saveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...menuDraft, price: Number(menuDraft.price) };
    const res = editingMenuId
      ? await fetch(`/api/menu/${editingMenuId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/menu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setMenuModalOpen(false);
      flash(editingMenuId ? "Menu item updated." : "New dish added to menu.");
      await loadData();
    }
  };

  const deleteMenu = async (id: string, name: string) => {
    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
    if (res.ok) {
      flash(`Removed "${name}" from menu.`);
      await loadData();
    }
  };

  const toggleService = async (srv: ServiceItem) => {
    const res = await fetch("/api/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: srv.id, isActive: !srv.isActive }),
    });
    if (res.ok) {
      flash(`${srv.title} ${!srv.isActive ? "enabled" : "paused"}.`);
      await loadData();
    }
  };

  const addService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvTitle.trim()) return;
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: srvTitle.trim(),
        subtitle: srvSubtitle.trim() || "Signature Concierge Offering",
        description: srvDesc.trim() || "Tailored luxury experience by SSP Hotel.",
        icon: "sparkles",
        image: SSP_IMAGES.lobby,
        highlights: ["Bespoke", "24/7 Desk"],
        isActive: true,
      }),
    });
    if (res.ok) {
      setSrvTitle("");
      setSrvSubtitle("");
      setSrvDesc("");
      flash("New hotel service published.");
      await loadData();
    }
  };

  // Customer CRM Aggregation
  const customers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; email: string; visits: number; spent: number }
    >();
    reservations.forEach((r) => {
      const key = r.mobileNumber;
      const existing = map.get(key) ?? {
        name: r.customerName,
        phone: r.mobileNumber,
        email: r.email,
        visits: 0,
        spent: 0,
      };
      existing.visits += 1;
      existing.spent += r.preOrderTotal ?? 0;
      map.set(key, existing);
    });
    orders.forEach((o) => {
      const key = o.customerPhone;
      const existing = map.get(key) ?? {
        name: o.customerName,
        phone: o.customerPhone,
        email: o.customerEmail ?? "—",
        visits: 0,
        spent: 0,
      };
      if (!o.reservationId) {
        existing.visits += 1;
        existing.spent += o.grandTotal;
      }
      map.set(key, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.spent - a.spent);
  }, [reservations, orders]);

  const totalRevenue = orders.reduce((s, o) => s + o.grandTotal, 0);
  const availableTables = tables.filter((t) => t.status === "Available").length;
  const activeOrders = orders.filter((o) => o.status !== "Completed").length;

  // Loading state
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a] text-[#e2c587]">
        Loading SSP Hotel Command Center...
      </div>
    );
  }

  // Admin Sign-In Gate
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a] px-4 py-12 text-[#f5efe4]">
        <div className="glass-dark-strong w-full max-w-md rounded-[2rem] p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <BrandCrest className="h-12 w-12" />
            <h1 className="mt-4 font-serif text-3xl text-[#faf7f1]">
              SSP <span className="text-[#c9a45c]">Admin Portal</span>
            </h1>
            <p className="mt-1 text-xs text-[#f5efe4]/60">
              Hotel Operations, Table Floor Plan &amp; Culinary Control
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold tracking-wider text-[#e2c587] uppercase">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="ssp-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold tracking-wider text-[#e2c587] uppercase">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ssp-input"
              />
            </div>
            {authError && <p className="text-xs text-rose-400">{authError}</p>}

            <button
              type="submit"
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold tracking-[0.16em] uppercase"
            >
              <LockIcon className="h-4 w-4" />
              Enter Management Console
            </button>
          </form>

          <p className="mt-5 rounded-xl border border-[#c9a45c]/20 bg-[#c9a45c]/8 p-3 text-center text-[11px] text-[#f3deb0]/80">
            Demo Credentials: <strong>admin@ssphotel.in</strong> /{" "}
            <strong>ssp2026</strong>
          </p>

          <Link
            href="/"
            className="mt-5 block text-center text-xs text-[#f5efe4]/60 hover:text-[#e2c587]"
          >
            ← Back to SSP HOTEL Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-[#f5efe4] lg:flex">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-[#c9a45c]/18 bg-[#0c0c10] p-5 lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between lg:block">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandCrest className="h-9 w-9" />
            <div>
              <p className="font-serif text-lg font-semibold tracking-[0.16em] text-[#faf7f1]">
                SSP <span className="text-[#c9a45c]">ADMIN</span>
              </p>
              <p className="text-[9px] tracking-[0.22em] text-[#e2c587]/70 uppercase">
                Command Center
              </p>
            </div>
          </Link>
        </div>

        <nav className="no-scrollbar mt-6 flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
          {NAV_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold tracking-wider uppercase transition ${
                  active
                    ? "bg-[#c9a45c]/20 text-[#f3deb0] border border-[#c9a45c]/45"
                    : "text-[#f5efe4]/65 border border-transparent hover:bg-white/[0.04] hover:text-[#faf7f1]"
                }`}
              >
                <span className="text-[#e2c587]">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 hidden space-y-2 border-t border-white/10 pt-5 lg:mt-auto lg:block">
          <Link
            href="/"
            className="flex w-full items-center justify-center rounded-full border border-[#c9a45c]/30 bg-white/[0.04] py-2 text-xs font-semibold text-[#e2c587] hover:bg-[#c9a45c]/15"
          >
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-white/10 py-2 text-xs text-[#f5efe4]/65 hover:text-rose-300"
          >
            <LogOutIcon className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.26em] text-[#e2c587] uppercase">
              SSP HOTEL Operations
            </p>
            <h1 className="font-serif text-3xl text-[#faf7f1]">
              {NAV_TABS.find((t) => t.id === tab)?.label}
            </h1>
          </div>
          {notice && (
            <div className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold text-emerald-200">
              {notice}
            </div>
          )}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Total Reservations", value: reservations.length, sub: "Table bookings" },
                { label: "Active Kitchen Orders", value: activeOrders, sub: "In queue / preparing" },
                { label: "Order Revenue (INR)", value: formatINR(totalRevenue), sub: "Incl. 5% GST" },
                { label: "Available Tables", value: `${availableTables}/${tables.length}`, sub: "Live floor plan" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[#c9a45c]/22 bg-[#111115] p-5"
                >
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-[#e2c587] uppercase">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-serif text-4xl font-semibold text-[#faf7f1]">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-[#f5efe4]/55">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#111115] p-5">
                <h2 className="font-serif text-2xl text-[#faf7f1]">
                  Recent Reservations
                </h2>
                <div className="mt-4 space-y-2.5">
                  {reservations.slice(0, 5).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#faf7f1]">
                          {r.customerName} • Table {r.tableLabel}
                        </p>
                        <p className="text-[#f5efe4]/55">
                          {r.id} • {r.date} {r.timeSlot} • {r.guests} guests
                        </p>
                      </div>
                      <span className="rounded-full border border-[#c9a45c]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#e2c587] uppercase">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111115] p-5">
                <h2 className="font-serif text-2xl text-[#faf7f1]">
                  Live Orders &amp; Pre-Orders
                </h2>
                <div className="mt-4 space-y-2.5">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#faf7f1]">
                          {o.id} • {o.customerName}
                        </p>
                        <p className="text-[#f5efe4]/55">
                          {o.items.length} items • {formatINR(o.grandTotal)} •{" "}
                          {o.diningType}
                        </p>
                      </div>
                      <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 uppercase">
                        {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RESERVATIONS */}
        {tab === "reservations" && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-[#111115]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-black/40 text-[11px] font-semibold tracking-wider text-[#e2c587] uppercase">
                <tr>
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Guest</th>
                  <th className="p-4">Schedule</th>
                  <th className="p-4">Table</th>
                  <th className="p-4">Pre-Order</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {reservations.map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02]">
                    <td className="p-4 font-mono text-xs text-[#e2c587]">{r.id}</td>
                    <td className="p-4">
                      <p className="font-medium text-[#faf7f1]">{r.customerName}</p>
                      <p className="text-xs text-[#f5efe4]/55">{r.mobileNumber}</p>
                    </td>
                    <td className="p-4 text-xs text-[#f5efe4]/80">
                      {r.date} <br /> {r.timeSlot} ({r.guests} guests)
                    </td>
                    <td className="p-4 text-xs">
                      <span className="font-semibold text-[#f3deb0]">{r.tableLabel}</span>{" "}
                      <br />
                      <span className="text-[#f5efe4]/55">{r.tablePreference}</span>
                    </td>
                    <td className="p-4 text-xs">
                      {r.preOrderId ? (
                        <div>
                          <span className="font-mono text-emerald-300">{r.preOrderId}</span>
                          <br />
                          <span className="text-[#e2c587]">
                            {formatINR(r.preOrderTotal ?? 0)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#f5efe4]/45">Table only</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                          r.status === "Confirmed"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : r.status === "Rejected"
                              ? "bg-rose-500/15 text-rose-300"
                              : r.status === "Completed"
                                ? "bg-sky-500/15 text-sky-300"
                                : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateResStatus(r.id, "Confirmed")}
                          title="Approve"
                          className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 p-1.5 text-emerald-300 hover:bg-emerald-500/25"
                        >
                          <CheckIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateResStatus(r.id, "Rejected")}
                          title="Reject"
                          className="rounded-lg border border-rose-400/35 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/25"
                        >
                          <XIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateResStatus(r.id, "Completed")}
                          className="rounded-lg border border-white/15 px-2 py-1 text-[10px] font-semibold uppercase text-[#f5efe4]/75 hover:text-[#e2c587]"
                        >
                          Done
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLES */}
        {tab === "tables" && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tables.map((t) => {
              const avail = t.status === "Available";
              return (
                <div
                  key={t.id}
                  className={`rounded-2xl border p-5 ${
                    avail
                      ? "border-emerald-400/30 bg-emerald-950/15"
                      : "border-rose-400/30 bg-rose-950/15"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-2xl font-semibold text-[#faf7f1]">
                      {t.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        avail
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold tracking-wider text-[#e2c587] uppercase">
                    {t.zone}
                  </p>
                  <p className="mt-1 text-xs text-[#f5efe4]/70">{t.seats} Seats</p>
                  <button
                    type="button"
                    onClick={() => toggleTable(t)}
                    className="mt-4 w-full rounded-full border border-[#c9a45c]/35 bg-black/40 py-2 text-[11px] font-semibold tracking-wider text-[#f3deb0] uppercase hover:bg-[#c9a45c] hover:text-[#09090b]"
                  >
                    Mark as {avail ? "Reserved" : "Available"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* MENU MANAGER */}
        {tab === "menu" && (
          <div className="mt-6 space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={openNewMenu}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-wider uppercase"
              >
                <PlusIcon className="h-4 w-4" />
                Add Menu Item
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {menu.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-2xl border border-white/10 bg-[#111115] p-3.5"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <VegIndicator isVeg={item.isVeg} />
                      <p className="truncate font-serif text-lg text-[#faf7f1]">
                        {item.name}
                      </p>
                    </div>
                    <p className="text-[11px] text-[#e2c587]">
                      {item.category} • {formatINR(item.price)}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditMenu(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#c9a45c]/30 px-2.5 py-1 text-[10px] font-semibold uppercase text-[#f3deb0] hover:bg-[#c9a45c]/15"
                      >
                        <EditIcon className="h-3 w-3" /> Edit / Price
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMenu(item.id, item.name)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 text-[10px] font-semibold uppercase text-rose-300 hover:bg-rose-500/15"
                      >
                        <TrashIcon className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS & PRE-ORDERS */}
        {tab === "orders" && (
          <div className="mt-6 space-y-4">
            {orders.map((o) => (
              <div
                key={o.id}
                className="rounded-2xl border border-[#c9a45c]/22 bg-[#111115] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-base font-bold text-[#e2c587]">
                      {o.id}{" "}
                      {o.reservationId && (
                        <span className="ml-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-sans text-[10px] text-emerald-300">
                          Linked Booking: {o.reservationId}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-sm text-[#faf7f1]">
                      {o.customerName} • {o.customerPhone} • {o.diningType}
                      {o.tableLabel ? ` (Table ${o.tableLabel})` : ""}
                    </p>
                    <p className="mt-2 text-xs text-[#f5efe4]/70">
                      {o.items.map((it) => `${it.quantity}× ${it.name}`).join(" • ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-2xl font-semibold text-[#e2c587]">
                      {formatINR(o.grandTotal)}
                    </p>
                    <p className="text-[11px] text-[#f5efe4]/55">
                      incl. {formatINR(o.tax)} GST
                    </p>
                  </div>
                </div>

                {/* Status Controls */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  <span className="mr-2 text-[10px] font-semibold tracking-wider text-[#f5efe4]/55 uppercase">
                    Update Status:
                  </span>
                  {ORDER_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateOrderStatus(o.id, st)}
                      className={`rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase transition ${
                        o.status === st
                          ? "bg-[#c9a45c] text-[#09090b]"
                          : "border border-white/15 bg-white/[0.03] text-[#f5efe4]/70 hover:border-[#c9a45c]/60"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === "customers" && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-[#111115]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-black/40 text-[11px] font-semibold tracking-wider text-[#e2c587] uppercase">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Bookings / Orders</th>
                  <th className="p-4 text-right">Total Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {customers.map((c) => (
                  <tr key={c.phone} className="hover:bg-white/[0.02]">
                    <td className="p-4 font-medium text-[#faf7f1]">{c.name}</td>
                    <td className="p-4 text-xs text-[#f5efe4]/75">{c.phone}</td>
                    <td className="p-4 text-xs text-[#f5efe4]/65">{c.email}</td>
                    <td className="p-4 text-xs text-[#f3deb0]">{c.visits}</td>
                    <td className="p-4 text-right font-semibold text-[#e2c587]">
                      {formatINR(c.spent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* SERVICES */}
        {tab === "services" && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={addService}
              className="grid gap-3 rounded-2xl border border-[#c9a45c]/25 bg-[#111115] p-5 md:grid-cols-4"
            >
              <input
                type="text"
                placeholder="New service title..."
                value={srvTitle}
                onChange={(e) => setSrvTitle(e.target.value)}
                className="ssp-input"
              />
              <input
                type="text"
                placeholder="Short subtitle"
                value={srvSubtitle}
                onChange={(e) => setSrvSubtitle(e.target.value)}
                className="ssp-input"
              />
              <input
                type="text"
                placeholder="Description"
                value={srvDesc}
                onChange={(e) => setSrvDesc(e.target.value)}
                className="ssp-input"
              />
              <button
                type="submit"
                className="btn-gold rounded-xl px-4 py-2.5 text-xs font-bold tracking-wider uppercase"
              >
                + Add Service
              </button>
            </form>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-2xl border border-white/10 bg-[#111115] p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wider text-[#e2c587] uppercase">
                        {srv.subtitle}
                      </p>
                      <h3 className="mt-1 font-serif text-xl text-[#faf7f1]">
                        {srv.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleService(srv)}
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                        srv.isActive
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-white/10 text-[#f5efe4]/55"
                      }`}
                    >
                      {srv.isActive ? "Active" : "Paused"}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[#f5efe4]/65">
                    {srv.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Menu Add/Edit Modal */}
      {menuModalOpen && (
        <div
          onClick={() => setMenuModalOpen(false)}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={saveMenuItem}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-3xl border border-[#c9a45c]/35 bg-[#101014] p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#faf7f1]">
                {editingMenuId ? "Edit Menu Item" : "Add New Dish"}
              </h2>
              <button
                type="button"
                onClick={() => setMenuModalOpen(false)}
                className="text-[#f5efe4]/60 hover:text-[#e2c587]"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Food name"
              value={menuDraft.name}
              onChange={(e) => setMenuDraft((d) => ({ ...d, name: e.target.value }))}
              className="ssp-input"
            />
            <textarea
              rows={2}
              placeholder="Short appetizing description"
              value={menuDraft.description}
              onChange={(e) =>
                setMenuDraft((d) => ({ ...d, description: e.target.value }))
              }
              className="ssp-input resize-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={menuDraft.category}
                onChange={(e) =>
                  setMenuDraft((d) => ({
                    ...d,
                    category: e.target.value as MenuCategory,
                  }))
                }
                className="ssp-input"
              >
                {MENU_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                required
                placeholder="Price (INR)"
                value={menuDraft.price}
                onChange={(e) => setMenuDraft((d) => ({ ...d, price: e.target.value }))}
                className="ssp-input"
              />
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#f5efe4]/80">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={menuDraft.isVeg}
                  onChange={(e) =>
                    setMenuDraft((d) => ({ ...d, isVeg: e.target.checked }))
                  }
                />
                Vegetarian
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={menuDraft.isChefSpecial}
                  onChange={(e) =>
                    setMenuDraft((d) => ({ ...d, isChefSpecial: e.target.checked }))
                  }
                />
                Chef Special
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={menuDraft.isAvailable}
                  onChange={(e) =>
                    setMenuDraft((d) => ({ ...d, isAvailable: e.target.checked }))
                  }
                />
                Available
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setMenuModalOpen(false)}
                className="rounded-full border border-white/15 px-5 py-2 text-xs uppercase text-[#f5efe4]/75"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-gold rounded-full px-6 py-2 text-xs font-bold uppercase"
              >
                Save Dish
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
