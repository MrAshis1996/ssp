/**
 * SSP HOTEL — MongoDB / Mongoose Architecture Reference
 * -----------------------------------------------------
 * Drop-in schema definitions for connecting this Next.js API layer
 * to MongoDB Atlas (or self-hosted MongoDB) using Mongoose.
 *
 * Example connection env var: MONGODB_URI="mongodb+srv://..."
 */

export const MONGOOSE_COLLECTION_BLUEPRINTS = {
  users: {
    collection: "users",
    indexes: [{ email: 1 }, { role: 1 }],
    fields: {
      name: "String (required)",
      email: "String (required, unique, lowercase)",
      phone: "String",
      passwordHash: "String (required, bcrypt/argon2)",
      role: "Enum<'customer' | 'staff' | 'admin'>",
      loyaltyPoints: "Number (default: 0)",
      createdAt: "Date",
    },
  },
  menuItems: {
    collection: "menu_items",
    indexes: [{ category: 1, isAvailable: 1 }, { name: "text", description: "text" }],
    fields: {
      id: "String (unique)",
      name: "String (required)",
      description: "String (required)",
      category: "Enum<MenuCategory>",
      price: "Number (INR, min: 0)",
      isVeg: "Boolean",
      image: "String (URL)",
      prepTime: "String",
      spiceLevel: "Enum<'Mild' | 'Medium' | 'Royal Spice'>",
      isChefSpecial: "Boolean",
      isAvailable: "Boolean (default: true)",
      rating: "Number (default: 4.8)",
    },
  },
  restaurantTables: {
    collection: "restaurant_tables",
    indexes: [{ label: 1 }, { zone: 1, status: 1 }],
    fields: {
      label: "String (e.g. T-01, unique)",
      zone: "Enum<TableZone>",
      seats: "Number",
      status: "Enum<'Available' | 'Reserved'>",
      shape: "Enum<'round' | 'rect' | 'booth'>",
      x: "Number (floorplan %)",
      y: "Number (floorplan %)",
    },
  },
  reservations: {
    collection: "reservations",
    indexes: [
      { date: 1, timeSlot: 1, tableId: 1 }, // Compound unique availability guard
      { status: 1, createdAt: -1 },
    ],
    fields: {
      id: "String (SSP-RES-XXXX)",
      customerName: "String",
      mobileNumber: "String",
      email: "String",
      date: "String (YYYY-MM-DD)",
      timeSlot: "String",
      guests: "Number",
      tableId: "ObjectId / String ref -> restaurant_tables",
      tableLabel: "String",
      tablePreference: "Enum<TableZone>",
      specialRequests: "String",
      preOrderId: "ObjectId / String ref -> orders (optional)",
      preOrderTotal: "Number (INR)",
      status: "Enum<'Pending' | 'Confirmed' | 'Rejected' | 'Completed'>",
      createdAt: "Date",
    },
  },
  orders: {
    collection: "orders",
    indexes: [{ status: 1, createdAt: -1 }, { reservationId: 1 }],
    fields: {
      id: "String (SSP-ORD-XXXX)",
      customerName: "String",
      customerPhone: "String",
      diningType: "Enum<'Dine-In Pre-Order' | 'Takeaway' | 'Delivery'>",
      reservationId: "String (optional)",
      items: "[{ menuItemId, name, price, quantity, isVeg, image }]",
      subtotal: "Number",
      tax: "Number (5% GST)",
      grandTotal: "Number",
      status: "Enum<'Pending' | 'Confirmed' | 'Preparing' | 'Ready' | 'Completed'>",
      estimatedReadyMinutes: "Number",
      createdAt: "Date",
    },
  },
  services: {
    collection: "services",
    fields: {
      id: "String",
      title: "String",
      subtitle: "String",
      description: "String",
      icon: "String",
      image: "String",
      highlights: "[String]",
      isActive: "Boolean",
    },
  },
} as const;
