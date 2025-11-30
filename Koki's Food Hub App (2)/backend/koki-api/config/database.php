<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

class Database {
    private $db_path = 'kokis_food_hub.db';
    private $conn;

    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO(
                "sqlite:" . __DIR__ . '/../../' . $this->db_path
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            // Initialize database schema if needed
            $this->initializeSchema();
        } catch(PDOException $exception) {
            echo json_encode([
                'success' => false,
                'message' => 'Connection error: ' . $exception->getMessage()
            ]);
            exit();
        }

        return $this->conn;
    }

    private function initializeSchema() {
        // Create tables if they don't exist
        $tables = [
            'menu_items' => 'CREATE TABLE IF NOT EXISTS menu_items (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                price REAL NOT NULL,
                image TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )',
            'inventory_items' => 'CREATE TABLE IF NOT EXISTS inventory_items (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 0,
                unit TEXT NOT NULL,
                reorder_level INTEGER NOT NULL DEFAULT 0,
                last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
            )',
            'orders' => 'CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                items TEXT NOT NULL,
                subtotal REAL NOT NULL,
                tax REAL NOT NULL,
                total REAL NOT NULL,
                payment_method TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )',
            'users' => 'CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                role TEXT DEFAULT "user",
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )'
        ];

        foreach ($tables as $statement) {
            try {
                $this->conn->exec($statement);
            } catch (Exception $e) {
                // Table may already exist
            }
        }

        // Ensure default admin user exists
        try {
            $check = $this->conn->prepare('SELECT COUNT(*) as cnt FROM users WHERE username = ?');
            $check->execute(['admin']);
            $row = $check->fetch(PDO::FETCH_ASSOC);
            if (!$row || (int)$row['cnt'] === 0) {
                $hashed = password_hash('password', PASSWORD_DEFAULT);
                $insert = $this->conn->prepare('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)');
                $insert->execute([uniqid(), 'admin', $hashed, 'admin']);
            }
        } catch (Exception $e) {
            // User may already exist
        }

        // Seed sample data if tables are empty
        try {
            $check = $this->conn->prepare('SELECT COUNT(*) as cnt FROM menu_items');
            $check->execute();
            $row = $check->fetch(PDO::FETCH_ASSOC);
            if ((int)$row['cnt'] === 0) {
                $this->seedSampleData();
            }
        } catch (Exception $e) {
            // Already seeded
        }
    }

    private function seedSampleData() {
        $samples_menu = [
            ['Grilled Chicken', 'Main', 15.00],
            ['Beef Burger', 'Main', 12.50],
            ['Margherita Pizza', 'Main', 16.00],
            ['Fish & Chips', 'Main', 14.50],
            ['Caesar Salad', 'Appetizer', 8.50],
            ['French Fries', 'Appetizer', 5.00],
            ['Onion Rings', 'Appetizer', 6.00],
            ['Coca Cola', 'Beverage', 3.00],
            ['Orange Juice', 'Beverage', 4.50],
            ['Coffee', 'Beverage', 3.50],
            ['Chocolate Cake', 'Dessert', 7.50],
            ['Ice Cream', 'Dessert', 5.50],
        ];

        foreach ($samples_menu as $item) {
            $insert = $this->conn->prepare('INSERT INTO menu_items (id, name, category, price) VALUES (?, ?, ?, ?)');
            $insert->execute([uniqid(), $item[0], $item[1], $item[2]]);
        }

        $samples_inv = [
            ['Chicken Breast', 50, 'kg', 20],
            ['Ground Beef', 30, 'kg', 15],
            ['Flour', 100, 'kg', 40],
            ['Tomatoes', 80, 'kg', 30],
            ['Lettuce', 40, 'pcs', 15],
            ['Potatoes', 120, 'kg', 50],
        ];

        foreach ($samples_inv as $item) {
            $insert = $this->conn->prepare('INSERT INTO inventory_items (id, name, quantity, unit, reorder_level) VALUES (?, ?, ?, ?, ?)');
            $insert->execute([uniqid(), $item[0], $item[1], $item[2], $item[3]]);
        }
    }
}
?>