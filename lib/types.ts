export type MenuCategory =
  | "Breakfast"
  | "Lunch"
  | "Dinner"
  | "Starters"
  | "Main Course"
  | "Biryani"
  | "Chinese"
  | "Beverages"
  | "Desserts";

export type GalleryCategory =
  | "Hotel Interior"
  | "Restaurant"
  | "Special Dishes"
  | "Family Dining"
  | "Events & Celebrations";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "Ready"
  | "Completed";

export type ReservationStatus =
  | "Pending"
  | "Confirmed"
  | "Rejected"
  | "Completed";

export type TableZone =
  | "Window View"
  | "Royal Booth"
  | "Candlelight Corner"
  | "Family Lounge"
  | "Terrace Garden"
  | "Private Suite";

export type DiningType = "Dine-In Pre-Order" | "Takeaway" | "Delivery";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: MenuCategory;
  price: number; // INR
  isVeg: boolean;
  image: string;
  prepTime: string;
  spiceLevel?: "Mild" | "Medium" | "Royal Spice";
  isChefSpecial?: boolean;
  isAvailable: boolean;
  rating: number;
  calories?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  category: GalleryCategory;
  image: string;
  tag: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  image: string;
  highlights: string[];
  isActive: boolean;
}

export interface RestaurantTable {
  id: string;
  label: string;
  zone: TableZone;
  seats: number;
  status: "Available" | "Reserved";
  shape: "round" | "rect" | "booth";
  x: number; // Percentage for floor plan (0-100)
  y: number; // Percentage for floor plan (0-100)
  description: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface OrderItemRecord {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  image: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  diningType: DiningType;
  reservationId?: string;
  tableLabel?: string;
  items: OrderItemRecord[];
  subtotal: number;
  tax: number; // 5% GST
  grandTotal: number;
  status: OrderStatus;
  specialInstructions?: string;
  createdAt: string;
  estimatedReadyMinutes: number;
}

export interface Reservation {
  id: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  guests: number;
  tableId: string;
  tableLabel: string;
  tablePreference: TableZone;
  specialRequests?: string;
  status: ReservationStatus;
  preOrderId?: string;
  preOrderItems?: OrderItemRecord[];
  preOrderSubtotal?: number;
  preOrderTax?: number;
  preOrderTotal?: number;
  createdAt: string;
}

export interface Review {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  visitType: string;
  date: string;
  avatar: string;
}

export interface TimeSlot {
  time: string;
  period: "Breakfast" | "Lunch" | "Evening" | "Dinner";
  seatsLeft: number;
  status: "Available" | "Limited" | "Full";
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  phone?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "gold" | "success" | "error" | "info";
}
