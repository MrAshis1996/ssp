import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { HotelProvider } from "@/components/HotelContext";
import { CartDrawer } from "@/components/CartDrawer";
import { OrderTrackerModal } from "@/components/OrderTrackerModal";
import { LuxuryCursor } from "@/components/LuxuryCursor";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SSP HOTEL — Experience Luxury. Taste Perfection.",
  description:
    "Five-star luxury hotel & fine-dining restaurant in Bhubaneswar, Odisha. Explore our signature cuisine, reserve floor-plan tables, and pre-order food for zero-wait dining.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-[#08080a] font-sans text-[#f5efe4] selection:bg-[#c9a45c] selection:text-[#08080a]">
        <HotelProvider>
          {children}
          <CartDrawer />
          <OrderTrackerModal />
          <LuxuryCursor />
        </HotelProvider>
      </body>
    </html>
  );
}
