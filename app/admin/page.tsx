import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard | SSP HOTEL",
  description:
    "Manage table reservations, floor-plan availability, menu pricing, pre-orders, orders, and hotel services at SSP HOTEL.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
