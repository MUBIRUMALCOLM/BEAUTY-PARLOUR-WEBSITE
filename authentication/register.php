<?php
// authentication/register.php

require_once __DIR__ . '/../includes/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Invalid request method.', [], 405);
}

$csrfToken = $_POST['csrf_token'] ?? '';
if (!verify_csrf_token($csrfToken)) {
    json_error('CSRF verification failed.', [], 403);
}

$name = sanitize_text($_POST['name'] ?? '');
$email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
$password = $_POST['password'] ?? '';
$role = in_array($_POST['role'] ?? 'customer', ['customer', 'staff', 'admin'], true) ? $_POST['role'] : 'customer';

if (!$name || !$email || !$password) {
    json_error('Name, email, and password are required.');
}

if (find_user_by_email($email)) {
    json_error('Email is already registered.');
}

$registered = register_user($name, $email, $password, $role);
if (!$registered) {
    json_error('Registration failed. Please try again later.');
}

$jsonResponse = [
    'user' => ['name' => $name, 'email' => $email, 'role' => $role]
];
json_success('Registration successful. Please login.', $jsonResponse);
