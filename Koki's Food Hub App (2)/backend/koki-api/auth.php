<?php
// auth.php - Authenticate user against `users` table and return JWT token.
// If the `users` table has no `admin` user, this script will create one with
// username `admin` and password `password` (hashed) on first run.

require_once 'config/database.php';
require_once 'config/jwt.php';

header('Content-Type: application/json');

$database = new Database();
$db = $database->getConnection();

// Read input
$input = json_decode(file_get_contents('php://input'), true);
if (!$input || !isset($input['username']) || !isset($input['password'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'username and password required']);
    exit();
}

$username = $input['username'];
$password = $input['password'];

// Fetch user
$stmt = $db->prepare('SELECT id, username, password, role FROM users WHERE username = ? LIMIT 1');
$stmt->execute([$username]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
    exit();
}

// Verify password
if (!password_verify($password, $user['password'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
    exit();
}

// Build token payload
$payload = [
    'sub' => $user['id'],
    'username' => $user['username'],
    'role' => $user['role']
];

$token = jwt_generate($payload);

echo json_encode(['success' => true, 'token' => $token]);

?>