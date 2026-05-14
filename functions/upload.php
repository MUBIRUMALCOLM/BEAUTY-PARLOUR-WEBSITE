<?php
// functions/upload.php

function validate_upload_file(array $file, array $allowedExtensions, int $maxSize = 2097152): bool
{
    if (empty($file['name']) || $file['error'] !== UPLOAD_ERR_OK) {
        return false;
    }

    if ($file['size'] > $maxSize) {
        return false;
    }

    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, $allowedExtensions, true)) {
        return false;
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $finfo->file($file['tmp_name']);
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    return in_array($mimeType, $allowedMimes, true);
}

function upload_image(array $file, string $targetDirectory, array $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'], int $maxSize = 2097152): ?string
{
    if (!validate_upload_file($file, $allowedExtensions, $maxSize)) {
        return null;
    }

    if (!is_dir($targetDirectory) && !mkdir($targetDirectory, 0755, true) && !is_dir($targetDirectory)) {
        return null;
    }

    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $filename = sprintf('%s.%s', bin2hex(random_bytes(16)), $extension);
    $destination = rtrim($targetDirectory, '/\\') . DIRECTORY_SEPARATOR . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        return null;
    }

    return $filename;
}
