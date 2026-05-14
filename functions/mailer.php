<?php
// functions/mailer.php

if (!file_exists(__DIR__ . '/../vendor/autoload.php')) {
    function send_email(string $recipientEmail, string $recipientName, string $subject, string $htmlBody, string $plainText = ''): bool
    {
        error_log('PHPMailer not installed. Run composer install.');
        return false;
    }
    return;
}

if (!file_exists(__DIR__ . '/../vendor/autoload.php')) {
    function send_email(string $recipientEmail, string $recipientName, string $subject, string $htmlBody, string $plainText = ''): bool
    {
        error_log('PHPMailer not installed. Run composer install.');
        return false;
    }
    return;
}

require_once __DIR__ . '/../vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

function send_email(string $recipientEmail, string $recipientName, string $subject, string $htmlBody, string $plainText = ''): bool
{
    $mail = new PHPMailer(true);

    try {
        $mail->isSMTP();
        $mail->Host = MAIL_HOST;
        $mail->SMTPAuth = true;
        $mail->Username = MAIL_USERNAME;
        $mail->Password = MAIL_PASSWORD;
        $mail->SMTPSecure = MAIL_ENCRYPTION;
        $mail->Port = MAIL_PORT;

        $mail->setFrom(MAIL_FROM_ADDRESS, MAIL_FROM_NAME);
        $mail->addAddress($recipientEmail, $recipientName);

        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body = $htmlBody;
        $mail->AltBody = $plainText ?: strip_tags($htmlBody);

        return $mail->send();
    } catch (Exception $e) {
        error_log('Mail error: ' . $mail->ErrorInfo);
        return false;
    }
}
