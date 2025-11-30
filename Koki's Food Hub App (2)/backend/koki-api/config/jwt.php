<?php
// Simple JWT helper (no external deps) for development/testing only.
// Change SECRET to a strong random value for real deployments.

const JWT_SECRET = 'change_this_to_a_random_secret_please';
const JWT_ISS = 'kokis_food_hub_api';
const JWT_EXP_SECONDS = 3600; // 1 hour

// Note: User credentials are stored in the `users` table. `auth.php` will
// create a default admin user on first run if it doesn't exist.

function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode($data) {
    $remainder = strlen($data) % 4;
    if ($remainder) {
        $padlen = 4 - $remainder;
        $data .= str_repeat('=', $padlen);
    }
    return base64_decode(strtr($data, '-_', '+/'));
}

function jwt_generate(array $payload, $expSeconds = JWT_EXP_SECONDS) {
    $header = ['alg' => 'HS256', 'typ' => 'JWT'];
    $now = time();
    $payload = array_merge([
        'iss' => JWT_ISS,
        'iat' => $now,
        'exp' => $now + $expSeconds
    ], $payload);

    $headerEncoded = base64url_encode(json_encode($header));
    $payloadEncoded = base64url_encode(json_encode($payload));
    $signature = hash_hmac('sha256', $headerEncoded . '.' . $payloadEncoded, JWT_SECRET, true);
    $signatureEncoded = base64url_encode($signature);

    return $headerEncoded . '.' . $payloadEncoded . '.' . $signatureEncoded;
}

function jwt_validate($jwt) {
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) {
        return false;
    }
    list($headerB64, $payloadB64, $sigB64) = $parts;

    $expectedSig = base64url_encode(hash_hmac('sha256', $headerB64 . '.' . $payloadB64, JWT_SECRET, true));
    if (!hash_equals($expectedSig, $sigB64)) {
        return false;
    }

    $payloadJson = base64url_decode($payloadB64);
    $payload = json_decode($payloadJson, true);
    if (!$payload) {
        return false;
    }

    if (isset($payload['exp']) && time() > $payload['exp']) {
        return false;
    }

    return $payload;
}

?>