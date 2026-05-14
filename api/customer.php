<?php
// api/customer.php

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
    case 'profile':
        $stmt = $pdo->prepare('SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?');
        $stmt->execute([$userId]);
        json_success('Profile loaded.', ['profile' => $stmt->fetch()]);
        break;

    case 'profile_update':
        $name = sanitize_text($_POST['name'] ?? '');
        $phone = sanitize_text($_POST['phone'] ?? '');
        $address = sanitize_text($_POST['address'] ?? '');

        if (!$name) {
            json_error('Name is required.');
        }

        $stmt = $pdo->prepare('UPDATE users SET name = ?, phone = ?, address = ?, updated_at = NOW() WHERE id = ?');
        $stmt->execute([$name, $phone, $address, $userId]);

        $_SESSION['user']['name'] = $name;
        json_success('Profile updated successfully.');
        break;

    case 'wishlist':
        $stmt = $pdo->prepare('SELECT w.id, p.id AS product_id, p.name, p.price, p.image, p.status FROM wishlist w JOIN products p ON w.product_id = p.id WHERE w.user_id = ?');
        $stmt->execute([$userId]);
        json_success('Wishlist loaded.', ['wishlist' => $stmt->fetchAll()]);
        break;

    case 'wishlist_add':
        $productId = sanitize_number($_POST['product_id'] ?? 0);
        if (!$productId) {
            json_error('Product ID is required.');
        }

        $stmt = $pdo->prepare('INSERT IGNORE INTO wishlist (user_id, product_id, created_at) VALUES (?, ?, NOW())');
        $stmt->execute([$userId, $productId]);
        json_success('Product added to wishlist.');
        break;

    case 'wishlist_remove':
        $wishlistId = sanitize_number($_POST['wishlist_id'] ?? 0);
        if (!$wishlistId) {
            json_error('Wishlist item ID is required.');
        }

        $stmt = $pdo->prepare('DELETE FROM wishlist WHERE id = ? AND user_id = ?');
        $stmt->execute([$wishlistId, $userId]);
        json_success('Wishlist item removed.');
        break;

    default:
        json_error('Invalid customer action.');
}
