-- Seed SQL for Koki's Food Hub
-- Creates database, tables, and inserts sample data

CREATE DATABASE IF NOT EXISTS `kokis_food_hub` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `kokis_food_hub`;

-- Menu Items Table
CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `image` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inventory Items Table
CREATE TABLE IF NOT EXISTS `inventory_items` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 0,
  `unit` VARCHAR(50) NOT NULL,
  `reorder_level` INT NOT NULL DEFAULT 0,
  `last_updated` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders Table
CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(36) PRIMARY KEY,
  `items` JSON NOT NULL,
  `subtotal` DECIMAL(10,2) NOT NULL,
  `tax` DECIMAL(10,2) NOT NULL,
  `total` DECIMAL(10,2) NOT NULL,
  `payment_method` VARCHAR(20) NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `status` VARCHAR(20) DEFAULT 'completed',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users Table (for authentication)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'user',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample menu items (using UUID() for ids)
INSERT INTO `menu_items` (`id`, `name`, `category`, `price`) VALUES
(UUID(), 'Grilled Chicken', 'Main', 15.00),
(UUID(), 'Beef Burger', 'Main', 12.50),
(UUID(), 'Margherita Pizza', 'Main', 16.00),
(UUID(), 'Fish & Chips', 'Main', 14.50),
(UUID(), 'Caesar Salad', 'Appetizer', 8.50),
(UUID(), 'French Fries', 'Appetizer', 5.00),
(UUID(), 'Onion Rings', 'Appetizer', 6.00),
(UUID(), 'Coca Cola', 'Beverage', 3.00),
(UUID(), 'Orange Juice', 'Beverage', 4.50),
(UUID(), 'Coffee', 'Beverage', 3.50),
(UUID(), 'Chocolate Cake', 'Dessert', 7.50),
(UUID(), 'Ice Cream', 'Dessert', 5.50);

-- Insert sample inventory items
INSERT INTO `inventory_items` (`id`, `name`, `quantity`, `unit`, `reorder_level`) VALUES
(UUID(), 'Chicken Breast', 50, 'kg', 20),
(UUID(), 'Ground Beef', 30, 'kg', 15),
(UUID(), 'Flour', 100, 'kg', 40),
(UUID(), 'Tomatoes', 80, 'kg', 30),
(UUID(), 'Lettuce', 40, 'pcs', 15),
(UUID(), 'Potatoes', 120, 'kg', 50);

-- Seed a default admin user with pre-hashed password for convenient import.
-- Password: "password"
INSERT INTO `users` (`id`, `username`, `password`, `role`) VALUES
(UUID(), 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Yu4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
