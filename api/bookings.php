<?php
// api/bookings.php

require_once __DIR__ . '/../includes/init.php';

$action = get_post('action', get_get('action', ''));
if (!$action) {
    json_error('Missing action parameter.');
}

$pdo = getPDO();

switch ($action) {
    case 'create':
        if (empty($_SESSION['user'])) {
            json_error('Authentication required.', [], 401);
        }

        $userId = (int)$_SESSION['user']['id'];
        $serviceId = sanitize_number($_POST['service_id'] ?? 0);
        $staffId = sanitize_number($_POST['staff_id'] ?? 0);
        $date = sanitize_text($_POST['date'] ?? '');
        $time = sanitize_text($_POST['time'] ?? '');
        $notes = sanitize_text($_POST['notes'] ?? '');

        if (!$serviceId || !$date || !$time) {
            json_error('Service, date and time are required.');
        }

        $stmt = $pdo->prepare('SELECT COUNT(*) FROM appointments WHERE staff_id = ? AND appointment_date = ? AND appointment_time = ? AND status IN ("pending","approved")');
        $stmt->execute([$staffId, $date, $time]);
        if ($stmt->fetchColumn() > 0) {
            json_error('Time slot not available. Please choose another time.');
        }

        $stmt = $pdo->prepare('INSERT INTO appointments (user_id, service_id, staff_id, appointment_date, appointment_time, status, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())');
        $stmt->execute([$userId, $serviceId, $staffId ?: null, $date, $time, 'pending', $notes]);

        json_success('Appointment request created.', ['appointment_id' => (int)$pdo->lastInsertId()]);
        break;

    case 'list':
        if (empty($_SESSION['user'])) {
            json_error('Authentication required.', [], 401);
        }

        $userId = (int)$_SESSION['user']['id'];
        $stmt = $pdo->prepare('SELECT a.*, s.title AS service_title, st.name AS staff_name FROM appointments a JOIN services s ON a.service_id = s.id LEFT JOIN staff st ON a.staff_id = st.id WHERE a.user_id = ? ORDER BY a.appointment_date DESC, a.appointment_time DESC');
        $stmt->execute([$userId]);
        json_success('Appointments loaded.', ['appointments' => $stmt->fetchAll()]);
        break;

    case 'approve':
        if (empty($_SESSION['admin'])) {
            json_error('Admin access required.', [], 403);
        }

        $appointmentId = sanitize_number($_POST['appointment_id'] ?? 0);
        if (!$appointmentId) {
            json_error('Appointment ID is required.');
        }

        $stmt = $pdo->prepare('UPDATE appointments SET status = ? WHERE id = ?');
        $stmt->execute(['approved', $appointmentId]);
        json_success('Appointment approved.');
        break;

    case 'reject':
        if (empty($_SESSION['admin'])) {
            json_error('Admin access required.', [], 403);
        }

        $appointmentId = sanitize_number($_POST['appointment_id'] ?? 0);
        if (!$appointmentId) {
            json_error('Appointment ID is required.');
        }

        $stmt = $pdo->prepare('UPDATE appointments SET status = ? WHERE id = ?');
        $stmt->execute(['cancelled', $appointmentId]);
        json_success('Appointment rejected.');
        break;

    case 'services':
        $stmt = $pdo->query('SELECT id, title, description, duration_minutes, price FROM services ORDER BY title ASC');
        json_success('Services loaded.', ['services' => $stmt->fetchAll()]);
        break;

    default:
        json_error('Invalid booking action.');
}
