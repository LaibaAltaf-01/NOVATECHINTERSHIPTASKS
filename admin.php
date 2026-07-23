<?php
// Authentication
$username = 'admin';
$password = '123';

if (!isset($_SERVER['PHP_AUTH_USER']) || $_SERVER['PHP_AUTH_USER'] !== $username || $_SERVER['PHP_AUTH_PW'] !== $password) {
    header('WWW-Authenticate: Basic realm="Admin"');
    header('HTTP/1.0 401 Unauthorized');
    die('Unauthorized');
}

// Read contacts
$file = __DIR__ . '/contacts.json';
$contacts = file_exists($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
$contacts = array_reverse($contacts);
?>
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Admin - Contact Submissions</title>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #0a0a0a; color: #f0ece3; font-family: system-ui; padding: 2rem; max-width: 900px; margin: 0 auto; }
h1 { color: #c8a96e; margin-bottom: 1rem; }
.count { color: #888; margin-bottom: 2rem; font-size: 0.9rem; }
.empty { color: #888; text-align: center; margin-top: 3rem; }
.contact { background: #111; border: 1px solid #333; border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; }
.contact h3 { color: #fff; margin-bottom: 0.5rem; }
.contact p { color: #ccc; margin: 0.5rem 0; line-height: 1.6; white-space: pre-wrap; }
.email { color: #c8a96e; }
.meta { color: #666; font-size: 0.85rem; margin-top: 1rem; }
.label { color: #888; font-size: 0.75rem; text-transform: uppercase; margin-top: 1rem; margin-bottom: 0.3rem; }
</style>
</head>
<body>

<h1>Contact Submissions</h1>
<div class="count"><?= count($contacts) ?> submission<?= count($contacts) !== 1 ? 's' : '' ?></div>

<?php if (empty($contacts)): ?>
  <p class="empty">No submissions yet</p>
<?php else: ?>
  <?php foreach ($contacts as $c): ?>
    <div class="contact">
      <h3><?= htmlspecialchars($c['name']) ?></h3>
      <p class="email"><?= htmlspecialchars($c['email']) ?></p>
      <div class="label">Subject</div>
      <p><?= htmlspecialchars($c['subject']) ?></p>
      <div class="label">Message</div>
      <p><?= htmlspecialchars($c['message']) ?></p>
      <?php if (!empty($c['budget'])): ?>
        <div class="label">Budget</div>
        <p><?= htmlspecialchars($c['budget']) ?></p>
      <?php endif; ?>
      <div class="meta"><?= htmlspecialchars($c['timestamp']) ?> | <?= htmlspecialchars($c['ip']) ?></div>
    </div>
  <?php endforeach; ?>
<?php endif; ?>

</body>
</html>
