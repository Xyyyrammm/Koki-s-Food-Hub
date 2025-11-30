<?php
// me.php - validate Authorization Bearer token and return user payload
require_once 'config/jwt.php';
header('Content-Type: application/json');

$headers = getallheaders();
$auth = null;
if (isset($headers['Authorization'])) $auth = $headers['Authorization'];
if (!$auth && isset($headers['authorization'])) $auth = $headers['authorization'];

if (!$auth) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Authorization header missing']);
    exit();
}

if (preg_match('/Bearer\s+(.*)/i', $auth, $matches)) {
    $token = $matches[1];
    $payload = jwt_validate($token);
    if ($payload === false) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid or expired token']);
        exit();
    }
    echo json_encode(['success' => true, 'data' => $payload]);
    exit();
} else {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Bearer token not found']);
    exit();
}

?>
