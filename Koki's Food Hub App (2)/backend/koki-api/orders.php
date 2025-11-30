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
            if (isset($_GET['id'])) {
                $query = "SELECT * FROM orders WHERE id = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$_GET['id']]);
                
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
                $query = "SELECT * FROM orders ORDER BY created_at DESC";
                $stmt = $db->prepare($query);
                $stmt->execute();
                
                $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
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
            $currentUser = require_auth();
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!isset($data['items']) || !isset($data['subtotal']) || 
                !isset($data['tax']) || !isset($data['total']) || 
                !isset($data['payment_method'])) {
                throw new Exception('Missing required fields');
            }
            
            $id = uuidv4();
            $items_json = json_encode($data['items']);
            
            $query = "INSERT INTO orders (id, items, subtotal, tax, total, payment_method) 
                     VALUES (?, ?, ?, ?, ?, ?)";
            $stmt = $db->prepare($query);

            $params = [
                $id,
                $items_json,
                $data['subtotal'],
                $data['tax'],
                $data['total'],
                $data['payment_method']
            ];

            if ($stmt->execute($params)) {
                $query = "SELECT * FROM orders WHERE id = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$id]);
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
