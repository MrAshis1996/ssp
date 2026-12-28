-- =============================================================================
-- SSP HOTEL — Production MySQL 8+ Relational Schema
-- Ready for Prisma, Drizzle, or mysql2 integration in Node.js API Routes
-- =============================================================================

CREATE DATABASE IF NOT EXISTS ssp_hotel CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ssp_hotel;

-- 1. Users (Customers & Hotel Staff/Admins)
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'staff', 'admin') NOT NULL DEFAULT 'customer',
  loyalty_points INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Restaurant Menu Items
CREATE TABLE menu_items (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  category ENUM(
    'Breakfast', 'Lunch', 'Dinner', 'Starters',
    'Main Course', 'Biryani', 'Chinese', 'Beverages', 'Desserts'
  ) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  is_veg BOOLEAN NOT NULL DEFAULT TRUE,
  image_url VARCHAR(500) NOT NULL,
  prep_time VARCHAR(32) NOT NULL DEFAULT '20 mins',
  spice_level ENUM('Mild', 'Medium', 'Royal Spice') NULL,
  is_chef_special BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  rating DECIMAL(2, 1) NOT NULL DEFAULT 4.8,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_menu_category (category),
  INDEX idx_menu_available (is_available)
);

-- 3. Physical Dining Tables
CREATE TABLE restaurant_tables (
  id VARCHAR(36) PRIMARY KEY,
  label VARCHAR(20) NOT NULL UNIQUE,
  zone ENUM(
    'Window View', 'Royal Booth', 'Candlelight Corner',
    'Family Lounge', 'Terrace Garden', 'Private Suite'
  ) NOT NULL,
  seats TINYINT UNSIGNED NOT NULL,
  status ENUM('Available', 'Reserved', 'Maintenance') NOT NULL DEFAULT 'Available',
  shape ENUM('round', 'rect', 'booth') NOT NULL DEFAULT 'round',
  floor_x DECIMAL(5, 2) NOT NULL DEFAULT 50.00,
  floor_y DECIMAL(5, 2) NOT NULL DEFAULT 50.00,
  description VARCHAR(255)
);

-- 4. Orders (Dine-In Pre-Orders, Takeaway & Delivery)
CREATE TABLE orders (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_email VARCHAR(160) NULL,
  dining_type ENUM('Dine-In Pre-Order', 'Takeaway', 'Delivery') NOT NULL,
  table_label VARCHAR(20) NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  tax_gst DECIMAL(10, 2) NOT NULL,
  grand_total DECIMAL(10, 2) NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed') NOT NULL DEFAULT 'Pending',
  special_instructions TEXT NULL,
  estimated_ready_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 25,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_orders_status (status),
  INDEX idx_orders_created (created_at)
);

-- 5. Order Line Items
CREATE TABLE order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(36) NOT NULL,
  menu_item_id VARCHAR(36) NULL,
  item_name VARCHAR(160) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  is_veg BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL
);

-- 6. Table Reservations (with optional Pre-Order Link)
CREATE TABLE reservations (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NULL,
  customer_name VARCHAR(120) NOT NULL,
  mobile_number VARCHAR(20) NOT NULL,
  email VARCHAR(160) NOT NULL,
  booking_date DATE NOT NULL,
  time_slot VARCHAR(32) NOT NULL,
  guests TINYINT UNSIGNED NOT NULL,
  table_id VARCHAR(36) NOT NULL,
  table_preference VARCHAR(64) NOT NULL,
  special_requests TEXT NULL,
  pre_order_id VARCHAR(36) NULL,
  status ENUM('Pending', 'Confirmed', 'Rejected', 'Completed') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (table_id) REFERENCES restaurant_tables(id),
  FOREIGN KEY (pre_order_id) REFERENCES orders(id) ON DELETE SET NULL,
  UNIQUE KEY uq_table_date_slot (table_id, booking_date, time_slot),
  INDEX idx_res_date (booking_date),
  INDEX idx_res_status (status)
);

-- 7. Hotel Services
CREATE TABLE services (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  subtitle VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  icon_key VARCHAR(40) NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  highlights_json JSON NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0
);

-- 8. Guest Reviews
CREATE TABLE reviews (
  id VARCHAR(36) PRIMARY KEY,
  guest_name VARCHAR(120) NOT NULL,
  guest_role VARCHAR(120),
  rating TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  visit_type VARCHAR(80),
  avatar_url VARCHAR(500),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
