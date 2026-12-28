"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  HOTEL_INFO,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_SERVICES,
  INITIAL_TABLES,
} from "@/lib/seed-data";
import type {
  CartItem,
  MenuItem,
  Order,
  OrderItemRecord,
  Reservation,
  RestaurantTable,
  ServiceItem,
  ToastMessage,
} from "@/lib/types";

interface HotelContextValue {
  // Catalog & Live Data
  menuItems: MenuItem[];
  tables: RestaurantTable[];
  services: ServiceItem[];
  orders: Order[];
  reservations: Reservation[];
  refreshAllData: () => Promise<void>;

  // Cart & Pre-Order
  cart: CartItem[];
  addToCart: (item: MenuItem, qty?: number, openDrawer?: boolean) => void;
  updateQuantity: (menuItemId: string, qty: number) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  subtotal: number;
  tax: number;
  grandTotal: number;
  totalItems: number;
  toOrderRecords: () => OrderItemRecord[];

  // Drawers & Modals
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isTrackerOpen: boolean;
  setIsTrackerOpen: (open: boolean) => void;
  trackedOrderId: string;
  openTrackerWithOrder: (orderId: string) => void;

  // Quick Pre-Order handoff to Booking Section
  scrollToBooking: (withPreOrder?: boolean) => void;
  preferredStep: number | null;
  clearPreferredStep: () => void;

  // Notifications
  toasts: ToastMessage[];
  notify: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;

  // Track last records
  lastConfirmedOrder: Order | null;
  setLastConfirmedOrder: (order: Order | null) => void;
  lastConfirmedReservation: Reservation | null;
  setLastConfirmedReservation: (res: Reservation | null) => void;
}

const HotelContext = createContext<HotelContextValue | null>(null);

export function HotelProvider({ children }: { children: React.ReactNode }) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU);
  const [tables, setTables] = useState<RestaurantTable[]>(INITIAL_TABLES);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [trackedOrderId, setTrackedOrderId] = useState("SSP-ORD-4821");
  const [preferredStep, setPreferredStep] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<Order | null>(null);
  const [lastConfirmedReservation, setLastConfirmedReservation] =
    useState<Reservation | null>(null);

  const notify = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshAllData = useCallback(async () => {
    try {
      const [menuRes, tableRes, orderRes, resRes, srvRes] = await Promise.all([
        fetch("/api/menu", { cache: "no-store" }),
        fetch("/api/tables", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/reservations", { cache: "no-store" }),
        fetch("/api/services", { cache: "no-store" }),
      ]);

      if (menuRes.ok) {
        const d = await menuRes.json();
        if (Array.isArray(d.items)) setMenuItems(d.items);
      }
      if (tableRes.ok) {
        const d = await tableRes.json();
        if (Array.isArray(d.tables)) setTables(d.tables);
      }
      if (orderRes.ok) {
        const d = await orderRes.json();
        if (Array.isArray(d.orders)) setOrders(d.orders);
      }
      if (resRes.ok) {
        const d = await resRes.json();
        if (Array.isArray(d.reservations)) setReservations(d.reservations);
      }
      if (srvRes.ok) {
        const d = await srvRes.json();
        if (Array.isArray(d.services)) setServices(d.services);
      }
    } catch {
      // Silently preserve initial seed data if network unavailable
    }
  }, []);

  // Load persisted cart & sync live backend data on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("ssp_cart");
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore storage errors
    }
    void refreshAllData();
  }, [refreshAllData]);

  useEffect(() => {
    try {
      localStorage.setItem("ssp_cart", JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const addToCart = useCallback(
    (item: MenuItem, qty = 1, openDrawer = false) => {
      setCart((prev) => {
        const existing = prev.find((entry) => entry.item.id === item.id);
        if (existing) {
          return prev.map((entry) =>
            entry.item.id === item.id
              ? { ...entry, quantity: Math.min(20, entry.quantity + qty) }
              : entry
          );
        }
        return [...prev, { item, quantity: Math.min(20, qty) }];
      });
      notify({
        title: `${item.name} added`,
        description: `Quantity ${qty} • Ready for checkout or table pre-order`,
        variant: "gold",
      });
      if (openDrawer) setIsCartOpen(true);
    },
    [notify]
  );

  const updateQuantity = useCallback((menuItemId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((e) => e.item.id !== menuItemId);
      return prev.map((e) =>
        e.item.id === menuItemId ? { ...e, quantity: Math.min(20, qty) } : e
      );
    });
  }, []);

  const removeFromCart = useCallback((menuItemId: string) => {
    setCart((prev) => prev.filter((e) => e.item.id !== menuItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cart]
  );
  const tax = useMemo(() => Math.round(subtotal * HOTEL_INFO.gstRate), [subtotal]);
  const grandTotal = subtotal + tax;
  const totalItems = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const toOrderRecords = useCallback(
    (): OrderItemRecord[] =>
      cart.map((entry) => ({
        menuItemId: entry.item.id,
        name: entry.item.name,
        price: entry.item.price,
        quantity: entry.quantity,
        isVeg: entry.item.isVeg,
        image: entry.item.image,
      })),
    [cart]
  );

  const openTrackerWithOrder = useCallback((orderId: string) => {
    setTrackedOrderId(orderId);
    setIsTrackerOpen(true);
  }, []);

  const scrollToBooking = useCallback((withPreOrder = false) => {
    if (withPreOrder) setPreferredStep(3);
    const el = document.getElementById("reserve");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const clearPreferredStep = useCallback(() => setPreferredStep(null), []);

  const value = useMemo<HotelContextValue>(
    () => ({
      menuItems,
      tables,
      services,
      orders,
      reservations,
      refreshAllData,
      cart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      subtotal,
      tax,
      grandTotal,
      totalItems,
      toOrderRecords,
      isCartOpen,
      setIsCartOpen,
      isTrackerOpen,
      setIsTrackerOpen,
      trackedOrderId,
      openTrackerWithOrder,
      scrollToBooking,
      preferredStep,
      clearPreferredStep,
      toasts,
      notify,
      dismissToast,
      lastConfirmedOrder,
      setLastConfirmedOrder,
      lastConfirmedReservation,
      setLastConfirmedReservation,
    }),
    [
      menuItems,
      tables,
      services,
      orders,
      reservations,
      refreshAllData,
      cart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      subtotal,
      tax,
      grandTotal,
      totalItems,
      toOrderRecords,
      isCartOpen,
      isTrackerOpen,
      trackedOrderId,
      openTrackerWithOrder,
      scrollToBooking,
      preferredStep,
      clearPreferredStep,
      toasts,
      notify,
      dismissToast,
      lastConfirmedOrder,
      lastConfirmedReservation,
    ]
  );

  return (
    <HotelContext.Provider value={value}>
      {children}
      {/* Floating Luxury Toasts */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-5 z-[100] flex max-w-sm flex-col gap-2.5 sm:right-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => dismissToast(toast.id)}
            className={`pointer-events-auto cursor-pointer rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl transition-all ${
              toast.variant === "error"
                ? "border-rose-500/40 bg-[#1a0f12]/90 text-rose-100"
                : toast.variant === "success"
                  ? "border-emerald-400/40 bg-[#0d1914]/90 text-emerald-50"
                  : "border-[#c9a45c]/45 bg-[#12110e]/92 text-[#f5efe4]"
            }`}
          >
            <p className="text-sm font-semibold tracking-wide text-[#e2c587]">
              {toast.title}
            </p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-[#f5efe4]/75">{toast.description}</p>
            )}
          </div>
        ))}
      </div>
    </HotelContext.Provider>
  );
}

export function useHotel() {
  const ctx = useContext(HotelContext);
  if (!ctx) {
    throw new Error("useHotel must be used inside <HotelProvider>");
  }
  return ctx;
}
