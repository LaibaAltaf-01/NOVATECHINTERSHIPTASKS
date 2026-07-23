<?php
/**
 * contact.php — Portfolio Contact Form Handler
 * Saves contact submissions to a MySQL database and falls back to JSON backup.
 */

// ─── CORS & Headers ─────────────────────────────────────────
header('Content-Type: text/plain; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Method not allowed';
    exit;
}

// ─── Database Configuration ───────────────────────────────────
define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'portfolio');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

define('BACKUP_FILE', __DIR__ . '/contacts.json');

define('NOTIFY_EMAIL', 'hello@alexmercer.dev');   // ← Change to your email
define('SEND_EMAIL',   false);                     // ← Set true to enable email

// ─── Rate limiting (simple IP-based) ────────────────────────
$rateFile  = sys_get_temp_dir() . '/portfolio_rate_' . md5($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateLimit = 3;       // max submissions
$rateWindow = 3600;   // per hour (seconds)

if (file_exists($rateFile)) {
    $rateData = json_decode(file_get_contents($rateFile), true);
    if (time() - $rateData['window_start'] < $rateWindow) {
        if ($rateData['count'] >= $rateLimit) {
            http_response_code(429);
            echo 'rate_limit';
            exit;
        }
        $rateData['count']++;
    } else {
        $rateData = ['count' => 1, 'window_start' => time()];
    }
} else {
    $rateData = ['count' => 1, 'window_start' => time()];
}
file_put_contents($rateFile, json_encode($rateData), LOCK_EX);

// ─── Sanitize & Validate ─────────────────────────────────────
function clean(string $value, int $maxLen = 500): string {
    return htmlspecialchars(substr(trim($value), 0, $maxLen), ENT_QUOTES, 'UTF-8');
}

$name    = clean($_POST['name']    ?? '');
$email   = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$subject = clean($_POST['subject'] ?? '');
$budget  = clean($_POST['budget']  ?? '', 50);
$message = clean($_POST['message'] ?? '', 2000);

$errors = [];
if (strlen($name) < 2)                           $errors[] = 'Name is too short.';
if (strlen($name) > 100)                         $errors[] = 'Name is too long.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL))  $errors[] = 'Invalid email address.';
if (strlen($subject) < 2)                        $errors[] = 'Subject is too short.';
if (strlen($message) < 10)                       $errors[] = 'Message is too short.';

// Honeypot check (add a hidden field named "website" to the form to catch bots)
if (!empty($_POST['website'])) {
    http_response_code(200);
    echo 'success'; // Silently succeed for bots
    exit;
}

if (!empty($errors)) {
    http_response_code(422);
    echo implode(' ', $errors);
    exit;
}

// ─── Build Contact Record ────────────────────────────────────
$contact = [
    'name'       => $name,
    'email'      => $email,
    'subject'    => $subject,
    'budget'     => $budget,
    'message'    => $message,
    'ip'         => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
    'user_agent' => substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 200),
    'submitted_at' => date('Y-m-d H:i:s'),
];

function saveToJson(array $contact): bool {
    $contacts = [];
    if (file_exists(BACKUP_FILE)) {
        $raw = file_get_contents(BACKUP_FILE);
        $contacts = json_decode($raw, true);
        if (!is_array($contacts)) {
            $contacts = [];
        }
    }
    $contacts[] = $contact;
    return file_put_contents(BACKUP_FILE, json_encode($contacts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX) !== false;
}

function getDatabaseConnection(): PDO {
    $dsn = 'mysql:host=' . DB_HOST . ';charset=' . DB_CHARSET;
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    $pdo->exec('CREATE DATABASE IF NOT EXISTS `' . DB_NAME . '` CHARACTER SET ' . DB_CHARSET . ' COLLATE ' . DB_CHARSET . '_unicode_ci');
    $pdo->exec('USE `' . DB_NAME . '`');
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `contacts` (' .
        '`id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,' .
        '`name` VARCHAR(100) NOT NULL,' .
        '`email` VARCHAR(255) NOT NULL,' .
        '`subject` VARCHAR(150) NOT NULL,' .
        '`budget` VARCHAR(50) DEFAULT NULL,' .
        '`message` TEXT NOT NULL,' .
        '`ip` VARCHAR(45) NOT NULL,' .
        '`user_agent` VARCHAR(200) DEFAULT NULL,' .
        '`submitted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP' .
        ') ENGINE=InnoDB DEFAULT CHARSET=' . DB_CHARSET
    );

    return $pdo;
}

try {
    $db = getDatabaseConnection();
    $stmt = $db->prepare(
        'INSERT INTO `contacts` (`name`, `email`, `subject`, `budget`, `message`, `ip`, `user_agent`, `submitted_at`)
         VALUES (:name, :email, :subject, :budget, :message, :ip, :user_agent, :submitted_at)'
    );

    $stmt->execute([
        ':name'         => $contact['name'],
        ':email'        => $contact['email'],
        ':subject'      => $contact['subject'],
        ':budget'       => $contact['budget'],
        ':message'      => $contact['message'],
        ':ip'           => $contact['ip'],
        ':user_agent'   => $contact['user_agent'],
        ':submitted_at' => $contact['submitted_at'],
    ]);
} catch (PDOException $e) {
    error_log('Contact form DB error: ' . $e->getMessage());
    if (!saveToJson($contact)) {
        http_response_code(500);
        echo 'Storage error. Please email me directly.';
        exit;
    }
}

if (SEND_EMAIL) {
    $mailTo      = NOTIFY_EMAIL;
    $mailSubject = "New Portfolio Contact: {$contact['subject']}";
    $mailBody    = implode("\n", [
        'You received a new portfolio contact submission.',
        '',
        'Name:    ' . $contact['name'],
        'Email:   ' . $contact['email'],
        'Subject: ' . $contact['subject'],
        'Budget:  ' . $contact['budget'],
        'Date:    ' . $contact['submitted_at'],
        '',
        'Message:',
        '--------',
        $contact['message'],
        '',
        '---',
        'Portfolio Contact System'
    ]);
    $mailHeaders = implode("\r\n", [
        'From: Portfolio <noreply@alexmercer.dev>',
        'Reply-To: ' . $contact['name'] . ' <' . $contact['email'] . '>',
        'X-Mailer: PHP/' . PHP_VERSION,
        'Content-Type: text/plain; charset=UTF-8',
    ]);
    mail($mailTo, $mailSubject, $mailBody, $mailHeaders);
}

http_response_code(200);
echo 'success';
