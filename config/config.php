<?php
// config/config.php

/**
 * Load environment variables from .env file if available.
 */
function parseDotEnv(string $filePath): array
{
    if (!file_exists($filePath)) {
        return [];
    }

    $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $values = [];

    foreach ($lines as $line) {
        if (str_starts_with(trim($line), '#')) {
            continue;
        }

        [$key, $value] = array_map('trim', explode('=', $line, 2) + [1 => '']);
        if ($key !== '') {
            $values[$key] = trim($value, " \t\n\r\0\x0B\"");
        }
    }

    return $values;
}

$env = parseDotEnv(__DIR__ . '/../.env');

function env(string $name, $default = null)
{
    global $env;
    if (isset($_ENV[$name])) {
        return $_ENV[$name];
    }
    if (isset($env[$name])) {
        return $env[$name];
    }
    return $default;
}

// Database configuration
define('DB_HOST', env('DB_HOST', '127.0.0.1'));
define('DB_NAME', env('DB_NAME', 'beauty_parlour'));
define('DB_USER', env('DB_USER', 'root'));
define('DB_PASS', env('DB_PASS', ''));
define('DB_CHARSET', env('DB_CHARSET', 'utf8mb4'));

define('APP_ENV', env('APP_ENV', 'development'));
define('APP_URL', env('APP_URL', 'http://localhost'));

// Upload directories
define('UPLOAD_DIR_PRODUCTS', __DIR__ . '/../uploads/products/');
define('UPLOAD_DIR_STAFF', __DIR__ . '/../uploads/staff/');

define('UPLOAD_URL_PRODUCTS', env('UPLOAD_URL_PRODUCTS', '/uploads/products/'));
define('UPLOAD_URL_STAFF', env('UPLOAD_URL_STAFF', '/uploads/staff/'));

// PHPMailer support
define('MAIL_FROM_ADDRESS', env('MAIL_FROM_ADDRESS', 'no-reply@beautyparlour.local'));
define('MAIL_FROM_NAME', env('MAIL_FROM_NAME', 'LUMIÈRE Beauty Salon'));

define('MAIL_HOST', env('MAIL_HOST', 'smtp.mailtrap.io'));
define('MAIL_PORT', env('MAIL_PORT', 587));
define('MAIL_USERNAME', env('MAIL_USERNAME', ''));
define('MAIL_PASSWORD', env('MAIL_PASSWORD', ''));
define('MAIL_ENCRYPTION', env('MAIL_ENCRYPTION', 'tls'));

// Session options
ini_set('session.cookie_httponly', '1');
ini_set('session.use_strict_mode', '1');
ini_set('session.cookie_lifetime', 0);
ini_set('session.use_only_cookies', '1');

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
