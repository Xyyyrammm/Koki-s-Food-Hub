<?php
// manage_user.php
// CLI utility to create a user or change password.
// Usage (PowerShell or CMD):
// php manage_user.php create <username> <password> [role]
// php manage_user.php passwd <username> <newpassword>
// php manage_user.php delete <username>

require_once 'config/database.php';

if (PHP_SAPI !== 'cli') {
    echo "This script must be run from the command line.\n";
    exit(1);
}

$argv = $_SERVER['argv'];
if (count($argv) < 3) {
    echo "Usage:\n";
    echo "  php manage_user.php create <username> <password> [role]\n";
    echo "  php manage_user.php passwd <username> <newpassword>\n";
    echo "  php manage_user.php delete <username>\n";
    exit(1);
}

$action = $argv[1];
$username = $argv[2];

$database = new Database();
$db = $database->getConnection();

try {
    if ($action === 'create') {
        if (!isset($argv[3])) {
            echo "Password required for create.\n";
            exit(1);
        }
        $password = $argv[3];
        $role = isset($argv[4]) ? $argv[4] : 'user';

        // Check if user exists
        $stmt = $db->prepare('SELECT COUNT(*) as cnt FROM users WHERE username = :username');
        $stmt->execute([':username' => $username]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row && (int)$row['cnt'] > 0) {
            echo "User '$username' already exists. Use 'passwd' to change password.\n";
            exit(1);
        }

        $hashed = password_hash($password, PASSWORD_DEFAULT);
        $insert = $db->prepare('INSERT INTO users (id, username, password, role) VALUES (UUID(), :username, :password, :role)');
        $insert->execute([':username' => $username, ':password' => $hashed, ':role' => $role]);
        echo "User '$username' created with role '$role'.\n";
        exit(0);
    } elseif ($action === 'passwd') {
        if (!isset($argv[3])) {
            echo "New password required.\n";
            exit(1);
        }
        $newpw = $argv[3];

        $stmt = $db->prepare('SELECT id FROM users WHERE username = :username LIMIT 1');
        $stmt->execute([':username' => $username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$user) {
            echo "User '$username' not found.\n";
            exit(1);
        }
        $hashed = password_hash($newpw, PASSWORD_DEFAULT);
        $upd = $db->prepare('UPDATE users SET password = :password WHERE username = :username');
        $upd->execute([':password' => $hashed, ':username' => $username]);
        echo "Password for '$username' updated.\n";
        exit(0);
    } elseif ($action === 'delete') {
        $stmt = $db->prepare('DELETE FROM users WHERE username = :username');
        $stmt->execute([':username' => $username]);
        echo "User '$username' deleted (if existed).\n";
        exit(0);
    } else {
        echo "Unknown action: $action\n";
        exit(1);
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
