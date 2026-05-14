<?php
// api/products.php

require_once __DIR__ . '/../includes/init.php';

$action = get_post('action', get_get('action', ''));
if (!$action) {
    json_error('Missing action parameter.');
}

$pdo = getPDO();

switch ($action) {
    case 'list':
        $category = get_get('category', '');
        $sql = 'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.status = ?';
        $params = ['active'];
        if ($category) {
            $sql .= ' AND c.slug = ?';
            $params[] = $category;
        }
        $stmt = $pdo->prepare($sql . ' ORDER BY p.created_at DESC');
        $stmt->execute($params);
        $products = $stmt->fetchAll();
        json_success('Products loaded.', ['products' => $products]);
        break;

    case 'categories':
        $stmt = $pdo->query('SELECT id, name, slug FROM categories ORDER BY name ASC');
        json_success('Categories loaded.', ['categories' => $stmt->fetchAll()]);
        break;

    case 'add':
        if (empty($_SESSION['admin'])) {
            json_error('Admin access required.', [], 403);
        }

        $name = sanitize_text($_POST['name'] ?? '');
        $description = sanitize_text($_POST['description'] ?? '');
        $price = sanitize_number($_POST['price'] ?? 0);
        $stock = sanitize_number($_POST['stock'] ?? 0);
        $categoryId = sanitize_number($_POST['category_id'] ?? 0);
        $status = in_array($_POST['status'] ?? 'active', ['active', 'archived', 'draft'], true) ? $_POST['status'] : 'active';

        if (!$name || !$categoryId) {
            json_error('Product name and category are required.');
        }

        $imageName = null;
        if (!empty($_FILES['image']['name'])) {
            $imageName = upload_image($_FILES['image'], UPLOAD_DIR_PRODUCTS);
            if (!$imageName) {
                json_error('Product image upload failed.');
            }
        }

        $stmt = $pdo->prepare('INSERT INTO products (name, description, price, stock, category_id, image, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())');
        $stmt->execute([$name, $description, $price, $stock, $categoryId, $imageName, $status]);

        json_success('Product added successfully.');
        break;

    case 'update':
        if (empty($_SESSION['admin'])) {
            json_error('Admin access required.', [], 403);
        }

        $productId = sanitize_number($_POST['id'] ?? 0);
        if (!$productId) {
            json_error('Product ID is required.');
        }

        $name = sanitize_text($_POST['name'] ?? '');
        $description = sanitize_text($_POST['description'] ?? '');
        $price = sanitize_number($_POST['price'] ?? 0);
        $stock = sanitize_number($_POST['stock'] ?? 0);
        $categoryId = sanitize_number($_POST['category_id'] ?? 0);
        $status = in_array($_POST['status'] ?? 'active', ['active', 'archived', 'draft'], true) ? $_POST['status'] : 'active';

        $imageName = null;
        if (!empty($_FILES['image']['name'])) {
            $imageName = upload_image($_FILES['image'], UPLOAD_DIR_PRODUCTS);
            if (!$imageName) {
                json_error('Product image upload failed.');
            }
        }

        $fields = 'name = ?, description = ?, price = ?, stock = ?, category_id = ?, status = ?';
        $params = [$name, $description, $price, $stock, $categoryId, $status, $productId];

        if ($imageName) {
            $fields = 'name = ?, description = ?, price = ?, stock = ?, category_id = ?, image = ?, status = ?';
            $params = [$name, $description, $price, $stock, $categoryId, $imageName, $status, $productId];
        }

        $stmt = $pdo->prepare('UPDATE products SET ' . $fields . ' WHERE id = ?');
        $stmt->execute($params);
        json_success('Product updated successfully.');
        break;

    case 'delete':
        if (empty($_SESSION['admin'])) {
            json_error('Admin access required.', [], 403);
        }

        $productId = sanitize_number($_POST['id'] ?? 0);
        if (!$productId) {
            json_error('Product ID is required.');
        }

        $stmt = $pdo->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$productId]);
        json_success('Product deleted successfully.');
        break;

    default:
        json_error('Invalid product action.');
}
