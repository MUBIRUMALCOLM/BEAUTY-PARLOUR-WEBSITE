<?php
// admin/bookings/index.php
require_once __DIR__ . '/../../includes/init.php';
require_admin();

$pdo = getPDO();
$stmt = $pdo->query('SELECT a.*, s.title AS service_title, st.name AS staff_name, u.name AS customer_name FROM appointments a JOIN services s ON a.service_id = s.id LEFT JOIN staff st ON a.staff_id = st.id JOIN users u ON a.user_id = u.id ORDER BY a.appointment_date DESC, a.appointment_time DESC');
$bookings = $stmt->fetchAll();

header('Content-Type: application/json; charset=utf-8');
echo json_encode(['status' => 'success', 'bookings' => $bookings]);
