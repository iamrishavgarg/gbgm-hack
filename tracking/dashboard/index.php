<?php
define('GBGM', 1);

$PASS = 'd050c7b5603a037146e994fc3d0173b98670b9b1767d2980182ac7d206d414f5';

$cookieName = 'gbgm_dash';
$authed = false;
$authError = '';

if (isset($_POST['password'])) {
    if (hash('sha256', $_POST['password']) === $PASS) {
        $authed = true;
        setcookie($cookieName, $PASS, time() + 86400 * 7, '/');
    } else {
        $authError = 'Wrong password.';
    }
} elseif (isset($_COOKIE[$cookieName]) && $_COOKIE[$cookieName] === $PASS) {
    $authed = true;
}

if (isset($_GET['logout'])) {
    setcookie($cookieName, '', time() - 3600, '/');
    header('Location: ' . strtok($_SERVER['REQUEST_URI'], '?'));
    exit;
}

if (!$authed): ?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GBGM Tracking — Login</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#04080d;color:#f4f8fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh}
.login{background:#0b1120;border:1px solid #1a2744;border-radius:12px;padding:40px;width:360px;text-align:center}
.login h1{color:#31e6a1;font-size:1.5rem;margin-bottom:8px}
.login p{color:#8a9bb5;font-size:.85rem;margin-bottom:24px}
.login input{width:100%;padding:12px 16px;background:#04080d;border:1px solid #1a2744;border-radius:8px;color:#f4f8fb;font-size:1rem;margin-bottom:16px;outline:none}
.login input:focus{border-color:#31e6a1}
.login button{width:100%;padding:12px;background:#31e6a1;color:#04080d;border:none;border-radius:8px;font-size:1rem;font-weight:700;cursor:pointer}
.login button:hover{background:#28c98a}
.err{color:#ff6b6b;font-size:.85rem;margin-bottom:12px}
</style>
</head>
<body>
<form class="login" method="post">
<h1>GBGM Tracking</h1>
<p>Enter dashboard password</p>
<?php if ($authError): ?><div class="err"><?= htmlspecialchars($authError) ?></div><?php endif; ?>
<input type="password" name="password" placeholder="Password" autofocus required>
<button type="submit">Enter</button>
</form>
</body>
</html>
<?php exit; endif;

$c = require __DIR__ . '/../api/config.php';

try {
    $pdo = new PDO(
        "mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4",
        $c['db_user'],
        $c['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
    );
} catch (PDOException $ex) {
    die('DB connection failed.');
}

$range = $_GET['range'] ?? '30d';
$filterEvent = $_GET['event'] ?? '';
$deviceDetail = $_GET['device'] ?? '';

$rangeMap = [
    'today' => 'DATE(created_at) = CURDATE()',
    '7d'    => 'created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)',
    '30d'   => 'created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
    'all'   => '1=1',
];
$rangeWhere = $rangeMap[$range] ?? $rangeMap['30d'];

$eventWhere = '';
$eventParam = [];
if ($filterEvent) {
    $eventWhere = ' AND event = ?';
    $eventParam = [$filterEvent];
}

// Stats
$funnelEvents = ['download', 'install', 'register', 'deposit_view', 'deposit_done'];
$stats = [];
foreach ($funnelEvents as $ev) {
    $st = $pdo->prepare("SELECT COUNT(*) FROM hack_events WHERE event = ? AND {$rangeWhere}");
    $st->execute([$ev]);
    $stats[$ev] = (int) $st->fetchColumn();
}

// Daily chart data (last 30 days always for chart)
$dailyStmt = $pdo->prepare(
    "SELECT DATE(created_at) AS day, COUNT(*) AS cnt
     FROM hack_events
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY DATE(created_at)
     ORDER BY day ASC"
);
$dailyStmt->execute();
$dailyRows = $dailyStmt->fetchAll();
$dailyMax = 1;
foreach ($dailyRows as $r) {
    if ($r['cnt'] > $dailyMax) $dailyMax = (int) $r['cnt'];
}

// Recent events
$recentSql = "SELECT id, event, device_id, ip, meta, created_at FROM hack_events WHERE {$rangeWhere}{$eventWhere} ORDER BY created_at DESC LIMIT 100";
$recentStmt = $pdo->prepare($recentSql);
$recentStmt->execute($eventParam);
$recentRows = $recentStmt->fetchAll();

// Device detail
$deviceRows = [];
if ($deviceDetail) {
    $ds = $pdo->prepare("SELECT id, event, ip, meta, created_at FROM hack_events WHERE device_id = ? ORDER BY created_at ASC");
    $ds->execute([$deviceDetail]);
    $deviceRows = $ds->fetchAll();
}

$eventColors = [
    'download'     => '#31e6a1',
    'install'      => '#28c98a',
    'boot'         => '#5b8def',
    'register'     => '#ffc857',
    'deposit_view' => '#f0a500',
    'deposit_done' => '#ff6b6b',
    'panel_unlock' => '#c084fc',
    'game_play'    => '#67e8f9',
];

function pct(int $part, int $total): string {
    if ($total === 0) return '0%';
    return round($part / $total * 100, 1) . '%';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GBGM Tracking Dashboard</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#04080d;color:#f4f8fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.5;padding:20px}
a{color:#31e6a1;text-decoration:none}
a:hover{text-decoration:underline}

.header{display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;flex-wrap:wrap;gap:12px}
.header h1{font-size:1.4rem;color:#31e6a1}
.header .actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}

.filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:24px}
.filters a,.filters span{padding:6px 14px;border-radius:6px;font-size:.85rem;border:1px solid #1a2744;color:#8a9bb5;transition:all .2s}
.filters a:hover{border-color:#31e6a1;color:#31e6a1;text-decoration:none}
.filters .active{background:#31e6a1;color:#04080d;border-color:#31e6a1;font-weight:600}
.filters select{padding:6px 12px;border-radius:6px;font-size:.85rem;background:#0b1120;color:#f4f8fb;border:1px solid #1a2744;outline:none;cursor:pointer}

.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:32px}
.card{background:#0b1120;border:1px solid #1a2744;border-radius:10px;padding:20px;text-align:center}
.card .value{font-size:2rem;font-weight:700;color:#31e6a1;margin-bottom:4px}
.card .value.gold{color:#ffc857}
.card .label{font-size:.8rem;color:#8a9bb5;text-transform:uppercase;letter-spacing:.5px}
.card .sub{font-size:.75rem;color:#5b8def;margin-top:4px}

.section{margin-bottom:32px}
.section h2{font-size:1.1rem;margin-bottom:16px;color:#f4f8fb;border-bottom:1px solid #1a2744;padding-bottom:8px}

.chart-wrap{background:#0b1120;border:1px solid #1a2744;border-radius:10px;padding:20px;overflow-x:auto}
.bar-chart{display:flex;align-items:flex-end;gap:4px;height:200px;min-width:600px}
.bar-chart .bar-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.bar-chart .bar{background:#31e6a1;border-radius:3px 3px 0 0;min-width:12px;width:100%;max-width:24px;transition:height .3s}
.bar-chart .bar:hover{background:#ffc857}
.bar-chart .bar-label{font-size:.6rem;color:#5a6a82;margin-top:4px;writing-mode:vertical-rl;text-orientation:mixed;max-height:60px;overflow:hidden}
.bar-chart .bar-val{font-size:.6rem;color:#8a9bb5;margin-bottom:2px}

.funnel{background:#0b1120;border:1px solid #1a2744;border-radius:10px;padding:20px}
.funnel-row{display:flex;align-items:center;margin-bottom:12px;gap:12px}
.funnel-row:last-child{margin-bottom:0}
.funnel-label{width:120px;font-size:.85rem;color:#8a9bb5;text-align:right;flex-shrink:0}
.funnel-bar-wrap{flex:1;background:#1a2744;border-radius:6px;height:28px;position:relative;overflow:hidden}
.funnel-bar{height:100%;border-radius:6px;transition:width .5s;display:flex;align-items:center;padding:0 10px}
.funnel-bar span{font-size:.75rem;font-weight:600;color:#04080d;white-space:nowrap}
.funnel-pct{width:60px;font-size:.8rem;color:#8a9bb5;text-align:left;flex-shrink:0}

table{width:100%;border-collapse:collapse;font-size:.85rem}
table th{text-align:left;padding:10px 12px;color:#8a9bb5;border-bottom:1px solid #1a2744;font-weight:600;font-size:.75rem;text-transform:uppercase;letter-spacing:.5px}
table td{padding:10px 12px;border-bottom:1px solid #0d1829;vertical-align:top}
table tr:hover{background:#0d1829}
.badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:.75rem;font-weight:600;color:#04080d}
.meta-cell{max-width:200px;font-size:.75rem;color:#5a6a82;word-break:break-all}
.dev-link{cursor:pointer;color:#5b8def}
.dev-link:hover{color:#ffc857}

.device-panel{background:#0b1120;border:1px solid #1a2744;border-radius:10px;padding:20px;margin-bottom:24px}
.device-panel h3{color:#ffc857;margin-bottom:12px}
.journey{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.journey .step{padding:6px 14px;border-radius:20px;font-size:.8rem;font-weight:600;color:#04080d}
.journey .step.done{opacity:1}
.journey .step.pending{opacity:.25}

.logout-btn{padding:6px 14px;border-radius:6px;font-size:.85rem;background:transparent;color:#ff6b6b;border:1px solid #ff6b6b;cursor:pointer}
.logout-btn:hover{background:#ff6b6b;color:#04080d}

@media(max-width:768px){
    .cards{grid-template-columns:repeat(2,1fr)}
    .funnel-label{width:80px;font-size:.75rem}
    body{padding:12px}
}
@media(max-width:480px){
    .cards{grid-template-columns:1fr}
}
</style>
</head>
<body>

<div class="header">
    <h1>GBGM Tracking</h1>
    <div class="actions">
        <a href="?logout=1" class="logout-btn">Logout</a>
    </div>
</div>

<!-- Filters -->
<div class="filters">
    <?php
    $ranges = ['today' => 'Today', '7d' => '7 Days', '30d' => '30 Days', 'all' => 'All Time'];
    foreach ($ranges as $k => $v):
        $cls = ($range === $k) ? 'active' : '';
        $qs = http_build_query(array_merge($_GET, ['range' => $k]));
    ?>
    <a href="?<?= $qs ?>" class="<?= $cls ?>"><?= $v ?></a>
    <?php endforeach; ?>

    <select onchange="location.href='?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(location.search)),event:this.value}).toString()">
        <option value="">All Events</option>
        <?php foreach (['download','install','boot','register','deposit_view','deposit_done','panel_unlock','game_play'] as $ev): ?>
        <option value="<?= $ev ?>"<?= $filterEvent === $ev ? ' selected' : '' ?>><?= $ev ?></option>
        <?php endforeach; ?>
    </select>
</div>

<!-- Stats Cards -->
<div class="cards">
    <div class="card">
        <div class="value"><?= number_format($stats['download']) ?></div>
        <div class="label">Downloads</div>
    </div>
    <div class="card">
        <div class="value"><?= number_format($stats['install']) ?></div>
        <div class="label">Installs</div>
        <div class="sub"><?= pct($stats['install'], $stats['download']) ?> of downloads</div>
    </div>
    <div class="card">
        <div class="value"><?= number_format($stats['register']) ?></div>
        <div class="label">Registrations</div>
        <div class="sub"><?= pct($stats['register'], $stats['install']) ?> of installs</div>
    </div>
    <div class="card">
        <div class="value gold"><?= number_format($stats['deposit_done']) ?></div>
        <div class="label">Deposits</div>
        <div class="sub"><?= pct($stats['deposit_done'], $stats['register']) ?> of registers</div>
    </div>
    <div class="card">
        <div class="value" style="font-size:1.2rem;color:#5b8def">
            <?= pct($stats['deposit_done'], $stats['download']) ?>
        </div>
        <div class="label">Overall Conversion</div>
        <div class="sub">download → deposit</div>
    </div>
</div>

<!-- Device Detail -->
<?php if ($deviceDetail && $deviceRows): ?>
<div class="device-panel">
    <h3>Device: <?= htmlspecialchars($deviceDetail) ?></h3>
    <?php
    $seen = array_unique(array_column($deviceRows, 'event'));
    $journey = ['download','install','boot','register','deposit_view','deposit_done','panel_unlock','game_play'];
    ?>
    <div class="journey">
    <?php foreach ($journey as $step):
        $done = in_array($step, $seen);
        $bg = $eventColors[$step] ?? '#5b8def';
    ?>
        <span class="step <?= $done ? 'done' : 'pending' ?>" style="background:<?= $bg ?>"><?= $step ?></span>
    <?php endforeach; ?>
    </div>
    <table>
        <tr><th>Time</th><th>Event</th><th>IP</th><th>Meta</th></tr>
        <?php foreach ($deviceRows as $r): ?>
        <tr>
            <td><?= htmlspecialchars($r['created_at']) ?></td>
            <td><span class="badge" style="background:<?= $eventColors[$r['event']] ?? '#5b8def' ?>"><?= htmlspecialchars($r['event']) ?></span></td>
            <td><?= htmlspecialchars($r['ip']) ?></td>
            <td class="meta-cell"><?= htmlspecialchars($r['meta'] ?? '') ?></td>
        </tr>
        <?php endforeach; ?>
    </table>
    <p style="margin-top:12px"><a href="?range=<?= urlencode($range) ?>&event=<?= urlencode($filterEvent) ?>">← Back</a></p>
</div>
<?php endif; ?>

<!-- Daily Chart -->
<div class="section">
    <h2>Daily Events (Last 30 Days)</h2>
    <div class="chart-wrap">
        <div class="bar-chart">
        <?php foreach ($dailyRows as $r):
            $h = $dailyMax > 0 ? round($r['cnt'] / $dailyMax * 100) : 0;
            $dayLabel = date('M j', strtotime($r['day']));
        ?>
            <div class="bar-col">
                <div class="bar-val"><?= $r['cnt'] ?></div>
                <div class="bar" style="height:<?= max($h, 2) ?>%" title="<?= $dayLabel ?>: <?= $r['cnt'] ?>"></div>
                <div class="bar-label"><?= $dayLabel ?></div>
            </div>
        <?php endforeach; ?>
        <?php if (empty($dailyRows)): ?>
            <div style="color:#5a6a82;padding:40px;text-align:center;width:100%">No data yet</div>
        <?php endif; ?>
        </div>
    </div>
</div>

<!-- Funnel -->
<div class="section">
    <h2>Conversion Funnel</h2>
    <div class="funnel">
    <?php
    $funnelMax = max(1, $stats['download']);
    foreach ($funnelEvents as $ev):
        $w = round($stats[$ev] / $funnelMax * 100);
        $bg = $eventColors[$ev] ?? '#5b8def';
    ?>
        <div class="funnel-row">
            <div class="funnel-label"><?= $ev ?></div>
            <div class="funnel-bar-wrap">
                <div class="funnel-bar" style="width:<?= max($w, 1) ?>%;background:<?= $bg ?>">
                    <span><?= number_format($stats[$ev]) ?></span>
                </div>
            </div>
            <div class="funnel-pct"><?= pct($stats[$ev], $stats['download']) ?></div>
        </div>
    <?php endforeach; ?>
    </div>
</div>

<!-- Recent Events -->
<div class="section">
    <h2>Recent Events</h2>
    <div class="chart-wrap" style="padding:0">
        <table>
            <tr><th>Time</th><th>Event</th><th>Device</th><th>IP</th><th>Meta</th></tr>
            <?php if (empty($recentRows)): ?>
            <tr><td colspan="5" style="text-align:center;color:#5a6a82;padding:24px">No events found</td></tr>
            <?php endif; ?>
            <?php foreach ($recentRows as $r):
                $devShort = $r['device_id'] ? substr($r['device_id'], 0, 12) . '…' : '—';
                $devFull = htmlspecialchars($r['device_id']);
                $bg = $eventColors[$r['event']] ?? '#5b8def';
                $qs = http_build_query(['range' => $range, 'event' => $filterEvent, 'device' => $r['device_id']]);
            ?>
            <tr>
                <td style="white-space:nowrap"><?= htmlspecialchars($r['created_at']) ?></td>
                <td><span class="badge" style="background:<?= $bg ?>"><?= htmlspecialchars($r['event']) ?></span></td>
                <td><?php if ($r['device_id']): ?><a class="dev-link" href="?<?= $qs ?>" title="<?= $devFull ?>"><?= htmlspecialchars($devShort) ?></a><?php else: ?>—<?php endif; ?></td>
                <td><?= htmlspecialchars($r['ip']) ?></td>
                <td class="meta-cell"><?= htmlspecialchars($r['meta'] ?? '') ?></td>
            </tr>
            <?php endforeach; ?>
        </table>
    </div>
</div>

</body>
</html>
