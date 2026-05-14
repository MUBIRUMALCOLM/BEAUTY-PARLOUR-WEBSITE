<?php
// includes/response.php

function json_response(string $status, string $message, array $data = [], int $httpCode = 200): void
{
    http_response_code($httpCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array_merge(['status' => $status, 'message' => $message], $data));
    exit();
}

function json_success(string $message, array $data = []): void
{
    json_response('success', $message, $data, 200);
}

function json_error(string $message, array $data = [], int $httpCode = 400): void
{
    json_response('error', $message, $data, $httpCode);
}
