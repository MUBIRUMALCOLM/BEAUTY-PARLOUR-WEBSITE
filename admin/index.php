<?php
// admin/index.php
require_once __DIR__ . '/../includes/init.php';
require_admin();

$pdo = getPDO();

// Get orders with items
$stmt = $pdo->query('SELECT o.*, u.name AS customer_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC');
$orders = $stmt->fetchAll();

// Add items to each order
foreach ($orders as &$order) {
    $itemsStmt = $pdo->prepare('SELECT oi.*, p.name AS product_name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?');
    $itemsStmt->execute([$order['id']]);
    $order['items'] = $itemsStmt->fetchAll();
}

header('Content-Type: application/json; charset=utf-8');
echo json_encode(['status' => 'success', 'orders' => $orders]);
