<?php
// authentication/reset.php

require_once __DIR__ . '/../includes/init.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    json_error('Please submit the reset form.', [], 405);
}

$csrfToken = $_POST['csrf_token'] ?? '';
if (!verify_csrf_token($csrfToken)) {
    json_error('CSRF verification failed.', [], 403);
}

$token = trim($_POST['token'] ?? '');
$password = $_POST['password'] ?? '';
$confirm = $_POST['password_confirm'] ?? '';

if (!$token || !$password || !$confirm) {
    json_error('Token and password fields are required.');
}

if ($password !== $confirm) {
    json_error('Passwords do not match.');
}

$reset = validate_password_reset_token($token);
if (!$reset) {
    json_error('Invalid or expired reset token.');
}

reset_password((int)$reset['user_id'], $password);
json_success('Password has been reset successfully.');
