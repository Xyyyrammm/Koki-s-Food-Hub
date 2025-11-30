<?php
require_once 'config/database.php';
require_once 'config/auth_middleware.php';
require_once 'config/utils.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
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
                // Allow create in dev even without auth (optional)
                $currentUser = require_auth_optional();
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['name']) || !isset($data['category']) || !isset($data['price'])) {
                throw new Exception('Missing required fields');
            }
            
            $id = uuidv4();
            $image = isset($data['image']) ? $data['image'] : null;
            
            $query = "INSERT INTO menu_items (id, name, category, price, image) VALUES (?, ?, ?, ?, ?)";
            $stmt = $db->prepare($query);
            
            if ($stmt->execute([$id, $data['name'], $data['category'], $data['price'], $image])) {
                $query = "SELECT * FROM menu_items WHERE id = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$id]);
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
                // Allow update in dev even without auth (optional)
                $currentUser = require_auth_optional();
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['id'])) {
                throw new Exception('Item ID is required');
            }
            
            $updates = [];
            $params = [];
            
            if (isset($data['name'])) {
                $updates[] = "name = ?";
                $params[] = $data['name'];
            }
            if (isset($data['category'])) {
                $updates[] = "category = ?";
                $params[] = $data['category'];
            }
            if (isset($data['price'])) {
                $updates[] = "price = ?";
                $params[] = $data['price'];
            }
            if (isset($data['image'])) {
                $updates[] = "image = ?";
                $params[] = $data['image'];
            }
            
            if (empty($updates)) {
                throw new Exception('No fields to update');
            }
            
            $params[] = $data['id'];
            $query = "UPDATE menu_items SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $db->prepare($query);
            
            if ($stmt->execute($params)) {
                $query = "SELECT * FROM menu_items WHERE id = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$data['id']]);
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
                // Allow delete in dev even without auth (optional)
                $currentUser = require_auth_optional();
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['id'])) {
                throw new Exception('Item ID is required');
            }
            
            $query = "DELETE FROM menu_items WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$data['id']]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Item deleted successfully'
            ]);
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
