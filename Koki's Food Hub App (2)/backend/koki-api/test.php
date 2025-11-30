<?php
// test.php - Simple health check endpoint

header('Content-Type: application/json');

$response = [
    'status' => 'ok',
    'timestamp' => date('Y-m-d H:i:s'),
    'php_version' => phpversion(),
    'server' => $_SERVER['SERVER_SOFTWARE'] ?? 'unknown',
];

// Test database connection
try {
    $host = 'localhost';
    $db_name = 'kokis_food_hub';
    $username = 'root';
    $password = '';
    
    $conn = new PDO(
        "mysql:host=" . $host . ";dbname=" . $db_name,
        $username,
        $password
    );
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $response['database'] = 'connected';
    
    // Check tables
    $stmt = $conn->prepare("SHOW TABLES");
    $stmt->execute();
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $response['tables'] = $tables;
    
} catch (PDOException $e) {
    $response['database'] = 'error';
    $response['database_error'] = $e->getMessage();
}

// Test file structure
$response['files'] = [
    'auth.php' => file_exists('auth.php'),
    'menu-items.php' => file_exists('menu-items.php'),
    'inventory.php' => file_exists('inventory.php'),
    'orders.php' => file_exists('orders.php'),
    'pos.php' => file_exists('pos.php'),
    'config/database.php' => file_exists('config/database.php'),
    'config/jwt.php' => file_exists('config/jwt.php'),
    'config/auth_middleware.php' => file_exists('config/auth_middleware.php'),
    'config/utils.php' => file_exists('config/utils.php'),
];

http_response_code(200);
echo json_encode($response, JSON_PRETTY_PRINT);
?>
