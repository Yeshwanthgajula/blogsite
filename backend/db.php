<?php

$configPath = dirname(__DIR__) . "/.env";

if (!is_file($configPath)) {
    throw new RuntimeException("Database configuration not found");
}

$config = parse_ini_file($configPath, false, INI_SCANNER_RAW);

if ($config === false) {
    throw new RuntimeException("Invalid database configuration");
}

$host = $config["DB_HOST"];
$port = $config["DB_PORT"];
$database = $config["DB_NAME"];
$user = $config["DB_USER"];
$pass = $config["DB_PASSWORD"];

$dsn = "mysql:host=$host;port=$port;dbname=$database;charset=utf8mb4";

$dbh = new PDO($dsn, $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false
]);