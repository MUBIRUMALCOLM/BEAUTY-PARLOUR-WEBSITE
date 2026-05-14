<?php
// api/staff.php

require_once __DIR__ . '/../includes/init.php';

if (empty($_SESSION['admin'])) {
    json_error('Admin access required.', [], 403);
}

$action = get_post('action', get_get('action', ''));
if (!$action) {
    json_error('Missing action parameter.');
}

$pdo = getPDO();

switch ($action) {
    case 'list':
        $stmt = $pdo->query('SELECT * FROM staff ORDER BY created_at DESC');
        json_success('Staff list loaded.', ['staff' => $stmt->fetchAll()]);
        break;

    case 'add':
        $name = sanitize_text($_POST['name'] ?? '');
        $role = sanitize_text($_POST['role'] ?? '');
        $email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $phone = sanitize_text($_POST['phone'] ?? '');
        $specialization = sanitize_text($_POST['specialization'] ?? '');
        $status = in_array($_POST['status'] ?? 'active', ['active', 'inactive'], true) ? $_POST['status'] : 'active';

        if (!$name || !$role) {
            json_error('Staff name and role are required.');
        }

        $photo = null;
        if (!empty($_FILES['photo']['name'])) {
            $photo = upload_image($_FILES['photo'], UPLOAD_DIR_STAFF);
            if (!$photo) {
                json_error('Staff photo upload failed.');
            }
        }

        $stmt = $pdo->prepare('INSERT INTO staff (name, role, email, phone, photo, specialization, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())');
        $stmt->execute([$name, $role, $email, $phone, $photo, $specialization, $status]);
        json_success('Staff member added.');
        break;

    case 'update':
        $staffId = sanitize_number($_POST['id'] ?? 0);
        if (!$staffId) {
            json_error('Staff ID is required.');
        }

        $name = sanitize_text($_POST['name'] ?? '');
        $role = sanitize_text($_POST['role'] ?? '');
        $email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $phone = sanitize_text($_POST['phone'] ?? '');
        $specialization = sanitize_text($_POST['specialization'] ?? '');
        $status = in_array($_POST['status'] ?? 'active', ['active', 'inactive'], true) ? $_POST['status'] : 'active';

        $photo = null;
        if (!empty($_FILES['photo']['name'])) {
            $photo = upload_image($_FILES['photo'], UPLOAD_DIR_STAFF);
            if (!$photo) {
                json_error('Staff photo upload failed.');
            }
        }

        $sql = 'UPDATE staff SET name = ?, role = ?, email = ?, phone = ?, specialization = ?, status = ?';
        $params = [$name, $role, $email, $phone, $specialization, $status];
        if ($photo) {
            $sql .= ', photo = ?';
            $params[] = $photo;
        }
        $sql .= ' WHERE id = ?';
        $params[] = $staffId;

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        json_success('Staff member updated.');
        break;

    case 'delete':
        $staffId = sanitize_number($_POST['id'] ?? 0);
        if (!$staffId) {
            json_error('Staff ID is required.');
        }

        $stmt = $pdo->prepare('DELETE FROM staff WHERE id = ?');
        $stmt->execute([$staffId]);
        json_success('Staff member deleted.');
        break;

    default:
        json_error('Invalid staff action.');
}
