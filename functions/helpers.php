<?php
// functions/helpers.php

function sanitize_text(string $value): string
{
    return trim(htmlspecialchars(strip_tags($value), ENT_QUOTES, 'UTF-8'));
}

function sanitize_number($value, $default = 0)
{
    if (!is_numeric($value)) {
        return $default;
    }
    return $value + 0;
}

function redirect(string $url): void
{
    header('Location: ' . $url);
    exit();
}

function is_ajax_request(): bool
{
    return isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest';
}

function get_post(string $key, $default = '')
{
    return isset($_POST[$key]) ? sanitize_text((string)$_POST[$key]) : $default;
}

function get_get(string $key, $default = '')
{
    return isset($_GET[$key]) ? sanitize_text((string)$_GET[$key]) : $default;
}

function generate_snake_case_id(string $prefix = 'ID'): string
{
    return sprintf('%s_%s', $prefix, bin2hex(random_bytes(6)));
}
