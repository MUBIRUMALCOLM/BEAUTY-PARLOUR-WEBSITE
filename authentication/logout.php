<?php
// authentication/logout.php

require_once __DIR__ . '/../includes/init.php';

session_unset();
session_destroy();

json_success('Logout successful.', ['redirect' => '/index.html']);
