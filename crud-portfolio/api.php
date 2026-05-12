<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// ─── DB CONNECTION ────────────────────────────────────────────────────────────
$host = '127.0.0.1:3306';
$db   = 'portfolio_db';
$user = 'root';
$pass = '';  // XAMPP default has no password

try {
  $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed: ' . $e->getMessage()]);
    exit;
}

// ─── ROUTER ───────────────────────────────────────────────────────────────────
$method = $_SERVER['REQUEST_METHOD'];
$body   = json_decode(file_get_contents('php://input'), true);
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {

    // READ — GET /api.php  or  GET /api.php?id=1
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ?');
            $stmt->execute([$id]);
            $project = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($project) {
                $project['tags'] = json_decode($project['tags']);
                echo json_encode($project);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Project not found']);
            }
        } else {
            $stmt = $pdo->query('SELECT * FROM projects ORDER BY created_at DESC');
            $projects = $stmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($projects as &$p) {
                $p['tags'] = json_decode($p['tags']);
            }
            echo json_encode($projects);
        }
        break;

    // CREATE — POST /api.php
    case 'POST':
        $title       = trim($body['title'] ?? '');
        $description = trim($body['description'] ?? '');
        $category    = trim($body['category'] ?? 'Other');
        $tags        = json_encode($body['tags'] ?? []);
        $url         = trim($body['url'] ?? '');
        $emoji       = trim($body['emoji'] ?? '📁');

        if (!$title || !$description) {
            http_response_code(400);
            echo json_encode(['error' => 'Title and description are required']);
            break;
        }

        $stmt = $pdo->prepare('
            INSERT INTO projects (title, description, category, tags, url, emoji)
            VALUES (?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([$title, $description, $category, $tags, $url, $emoji]);
        $newId = $pdo->lastInsertId();

        $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ?');
        $stmt->execute([$newId]);
        $project = $stmt->fetch(PDO::FETCH_ASSOC);
        $project['tags'] = json_decode($project['tags']);

        http_response_code(201);
        echo json_encode($project);
        break;

    // UPDATE — PUT /api.php?id=1
    case 'PUT':
        if (!$id) { http_response_code(400); echo json_encode(['error' => 'ID required']); break; }

        $title       = trim($body['title'] ?? '');
        $description = trim($body['description'] ?? '');
        $category    = trim($body['category'] ?? 'Other');
        $tags        = json_encode($body['tags'] ?? []);
        $url         = trim($body['url'] ?? '');
        $emoji       = trim($body['emoji'] ?? '📁');

        if (!$title || !$description) {
            http_response_code(400);
            echo json_encode(['error' => 'Title and description are required']);
            break;
        }

        $stmt = $pdo->prepare('
            UPDATE projects
            SET title=?, description=?, category=?, tags=?, url=?, emoji=?
            WHERE id=?
        ');
        $stmt->execute([$title, $description, $category, $tags, $url, $emoji, $id]);

        $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ?');
        $stmt->execute([$id]);
        $project = $stmt->fetch(PDO::FETCH_ASSOC);
        $project['tags'] = json_decode($project['tags']);

        echo json_encode($project);
        break;

    // DELETE — DELETE /api.php?id=1
    case 'DELETE':
        if (!$id) { http_response_code(400); echo json_encode(['error' => 'ID required']); break; }

        $stmt = $pdo->prepare('DELETE FROM projects WHERE id = ?');
        $stmt->execute([$id]);

        echo json_encode(['success' => true, 'deleted_id' => $id]);
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}
?>