<?php
// api/auth.php

require_once __DIR__ . '/../includes/init.php';

$action = get_post('action', get_get('action', ''));
if (!$action) {
    json_error('Missing action parameter.');
}

switch ($action) {
    case 'login':
        $email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $password = $_POST['password'] ?? '';
        $guard = get_post('guard', 'customer');

        if (!$email || !$password) {
            json_error('Email and password are required.');
        }

        if ($guard === 'admin') {
            $admin = authenticate_admin($email, $password);
            if (!$admin) {
                json_error('Invalid admin credentials.');
            }
            $_SESSION['admin'] = $admin;
            json_success('Admin logged in.', ['admin' => $admin]);
        }

        $user = authenticate_user($email, $password);
        if (!$user) {
            json_error('Invalid credentials.');
        }

        $_SESSION['user'] = $user;
        json_success('User logged in.', ['user' => $user]);
        break;

    case 'register':
        $name = sanitize_text($_POST['name'] ?? '');
        $email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $password = $_POST['password'] ?? '';
        $role = in_array($_POST['role'] ?? 'customer', ['customer', 'staff', 'admin'], true) ? $_POST['role'] : 'customer';

        if (!$name || !$email || !$password) {
            json_error('Name, email, and password are required.');
        }

        if (find_user_by_email($email)) {
            json_error('Email already exists.');
        }

        if (!register_user($name, $email, $password, $role)) {
            json_error('Registration failed.');
        }

        json_success('Registration successful.');
        break;

    case 'logout':
        session_unset();
        session_destroy();
        json_success('Logged out successfully.');
        break;

    case 'forgot':
        $email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
        if (!$email) {
            json_error('Valid email is required.');
        }

        $user = find_user_by_email($email);
        if (!$user) {
            json_error('No account found with this email.');
        }

        $token = create_password_reset_token((int)$user['id']);
        $resetUrl = APP_URL . '/authentication/reset.php?token=' . urlencode($token);
        $subject = 'Password Reset Request';
        $body = "<p>Hi " . htmlspecialchars($user['name'], ENT_QUOTES) . ",</p>" .
            "<p>Use this link to reset your password:</p>" .
            "<p><a href=\"{$resetUrl}\">Reset Password</a></p>";

        if (!send_email($email, $user['name'], $subject, $body)) {
            json_error('Unable to send reset email.');
        }

        json_success('Password reset email sent.');
        break;

    default:
        json_error('Unsupported auth action.');
}
