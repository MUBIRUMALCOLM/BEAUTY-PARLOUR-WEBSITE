<?php
// api/cart.php

require_once __DIR__ . '/../includes/init.php';

if (empty($_SESSION['user'])) {
    json_error('Authentication required.', [], 401);
}

$action = get_post('action', get_get('action', ''));
if (!$action) {
    json_error('Missing action parameter.');
}

$userId = (int)$_SESSION['user']['id'];
$pdo = getPDO();

switch ($action) {
    case 'fetch':
        $stmt = $pdo->prepare('SELECT c.id, c.quantity, p.name, p.price, p.image, p.stock FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?');
        $stmt->execute([$userId]);
        json_success('Cart fetched.', ['items' => $stmt->fetchAll()]);
        break;

    case 'add':
        $productId = sanitize_number($_POST['product_id'] ?? 0);
        $quantity = max(1, sanitize_number($_POST['quantity'] ?? 1));

        if (!$productId) {
            json_error('Product ID is required.');
        }

        $stmt = $pdo->prepare('SELECT stock FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$productId]);
        $product = $stmt->fetch();

        if (!$product) {
            json_error('Product not found.');
        }

        if ($quantity > $product['stock']) {
            json_error('Requested quantity exceeds stock.');
        }

        $checkStmt = $pdo->prepare('SELECT quantity FROM cart WHERE user_id = ? AND product_id = ? LIMIT 1');
        $checkStmt->execute([$userId, $productId]);
        $existing = $checkStmt->fetch();

        if ($existing) {
            $newQuantity = min($product['stock'], $existing['quantity'] + $quantity);
            $updateStmt = $pdo->prepare('UPDATE cart SET quantity = ?, updated_at = NOW() WHERE user_id = ? AND product_id = ?');
            $updateStmt->execute([$newQuantity, $userId, $productId]);
        } else {
            $insertStmt = $pdo->prepare('INSERT INTO cart (user_id, product_id, quantity, created_at) VALUES (?, ?, ?, NOW())');
            $insertStmt->execute([$userId, $productId, $quantity]);
        }

        json_success('Product added to cart.');
        break;

    case 'update':
        $cartId = sanitize_number($_POST['cart_id'] ?? 0);
        $quantity = max(1, sanitize_number($_POST['quantity'] ?? 1));

        if (!$cartId) {
            json_error('Cart item ID is required.');
        }

        $stmt = $pdo->prepare('SELECT c.product_id, p.stock FROM cart c JOIN products p ON c.product_id = p.id WHERE c.id = ? AND c.user_id = ? LIMIT 1');
        $stmt->execute([$cartId, $userId]);
        $item = $stmt->fetch();

        if (!$item) {
            json_error('Cart item not found.');
        }

        if ($quantity > $item['stock']) {
            json_error('Requested quantity exceeds stock.');
        }

        $stmt = $pdo->prepare('UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?');
        $stmt->execute([$quantity, $cartId, $userId]);
        json_success('Cart updated.');
        break;

    case 'remove':
        $cartId = sanitize_number($_POST['cart_id'] ?? 0);
        if (!$cartId) {
            json_error('Cart item ID is required.');
        }

        $stmt = $pdo->prepare('DELETE FROM cart WHERE id = ? AND user_id = ?');
        $stmt->execute([$cartId, $userId]);
        json_success('Cart item removed.');
        break;

    case 'clear':
        $stmt = $pdo->prepare('DELETE FROM cart WHERE user_id = ?');
        $stmt->execute([$userId]);
        json_success('Cart cleared.');
        break;

    default:
        json_error('Invalid cart action.');
}
