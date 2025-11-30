<?php
// register.php - simple HTTP registration endpoint for local dev
// Accepts { name, email, password } as JSON and creates a user

require_once 'config/database.php';

header('Content-Type: application/json');

$database = new Database();
$db = $database->getConnection();

$input = json_decode(file_get_contents('php://input'), true);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

if (!$input || (!isset($input['password']) || (!isset($input['email']) && !isset($input['name'])))) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'name/email and password required']);
    exit();
}

$name = isset($input['name']) ? trim($input['name']) : '';
$email = isset($input['email']) ? trim($input['email']) : '';
$password = $input['password'];

// Decide username: prefer email if provided, otherwise use name
$username = $email !== '' ? $email : ($name !== '' ? $name : null);
if (!$username) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'username could not be derived']);
    exit();
}

try {
    // Check if user exists
    $stmt = $db->prepare('SELECT COUNT(*) as cnt FROM users WHERE username = ?');
    $stmt->execute([$username]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($row && (int)$row['cnt'] > 0) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'User already exists']);
        exit();
    }

    $hashed = password_hash($password, PASSWORD_DEFAULT);
    // Use uniqid for id (compatible with existing DB seeding)
    $id = uniqid();
    $insert = $db->prepare('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)');
    $insert->execute([$id, $username, $hashed, 'user']);

    echo json_encode(['success' => true, 'message' => 'User created', 'data' => ['id' => $id, 'username' => $username]]);
    exit();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error', 'error' => $e->getMessage()]);
    exit();
}

?>
