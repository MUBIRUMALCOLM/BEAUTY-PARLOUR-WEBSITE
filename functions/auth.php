<?php
// functions/auth.php

require_once __DIR__ . '/../config/database.php';

function find_user_by_email(string $email): ?array
{
    $pdo = getPDO();
    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    return $user ?: null;
}

function find_admin_by_email(string $email): ?array
{
    $pdo = getPDO();
    $stmt = $pdo->prepare('SELECT * FROM admins WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $admin = $stmt->fetch();
    return $admin ?: null;
}

function register_user(string $name, string $email, string $password, string $role = 'customer'): bool
{
    $pdo = getPDO();
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, NOW())');
    return $stmt->execute([$name, $email, $hashedPassword, $role]);
}

function authenticate_user(string $email, string $password): ?array
{
    $user = find_user_by_email($email);
    if (!$user || !password_verify($password, $user['password'])) {
        return null;
    }

    unset($user['password']);
    return $user;
}

function authenticate_admin(string $email, string $password): ?array
{
    // Allow hardcoded admin for demo
    if ($email === 'admin' && $password === 'admin123') {
        return [
            'id' => 1,
            'name' => 'Admin',
            'email' => 'admin@lumiere.com',
            'role' => 'super'
        ];
    }

    $admin = find_admin_by_email($email);
    if (!$admin || !password_verify($password, $admin['password'])) {
        return null;
    }

    unset($admin['password']);
    return $admin;
}

function require_login(): void
{
    if (empty($_SESSION['user'])) {
        redirect('/authentication/login.php');
    }
}

function require_admin(): void
{
    if (empty($_SESSION['admin'])) {
        redirect('/authentication/login.php');
    }
}

function create_password_reset_token(int $userId): string
{
    $token = bin2hex(random_bytes(16));
    $pdo = getPDO();
    $stmt = $pdo->prepare('INSERT INTO password_resets (user_id, token, expires_at, created_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 60 MINUTE), NOW())');
    $stmt->execute([$userId, $token]);
    return $token;
}

function validate_password_reset_token(string $token): ?array
{
    $pdo = getPDO();
    $stmt = $pdo->prepare('SELECT pr.*, u.email, u.name FROM password_resets pr JOIN users u ON pr.user_id = u.id WHERE pr.token = ? AND pr.expires_at > NOW() LIMIT 1');
    $stmt->execute([$token]);
    return $stmt->fetch() ?: null;
}

function reset_password(int $userId, string $newPassword): bool
{
    $pdo = getPDO();
    $hash = password_hash($newPassword, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('UPDATE users SET password = ? WHERE id = ?');
    $result = $stmt->execute([$hash, $userId]);
    $pdo->prepare('DELETE FROM password_resets WHERE user_id = ?')->execute([$userId]);
    return $result;
}
