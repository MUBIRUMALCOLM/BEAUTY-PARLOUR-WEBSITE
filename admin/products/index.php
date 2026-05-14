<?php
// admin/products/index.php
require_once __DIR__ . '/../../includes/init.php';
require_admin();

$pdo = getPDO();
$stmt = $pdo->query('SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC');
$products = $stmt->fetchAll();

header('Content-Type: application/json; charset=utf-8');
echo json_encode(['status' => 'success', 'products' => $products]);
