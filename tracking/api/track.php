<?php
define('GBGM', 1);
$c = require __DIR__ . '/config.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'POST only']);
    exit;
}

$ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$ip = explode(',', $ip)[0];
$ip = trim($ip);

$validEvents = [
    'download', 'install', 'boot', 'register',
    'deposit_view', 'deposit_done', 'panel_unlock', 'game_play',
];

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (str_contains($contentType, 'application/json')) {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true) ?: [];
} else {
    $data = $_POST;
    if (isset($data['m']) && is_string($data['m'])) {
        $data['m'] = json_decode($data['m'], true);
    }
}

$event = trim($data['e'] ?? '');
$deviceId = substr(trim($data['d'] ?? ''), 0, 64);
$meta = $data['m'] ?? null;

if (!in_array($event, $validEvents, true)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'invalid event']);
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4",
        $c['db_user'],
        $c['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $stmt = $pdo->prepare(
        'SELECT COUNT(*) FROM hack_events WHERE ip = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)'
    );
    $stmt->execute([$ip]);
    if ((int) $stmt->fetchColumn() >= 100) {
        echo json_encode(['ok' => true]);
        exit;
    }

    $metaJson = $meta !== null ? json_encode($meta) : null;

    $stmt = $pdo->prepare(
        'INSERT INTO hack_events (event, device_id, ip, meta) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$event, $deviceId, $ip, $metaJson]);

    echo json_encode(['ok' => true]);
} catch (PDOException $ex) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'db']);
}
