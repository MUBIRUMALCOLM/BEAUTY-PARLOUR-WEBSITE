<?php
// api/gallery.php

require_once __DIR__ . '/../includes/init.php';

if (empty($_SESSION['admin'])) {
    json_error('Admin access required.', [], 403);
}

$action = get_post('action', get_get('action', ''));
if (!$action) {
    json_error('Missing action parameter.');
}

switch ($action) {
    case 'upload':
        if (empty($_FILES['image']['name'])) {
            json_error('Gallery image is required.');
        }

        $fileName = upload_image($_FILES['image'], __DIR__ . '/../uploads/gallery/');
        if (!$fileName) {
            json_error('Gallery image upload failed.');
        }

        json_success('Gallery image uploaded.', ['file' => $fileName]);
        break;

    case 'list':
        $files = array_values(array_filter(scandir(__DIR__ . '/../uploads/gallery/'), function ($file) {
            return !in_array($file, ['.', '..'], true) && preg_match('/\.(jpe?g|png|webp|gif)$/i', $file);
        }));

        json_success('Gallery images loaded.', ['images' => $files]);
        break;

    default:
        json_error('Invalid gallery action.');
}
