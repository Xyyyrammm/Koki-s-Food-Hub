# PHP/MySQL Backend Setup for Koki's Food Hub

This guide will help you set up a PHP REST API backend with MySQL database for your restaurant management application.

## Prerequisites

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache/Nginx web server (or XAMPP/WAMP for local development)
- PHPMyAdmin (for easy database management)

## Step 1: Database Setup

### Create Database

Open PHPMyAdmin and run the following SQL:

```sql
CREATE DATABASE kokis_food_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kokis_food_hub;
```

### Create Tables

```sql
-- Menu Items Table
CREATE TABLE menu_items (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventory Items Table
CREATE TABLE inventory_items (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(255) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  unit VARCHAR(50) NOT NULL,
  reorder_level INT NOT NULL DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE orders (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  items JSON NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  tax DECIMAL(10, 2) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Insert Sample Data

```sql
-- Sample Menu Items
INSERT INTO menu_items (name, category, price) VALUES
('Grilled Chicken', 'Main', 15.00),
('Beef Burger', 'Main', 12.50),
('Margherita Pizza', 'Main', 16.00),
('Fish & Chips', 'Main', 14.50),
('Caesar Salad', 'Appetizer', 8.50),
('French Fries', 'Appetizer', 5.00),
('Onion Rings', 'Appetizer', 6.00),
('Coca Cola', 'Beverage', 3.00),
('Orange Juice', 'Beverage', 4.50),
('Coffee', 'Beverage', 3.50),
('Chocolate Cake', 'Dessert', 7.50),
('Ice Cream', 'Dessert', 5.50);

-- Sample Inventory Items
INSERT INTO inventory_items (name, quantity, unit, reorder_level) VALUES
('Chicken Breast', 50, 'kg', 20),
('Ground Beef', 30, 'kg', 15),
('Flour', 100, 'kg', 40),
('Tomatoes', 80, 'kg', 30),
('Lettuce', 40, 'pcs', 15),
('Potatoes', 120, 'kg', 50);
```

## Step 2: PHP API Setup

Create a folder named `koki-api` in your web server's root directory (e.g., `htdocs` for XAMPP or `www` for WAMP).

### File Structure

```
koki-api/
├── config/
│   └── database.php
├── menu-items.php
├── inventory.php
└── orders.php
```

### config/database.php

```php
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
    private $host = 'localhost';
    private $db_name = 'kokis_food_hub';
    private $username = 'root';  // Change this to your MySQL username
    private $password = '';      // Change this to your MySQL password
    private $conn;

    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->exec("set names utf8mb4");
        } catch(PDOException $exception) {
            echo json_encode([
                'success' => false,
                'message' => 'Connection error: ' . $exception->getMessage()
            ]);
            exit();
        }

        return $this->conn;
    }
}
?>
```

### menu-items.php

```php
<?php
require_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Get all menu items
            $query = "SELECT * FROM menu_items ORDER BY created_at DESC";
            $stmt = $db->prepare($query);
            $stmt->execute();
            
            $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'data' => $items
            ]);
            break;

        case 'POST':
            // Add new menu item
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['name']) || !isset($data['category']) || !isset($data['price'])) {
                throw new Exception('Missing required fields');
            }
            
            $query = "INSERT INTO menu_items (name, category, price, image) 
                     VALUES (:name, :category, :price, :image)";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':name', $data['name']);
            $stmt->bindParam(':category', $data['category']);
            $stmt->bindParam(':price', $data['price']);
            $image = isset($data['image']) ? $data['image'] : null;
            $stmt->bindParam(':image', $image);
            
            if ($stmt->execute()) {
                $id = $db->lastInsertId();
                
                // Fetch the created item
                $query = "SELECT * FROM menu_items WHERE id = :id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':id', $id);
                $stmt->execute();
                $item = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode([
                    'success' => true,
                    'data' => $item
                ]);
            } else {
                throw new Exception('Failed to create item');
            }
            break;

        case 'PUT':
            // Update menu item
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['id'])) {
                throw new Exception('Item ID is required');
            }
            
            $updates = [];
            $params = [':id' => $data['id']];
            
            if (isset($data['name'])) {
                $updates[] = "name = :name";
                $params[':name'] = $data['name'];
            }
            if (isset($data['category'])) {
                $updates[] = "category = :category";
                $params[':category'] = $data['category'];
            }
            if (isset($data['price'])) {
                $updates[] = "price = :price";
                $params[':price'] = $data['price'];
            }
            if (isset($data['image'])) {
                $updates[] = "image = :image";
                $params[':image'] = $data['image'];
            }
            
            if (empty($updates)) {
                throw new Exception('No fields to update');
            }
            
            $query = "UPDATE menu_items SET " . implode(', ', $updates) . " WHERE id = :id";
            $stmt = $db->prepare($query);
            
            if ($stmt->execute($params)) {
                // Fetch the updated item
                $query = "SELECT * FROM menu_items WHERE id = :id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':id', $data['id']);
                $stmt->execute();
                $item = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode([
                    'success' => true,
                    'data' => $item
                ]);
            } else {
                throw new Exception('Failed to update item');
            }
            break;

        case 'DELETE':
            // Delete menu item
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['id'])) {
                throw new Exception('Item ID is required');
            }
            
            $query = "DELETE FROM menu_items WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $data['id']);
            
            if ($stmt->execute()) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Item deleted successfully'
                ]);
            } else {
                throw new Exception('Failed to delete item');
            }
            break;

        default:
            http_response_code(405);
            echo json_encode([
                'success' => false,
                'message' => 'Method not allowed'
            ]);
            break;
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
```

### inventory.php

```php
<?php
require_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            $query = "SELECT * FROM inventory_items ORDER BY name ASC";
            $stmt = $db->prepare($query);
            $stmt->execute();
            
            $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'data' => $items
            ]);
            break;

        case 'POST':
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['name']) || !isset($data['quantity']) || 
                !isset($data['unit']) || !isset($data['reorder_level'])) {
                throw new Exception('Missing required fields');
            }
            
            $query = "INSERT INTO inventory_items (name, quantity, unit, reorder_level) 
                     VALUES (:name, :quantity, :unit, :reorder_level)";
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':name', $data['name']);
            $stmt->bindParam(':quantity', $data['quantity']);
            $stmt->bindParam(':unit', $data['unit']);
            $stmt->bindParam(':reorder_level', $data['reorder_level']);
            
            if ($stmt->execute()) {
                $id = $db->lastInsertId();
                
                $query = "SELECT * FROM inventory_items WHERE id = :id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':id', $id);
                $stmt->execute();
                $item = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode([
                    'success' => true,
                    'data' => $item
                ]);
            } else {
                throw new Exception('Failed to create item');
            }
            break;

        case 'PUT':
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['id'])) {
                throw new Exception('Item ID is required');
            }
            
            $updates = [];
            $params = [':id' => $data['id']];
            
            if (isset($data['name'])) {
                $updates[] = "name = :name";
                $params[':name'] = $data['name'];
            }
            if (isset($data['quantity'])) {
                $updates[] = "quantity = :quantity";
                $params[':quantity'] = $data['quantity'];
            }
            if (isset($data['unit'])) {
                $updates[] = "unit = :unit";
                $params[':unit'] = $data['unit'];
            }
            if (isset($data['reorder_level'])) {
                $updates[] = "reorder_level = :reorder_level";
                $params[':reorder_level'] = $data['reorder_level'];
            }
            
            if (empty($updates)) {
                throw new Exception('No fields to update');
            }
            
            $query = "UPDATE inventory_items SET " . implode(', ', $updates) . " WHERE id = :id";
            $stmt = $db->prepare($query);
            
            if ($stmt->execute($params)) {
                $query = "SELECT * FROM inventory_items WHERE id = :id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':id', $data['id']);
                $stmt->execute();
                $item = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode([
                    'success' => true,
                    'data' => $item
                ]);
            } else {
                throw new Exception('Failed to update item');
            }
            break;

        case 'DELETE':
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['id'])) {
                throw new Exception('Item ID is required');
            }
            
            $query = "DELETE FROM inventory_items WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $data['id']);
            
            if ($stmt->execute()) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Item deleted successfully'
                ]);
            } else {
                throw new Exception('Failed to delete item');
            }
            break;

        default:
            http_response_code(405);
            echo json_encode([
                'success' => false,
                'message' => 'Method not allowed'
            ]);
            break;
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
```

### orders.php

```php
<?php
require_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            if (isset($_GET['id'])) {
                // Get single order
                $query = "SELECT * FROM orders WHERE id = :id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':id', $_GET['id']);
                $stmt->execute();
                
                $order = $stmt->fetch(PDO::FETCH_ASSOC);
                
                if ($order) {
                    $order['items'] = json_decode($order['items'], true);
                    echo json_encode([
                        'success' => true,
                        'data' => $order
                    ]);
                } else {
                    throw new Exception('Order not found');
                }
            } else {
                // Get all orders
                $query = "SELECT * FROM orders ORDER BY created_at DESC";
                $stmt = $db->prepare($query);
                $stmt->execute();
                
                $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                // Decode JSON items for each order
                foreach ($orders as &$order) {
                    $order['items'] = json_decode($order['items'], true);
                }
                
                echo json_encode([
                    'success' => true,
                    'data' => $orders
                ]);
            }
            break;

        case 'POST':
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['items']) || !isset($data['subtotal']) || 
                !isset($data['tax']) || !isset($data['total']) || 
                !isset($data['payment_method'])) {
                throw new Exception('Missing required fields');
            }
            
            $query = "INSERT INTO orders (items, subtotal, tax, total, payment_method) 
                     VALUES (:items, :subtotal, :tax, :total, :payment_method)";
            $stmt = $db->prepare($query);
            
            $items_json = json_encode($data['items']);
            
            $stmt->bindParam(':items', $items_json);
            $stmt->bindParam(':subtotal', $data['subtotal']);
            $stmt->bindParam(':tax', $data['tax']);
            $stmt->bindParam(':total', $data['total']);
            $stmt->bindParam(':payment_method', $data['payment_method']);
            
            if ($stmt->execute()) {
                $id = $db->lastInsertId();
                
                $query = "SELECT * FROM orders WHERE id = :id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':id', $id);
                $stmt->execute();
                $order = $stmt->fetch(PDO::FETCH_ASSOC);
                
                $order['items'] = json_decode($order['items'], true);
                
                echo json_encode([
                    'success' => true,
                    'data' => $order
                ]);
            } else {
                throw new Exception('Failed to create order');
            }
            break;

        default:
            http_response_code(405);
            echo json_encode([
                'success' => false,
                'message' => 'Method not allowed'
            ]);
            break;
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
```

## Step 3: Frontend Configuration

In your React application, create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost/koki-api
```

For production, change this to your actual API URL:

```env
VITE_API_URL=https://yourdomain.com/api
```

## Step 4: Testing the API

### Test with cURL or Postman

#### Get Menu Items
```bash
curl http://localhost/koki-api/menu-items.php
```

#### Add Menu Item
```bash
curl -X POST http://localhost/koki-api/menu-items.php \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Item","category":"Main","price":10.50}'
```

#### Delete Menu Item
```bash
curl -X DELETE http://localhost/koki-api/menu-items.php \
  -H "Content-Type: application/json" \
  -d '{"id":"item-id-here"}'
```

## Security Recommendations

1. **Change Database Credentials**: Update the username and password in `config/database.php`

2. **Enable Authentication**: Add JWT or session-based authentication to protect your API

3. **Input Validation**: Add more robust input validation and sanitization

4. **HTTPS**: Use HTTPS in production to encrypt data transmission

5. **Rate Limiting**: Implement rate limiting to prevent abuse

6. **SQL Injection Protection**: The code uses prepared statements, but always validate input

## Troubleshooting

### CORS Issues
If you get CORS errors, make sure the headers in `config/database.php` are correct and your Apache/Nginx allows CORS.

### Database Connection Failed
- Check your MySQL username and password in `config/database.php`
- Make sure MySQL service is running
- Verify the database name matches

### 404 Errors
- Ensure your web server is running
- Check that files are in the correct directory
- Verify the API URL in your `.env` file

## Need Help?

For more information:
- [PHP PDO Documentation](https://www.php.net/manual/en/book.pdo.php)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [PHPMyAdmin Documentation](https://docs.phpmyadmin.net/)
