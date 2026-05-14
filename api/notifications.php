<?php
// api/notifications.php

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
    case 'list':
        $stmt = $pdo->prepare('SELECT id, title, message, type, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC');
        $stmt->execute([$userId]);
        json_success('Notifications loaded.', ['notifications' => $stmt->fetchAll()]);
        break;

    case 'mark_read':
        $notificationId = sanitize_number($_POST['notification_id'] ?? 0);
        if (!$notificationId) {
            json_error('Notification ID is required.');
        }

        $stmt = $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?');
        $stmt->execute([$notificationId, $userId]);
        json_success('Notification marked as read.');
        break;

    case 'unread_count':
        $stmt = $pdo->prepare('SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND is_read = 0');
        $stmt->execute([$userId]);
        $count = $stmt->fetchColumn();
        json_success('Unread count fetched.', ['unread' => (int)$count]);
        break;

    default:
        json_error('Invalid notifications action.');
}
