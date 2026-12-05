<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$serverName = getenv('SERVER_LABEL') ?: gethostname();
$storageFile = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'todos.json';

$defaultTodos = [
    [
        'id' => 1,
        'title' => 'Siapkan Web Server React + PHP',
        'category' => 'Cloud',
        'is_done' => true
    ],
    [
        'id' => 2,
        'title' => 'Uji tampilan & alur fitur To-Do List',
        'category' => 'Testing',
        'is_done' => false
    ],
    [
        'id' => 3,
        'title' => 'Pasang Load Balancer & cek Served from',
        'category' => 'Kuliah',
        'is_done' => false
    ]
];

if (!file_exists($storageFile)) {
    file_put_contents($storageFile, json_encode($defaultTodos, JSON_PRETTY_PRINT));
}

$todos = json_decode(file_get_contents($storageFile), true);
if (!is_array($todos)) {
    $todos = $defaultTodos;
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true) ?? [];

switch ($method) {
    case 'GET':
        echo json_encode([
            'mode' => 'no-database (local container store)',
            'served_from' => $serverName,
            'data' => $todos
        ]);
        break;

    case 'POST':
        $title = trim($input['title'] ?? '');
        $category = trim($input['category'] ?? 'Umum');
        if ($title === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Judul tugas wajib diisi', 'served_from' => $serverName]);
            exit;
        }
        $nextId = empty($todos) ? 1 : (max(array_column($todos, 'id')) + 1);
        $newTodo = [
            'id' => $nextId,
            'title' => $title,
            'category' => $category ?: 'Umum',
            'is_done' => false
        ];
        array_unshift($todos, $newTodo);
        file_put_contents($storageFile, json_encode($todos, JSON_PRETTY_PRINT));
        http_response_code(201);
        echo json_encode([
            'message' => 'Tugas ditambahkan',
            'data' => $newTodo,
            'served_from' => $serverName
        ]);
        break;

    case 'PATCH':
        $id = (int)($_GET['id'] ?? $input['id'] ?? 0);
        foreach ($todos as &$todo) {
            if ((int)$todo['id'] === $id) {
                $todo['is_done'] = !((bool)$todo['is_done']);
                break;
            }
        }
        unset($todo);
        file_put_contents($storageFile, json_encode($todos, JSON_PRETTY_PRINT));
        echo json_encode(['message' => 'Status diperbarui', 'served_from' => $serverName]);
        break;

    case 'DELETE':
        $id = (int)($_GET['id'] ?? 0);
        $todos = array_values(array_filter($todos, fn($t) => (int)$t['id'] !== $id));
        file_put_contents($storageFile, json_encode($todos, JSON_PRETTY_PRINT));
        echo json_encode(['message' => 'Tugas dihapus', 'served_from' => $serverName]);
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method tidak diizinkan', 'served_from' => $serverName]);
}