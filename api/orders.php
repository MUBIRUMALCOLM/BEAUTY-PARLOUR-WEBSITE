<?php
// api/orders.php

require_once __DIR__ . '/../includes/init.php';

if (empty($_SESSION['user'])) {
    json_error('Authentication required.', [], 401);
}

$action = get_post('action', get_get('action', ''));
if (!$action) {
    json_error('Missing action parameter.');
}

$pdo = getPDO();
$userId = (int)$_SESSION['user']['id'];

switch ($action) {
    case 'checkout':
        $shippingAddress = sanitize_text($_POST['shipping_address'] ?? '');
        $paymentMethod = in_array($_POST['payment_method'] ?? 'cash', ['cash', 'stripe', 'paypal', 'flutterwave', 'pesapal', 'mobile_money'], true) ? $_POST['payment_method'] : 'cash';
        $cartItems = $pdo->prepare('SELECT c.product_id, c.quantity, p.price, p.stock FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?');
        $cartItems->execute([$userId]);
        $items = $cartItems->fetchAll();

        if (empty($items)) {
            json_error('Your cart is empty.');
        }

        $total = 0;
        foreach ($items as $item) {
            if ($item['quantity'] > $item['stock']) {
                json_error('One or more items exceed available stock.');
            }
            $total += $item['price'] * $item['quantity'];
        }

        $pdo->beginTransaction();
        try {
            $orderNumber = 'ORD-' . strtoupper(bin2hex(random_bytes(4)));
            $stmt = $pdo->prepare('INSERT INTO orders (user_id, order_number, status, total_amount, payment_status, shipping_address, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())');
            $stmt->execute([$userId, $orderNumber, 'pending', $total, 'pending', $shippingAddress]);
            $orderId = (int)$pdo->lastInsertId();

            $insertItem = $pdo->prepare('INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
            foreach ($items as $item) {
                $insertItem->execute([$orderId, $item['product_id'], $item['quantity'], $item['price'], $item['price'] * $item['quantity']]);
                $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ?')->execute([$item['quantity'], $item['product_id']]);
            }

            $paymentStmt = $pdo->prepare('INSERT INTO payments (order_id, gateway, amount, status, created_at) VALUES (?, ?, ?, ?, NOW())');
            $paymentStmt->execute([$orderId, $paymentMethod, $total, 'pending']);

            $pdo->prepare('DELETE FROM cart WHERE user_id = ?')->execute([$userId]);
            $pdo->commit();
        } catch (Exception $e) {
            $pdo->rollBack();
            json_error('Checkout failed: ' . $e->getMessage());
        }

        json_success('Order created successfully.', ['order_number' => $orderNumber, 'total' => $total]);
        break;

    case 'history':
        $stmt = $pdo->prepare('SELECT o.*, COALESCE(SUM(oi.total_price), 0) AS item_total FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC');
        $stmt->execute([$userId]);
        json_success('Order history loaded.', ['orders' => $stmt->fetchAll()]);
        break;

    case 'detail':
        $orderId = sanitize_number($_GET['order_id'] ?? 0);
        if (!$orderId) {
            json_error('Order ID is required.');
        }

        $stmt = $pdo->prepare('SELECT o.*, u.name AS user_name, u.email AS user_email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ? AND o.user_id = ?');
        $stmt->execute([$orderId, $userId]);
        $order = $stmt->fetch();
        if (!$order) {
            json_error('Order not found.');
        }

        $itemsStmt = $pdo->prepare('SELECT oi.*, p.name AS product_name, p.image AS product_image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?');
        $itemsStmt->execute([$orderId]);
        $order['items'] = $itemsStmt->fetchAll();

        json_success('Order detail loaded.', ['order' => $order]);
        break;

    default:
        json_error('Invalid order action.');
}
