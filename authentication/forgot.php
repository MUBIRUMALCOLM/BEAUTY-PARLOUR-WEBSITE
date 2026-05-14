<?php
// authentication/forgot.php

require_once __DIR__ . '/../includes/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Invalid request method.', [], 405);
}

$csrfToken = $_POST['csrf_token'] ?? '';
if (!verify_csrf_token($csrfToken)) {
    json_error('CSRF verification failed.', [], 403);
}

$email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
if (!$email) {
    json_error('Valid email is required.');
}

$user = find_user_by_email($email);
if (!$user) {
    json_error('No account found with that email address.');
}

$token = create_password_reset_token((int)$user['id']);
$resetUrl = APP_URL . '/authentication/reset.php?token=' . urlencode($token);

$subject = 'Password Reset Request';
$body = "<p>Hi " . htmlspecialchars($user['name'], ENT_QUOTES) . ",</p>" .
    "<p>You requested a password reset. Click the link below to set a new password:</p>" .
    "<p><a href=\"{$resetUrl}\">Reset your password</a></p>" .
    "<p>If you did not request this, please ignore this email.</p>";

if (!send_email($email, $user['name'], $subject, $body)) {
    json_error('Unable to send reset email. Please try again later.');
}

json_success('Password reset email has been sent.');
