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
            // Allow create in dev even without auth (optional)
            $currentUser = require_auth_optional();
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['name']) || !isset($data['quantity']) || 
                !isset($data['unit']) || !isset($data['reorder_level'])) {
                throw new Exception('Missing required fields');
            }
            
            $id = uuidv4();
            $query = "INSERT INTO inventory_items (id, name, quantity, unit, reorder_level) 
                     VALUES (?, ?, ?, ?, ?)";
            $stmt = $db->prepare($query);

            $params = [
                $id,
                $data['name'],
                $data['quantity'],
                $data['unit'],
                $data['reorder_level']
            ];

            if ($stmt->execute($params)) {
                $query = "SELECT * FROM inventory_items WHERE id = ?";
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
            if (isset($data['quantity'])) {
                $updates[] = "quantity = ?";
                $params[] = $data['quantity'];
            }
            if (isset($data['unit'])) {
                $updates[] = "unit = ?";
                $params[] = $data['unit'];
            }
            if (isset($data['reorder_level'])) {
                $updates[] = "reorder_level = ?";
                $params[] = $data['reorder_level'];
            }
            
            if (empty($updates)) {
                throw new Exception('No fields to update');
            }
            
            $params[] = $data['id'];
            $query = "UPDATE inventory_items SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $db->prepare($query);
            
            if ($stmt->execute($params)) {
                $query = "SELECT * FROM inventory_items WHERE id = ?";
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
            
            $query = "DELETE FROM inventory_items WHERE id = ?";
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