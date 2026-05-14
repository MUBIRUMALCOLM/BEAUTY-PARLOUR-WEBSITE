<?php
// api/search.php

require_once __DIR__ . '/../includes/init.php';

$action = get_post('action', get_get('action', ''));
$query = sanitize_text(get_post('q', get_get('q', '')));
if (!$action || !$query) {
    json_error('Action and query are required.');
}

$pdo = getPDO();

switch ($action) {
    case 'products':
        $stmt = $pdo->prepare('SELECT id, name, description, price, stock, image FROM products WHERE status = ? AND (name LIKE ? OR description LIKE ?) ORDER BY created_at DESC LIMIT 20');
        $stmt->execute(['active', "%{$query}%", "%{$query}%"]);
        json_success('Products search results.', ['results' => $stmt->fetchAll()]);
        break;

    case 'services':
        $stmt = $pdo->prepare('SELECT id, title, description, price FROM services WHERE title LIKE ? OR description LIKE ? ORDER BY created_at DESC LIMIT 20');
        $stmt->execute(["%{$query}%", "%{$query}%"]);
        json_success('Services search results.', ['results' => $stmt->fetchAll()]);
        break;

    case 'orders':
        if (empty($_SESSION['admin'])) {
            json_error('Admin access required for order search.', [], 403);
        }
        $stmt = $pdo->prepare('SELECT o.id, o.order_number, o.status, o.total_amount, u.name AS customer FROM orders o JOIN users u ON o.user_id = u.id WHERE o.order_number LIKE ? OR u.name LIKE ? ORDER BY o.created_at DESC LIMIT 40');
        $stmt->execute(["%{$query}%", "%{$query}%"]);
        json_success('Orders search results.', ['results' => $stmt->fetchAll()]);
        break;

    default:
        json_error('Invalid search action.');
}
