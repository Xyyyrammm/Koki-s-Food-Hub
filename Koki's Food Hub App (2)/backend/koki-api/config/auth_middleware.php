<?php
require_once 'jwt.php';

function get_authorization_header() {
    $headers = null;
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
    } else if (function_exists('getallheaders')) {
        $allHeaders = getallheaders();
        if (isset($allHeaders['Authorization'])) {
            $headers = trim($allHeaders['Authorization']);
        } elseif (isset($allHeaders['authorization'])) {
            $headers = trim($allHeaders['authorization']);
        }
    }
    return $headers;
}

function get_bearer_token() {
    $headers = get_authorization_header();
    if (!empty($headers)) {
        if (preg_match('/Bearer\s+(.*)$/i', $headers, $matches)) {
            return $matches[1];
        }
    }
    return null;
}

function require_auth() {
    $token = get_bearer_token();
    if (!$token) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized: no token provided']);
        exit();
    }

    $payload = jwt_validate($token);
    if (!$payload) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized: invalid or expired token']);
        exit();
    }

    return $payload;
}

function require_auth_optional() {
    $token = get_bearer_token();
    if (!$token) {
        return null;
    }

    $payload = jwt_validate($token);
    if (!$payload) {
        return null;
    }

    return $payload;
}

?>