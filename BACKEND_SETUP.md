# Backend Setup Guide

This backend is built for PHP 8+ with MySQL and Apache. It uses PDO, prepared statements, CSRF protection, secure uploads, and PHPMailer.

## Quick Setup

1. Copy `.env.example` to `.env`
2. Update database credentials and mail credentials
3. Run Composer:
   ```bash
   composer install
   ```
4. Import SQL schema using phpMyAdmin or MySQL:
   - `database/schema.sql`
5. Place this project inside your XAMPP `htdocs` or Laragon `www` folder
6. Open in browser:
   - `http://localhost/BEAUTY PALOUR WEBSITE/index.html`
   - `http://localhost/BEAUTY PALOUR WEBSITE/admin/`

## Required Extensions

- PDO
- PDO_MySQL
- OpenSSL
- Fileinfo
- mbstring
- json

## Folder Structure

```
beauty-parlour/
├── admin/
│   ├── index.php
│   ├── products/index.php
│   ├── orders/index.php
│   └── bookings/index.php
├── api/
│   ├── auth.php
│   ├── cart.php
│   ├── orders.php
│   ├── bookings.php
│   ├── customer.php
│   ├── notifications.php
│   └── search.php
├── authentication/
│   ├── login.php
│   ├── register.php
│   ├── logout.php
│   ├── forgot.php
│   └── reset.php
├── config/
│   ├── config.php
│   └── database.php
├── includes/
│   ├── init.php
│   ├── csrf.php
│   └── response.php
├── functions/
│   ├── auth.php
│   ├── helpers.php
│   ├── mailer.php
│   └── upload.php
├── uploads/
│   ├── products/
│   └── staff/
├── database/schema.sql
├── composer.json
├── .htaccess
└── .env.example
```

## Important Notes

- `functions/mailer.php` requires Composer autoload and PHPMailer
- `admin/` routes are protected with `require_admin()` session checks
- Use AJAX calls to `api/*.php` for cart, orders, products, bookings, and notifications
- Uploaded product images are stored in `uploads/products/`

## Example AJAX Endpoints

- `api/auth.php?action=login`
- `api/products.php?action=list`
- `api/cart.php?action=add`
- `api/orders.php?action=checkout`
- `api/bookings.php?action=create`
- `api/customer.php?action=profile_update`

## Security

- CSRF token generation is available in `includes/csrf.php`
- Database uses PDO prepared statements
- File uploads validate MIME type and extension
- Sensitive folders are blocked in `.htaccess`

## Troubleshooting

- If mail fails, confirm SMTP settings in `.env`
- If DB connection fails, confirm `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`
- If upload fails, check write permissions for `uploads/`
- If session login fails, ensure PHP sessions are enabled
