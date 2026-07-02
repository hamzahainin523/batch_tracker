<?php
require_once 'db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not authenticated']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    $name = $data['name'] ?? '';
    $batch_number = $data['batch_number'] ?? '';
    $expiry_date = $data['expiry_date'] ?? '';
    $quantity = $data['quantity'] ?? 0;
    $user_id = $_SESSION['user_id'];

    if (empty($name) || empty($batch_number) || empty($expiry_date) || empty($quantity)) {
        http_response_code(400);
        echo json_encode(['error' => 'All fields are required']);
        exit;
    }

    try {
        $stmt = $pdo->prepare('INSERT INTO items (name, batch_number, expiry_date, quantity, user_id) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([$name, $batch_number, $expiry_date, $quantity, $user_id]);

        http_response_code(201);
        echo json_encode(['success' => true, 'message' => 'Item added successfully', 'id' => $pdo->lastInsertId()]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to add item: ' . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}
?>
