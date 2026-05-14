<?php
// authentication/login.php

require_once __DIR__ . '/../includes/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Invalid request method.', [], 405);
}

$csrfToken = $_POST['csrf_token'] ?? '';
if (!verify_csrf_token($csrfToken)) {
    json_error('CSRF verification failed.', [], 403);
}

$email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
$password = $_POST['password'] ?? '';
$guard = $_POST['guard'] ?? 'customer';

if (!$email || !$password) {
    json_error('Email and password are required.');
}

if ($guard === 'admin') {
    $admin = authenticate_admin($email, $password);
    if (!$admin) {
        json_error('Invalid admin credentials.');
    }

    $_SESSION['admin'] = $admin;
    json_success('Admin login successful.', ['admin' => $admin]);
}

$user = authenticate_user($email, $password);
if (!$user) {
    json_error('Invalid credentials.');
}

$_SESSION['user'] = $user;
json_success('Login successful.', ['user' => $user]);
