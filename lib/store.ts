import {
  HOTEL_INFO,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_SERVICES,
  INITIAL_TABLES,
} from "./seed-data";
import type {
  MenuItem,
  Order,
  OrderItemRecord,
  OrderStatus,
  Reservation,
  ReservationStatus,
  RestaurantTable,
  ServiceItem,
} from "./types";

/**
 * SSP HOTEL In-Memory Server Repository
 * -------------------------------------
 * Provides a clean CRUD facade for all Next.js Route Handlers.
 * Swap these methods with Prisma / mysql2 (`lib/schema.sql`) or
 * Mongoose (`lib/mongodb-schema.ts`) when deploying with a live database.
 */
interface HotelDatabase {
  menu: MenuItem[];
  tables: RestaurantTable[];
  reservations: Reservation[];
  orders: Order[];
  services: ServiceItem[];
}

declare global {
  var __sspHotelDb: HotelDatabase | undefined;
}

function getDb(): HotelDatabase {
  if (!globalThis.__sspHotelDb) {
    globalThis.__sspHotelDb = {
      menu: INITIAL_MENU.map((m) => ({ ...m })),
      tables: INITIAL_TABLES.map((t) => ({ ...t })),
      reservations: INITIAL_RESERVATIONS.map((r) => ({ ...r })),
      orders: INITIAL_ORDERS.map((o) => ({ ...o })),
      services: INITIAL_SERVICES.map((s) => ({ ...s })),
    };
  }
  return globalThis.__sspHotelDb;
}

export function generateId(prefix: "SSP-RES" | "SSP-ORD" | "m" | "srv"): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  if (prefix === "SSP-RES" || prefix === "SSP-ORD") {
    return `${prefix}-${num}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${num}`;
}

export function computeTotals(items: OrderItemRecord[]) {
  const subtotal = items.reduce((sum, entry) => sum + entry.price * entry.quantity, 0);
  const tax = Math.round(subtotal * HOTEL_INFO.gstRate);
  const grandTotal = subtotal + tax;
  return { subtotal, tax, grandTotal };
}

// ---------- MENU ----------
export function listMenu(): MenuItem[] {
  return getDb().menu;
}

export function getMenuItem(id: string): MenuItem | undefined {
  return getDb().menu.find((m) => m.id === id);
}

export function createMenuItem(data: Omit<MenuItem, "id">): MenuItem {
  const item: MenuItem = { ...data, id: generateId("m") };
  getDb().menu.unshift(item);
  return item;
}

export function updateMenuItem(id: string, patch: Partial<MenuItem>): MenuItem | null {
  const db = getDb();
  const idx = db.menu.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  db.menu[idx] = { ...db.menu[idx], ...patch, id };
  return db.menu[idx];
}

export function deleteMenuItem(id: string): boolean {
  const db = getDb();
  const before = db.menu.length;
  db.menu = db.menu.filter((m) => m.id !== id);
  return db.menu.length < before;
}

// ---------- TABLES ----------
export function listTables(): RestaurantTable[] {
  return getDb().tables;
}

export function updateTable(
  id: string,
  patch: Partial<Pick<RestaurantTable, "status" | "seats" | "zone">>
): RestaurantTable | null {
  const db = getDb();
  const idx = db.tables.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  db.tables[idx] = { ...db.tables[idx], ...patch, id };
  return db.tables[idx];
}

// ---------- ORDERS ----------
export function listOrders(): Order[] {
  return getDb().orders;
}

export function getOrder(id: string): Order | undefined {
  return getDb().orders.find((o) => o.id.toUpperCase() === id.toUpperCase());
}

export function createOrder(
  payload: Omit<Order, "id" | "subtotal" | "tax" | "grandTotal" | "status" | "createdAt" | "estimatedReadyMinutes">
): Order {
  const { subtotal, tax, grandTotal } = computeTotals(payload.items);
  const order: Order = {
    ...payload,
    id: generateId("SSP-ORD"),
    subtotal,
    tax,
    grandTotal,
    status: "Pending",
    createdAt: new Date().toISOString(),
    estimatedReadyMinutes: Math.max(15, Math.min(40, payload.items.length * 7 + 10)),
  };
  getDb().orders.unshift(order);
  return order;
}

export function updateOrderStatus(id: string, status: OrderStatus): Order | null {
  const db = getDb();
  const idx = db.orders.findIndex((o) => o.id.toUpperCase() === id.toUpperCase());
  if (idx === -1) return null;
  db.orders[idx] = {
    ...db.orders[idx],
    status,
    estimatedReadyMinutes:
      status === "Ready" || status === "Completed" ? 0 : db.orders[idx].estimatedReadyMinutes,
  };
  return db.orders[idx];
}

// ---------- RESERVATIONS ----------
export function listReservations(): Reservation[] {
  return getDb().reservations;
}

export function getReservation(id: string): Reservation | undefined {
  return getDb().reservations.find((r) => r.id.toUpperCase() === id.toUpperCase());
}

export function createReservation(payload: {
  customerName: string;
  mobileNumber: string;
  email: string;
  date: string;
  timeSlot: string;
  guests: number;
  tableId: string;
  tablePreference: Reservation["tablePreference"];
  specialRequests?: string;
  preOrderItems?: OrderItemRecord[];
}): { reservation: Reservation; order?: Order } {
  const db = getDb();
  const table = db.tables.find((t) => t.id === payload.tableId) ?? db.tables[0];

  const reservationId = generateId("SSP-RES");
  let linkedOrder: Order | undefined;

  if (payload.preOrderItems && payload.preOrderItems.length > 0) {
    const { subtotal, tax, grandTotal } = computeTotals(payload.preOrderItems);
    linkedOrder = {
      id: generateId("SSP-ORD"),
      customerName: payload.customerName,
      customerPhone: payload.mobileNumber,
      customerEmail: payload.email,
      diningType: "Dine-In Pre-Order",
      reservationId,
      tableLabel: table.label,
      items: payload.preOrderItems,
      subtotal,
      tax,
      grandTotal,
      status: "Confirmed",
      specialInstructions: payload.specialRequests,
      createdAt: new Date().toISOString(),
      estimatedReadyMinutes: 25,
    };
    db.orders.unshift(linkedOrder);
  }

  const reservation: Reservation = {
    id: reservationId,
    customerName: payload.customerName,
    mobileNumber: payload.mobileNumber,
    email: payload.email,
    date: payload.date,
    timeSlot: payload.timeSlot,
    guests: payload.guests,
    tableId: table.id,
    tableLabel: table.label,
    tablePreference: payload.tablePreference,
    specialRequests: payload.specialRequests,
    status: "Confirmed",
    preOrderId: linkedOrder?.id,
    preOrderItems: linkedOrder?.items,
    preOrderSubtotal: linkedOrder?.subtotal,
    preOrderTax: linkedOrder?.tax,
    preOrderTotal: linkedOrder?.grandTotal,
    createdAt: new Date().toISOString(),
  };

  db.reservations.unshift(reservation);

  // Mark selected table reserved in the live floor plan
  const tableIdx = db.tables.findIndex((t) => t.id === table.id);
  if (tableIdx !== -1) {
    db.tables[tableIdx] = { ...db.tables[tableIdx], status: "Reserved" };
  }

  return { reservation, order: linkedOrder };
}

export function updateReservationStatus(
  id: string,
  status: ReservationStatus
): Reservation | null {
  const db = getDb();
  const idx = db.reservations.findIndex((r) => r.id.toUpperCase() === id.toUpperCase());
  if (idx === -1) return null;
  db.reservations[idx] = { ...db.reservations[idx], status };

  // Release table if rejected or completed
  if (status === "Rejected" || status === "Completed") {
    const tIdx = db.tables.findIndex((t) => t.id === db.reservations[idx].tableId);
    if (tIdx !== -1) {
      db.tables[tIdx] = { ...db.tables[tIdx], status: "Available" };
    }
  } else if (status === "Confirmed") {
    const tIdx = db.tables.findIndex((t) => t.id === db.reservations[idx].tableId);
    if (tIdx !== -1) {
      db.tables[tIdx] = { ...db.tables[tIdx], status: "Reserved" };
    }
  }

  return db.reservations[idx];
}

export function deleteReservation(id: string): boolean {
  const db = getDb();
  const target = db.reservations.find((r) => r.id === id);
  if (!target) return false;
  db.reservations = db.reservations.filter((r) => r.id !== id);
  const tIdx = db.tables.findIndex((t) => t.id === target.tableId);
  if (tIdx !== -1) {
    db.tables[tIdx] = { ...db.tables[tIdx], status: "Available" };
  }
  return true;
}

// ---------- SERVICES ----------
export function listServices(): ServiceItem[] {
  return getDb().services;
}

export function createService(data: Omit<ServiceItem, "id">): ServiceItem {
  const srv: ServiceItem = { ...data, id: generateId("srv") };
  getDb().services.push(srv);
  return srv;
}

export function updateService(id: string, patch: Partial<ServiceItem>): ServiceItem | null {
  const db = getDb();
  const idx = db.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  db.services[idx] = { ...db.services[idx], ...patch, id };
  return db.services[idx];
}
