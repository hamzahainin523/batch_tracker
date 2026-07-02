<?php
require_once '../db.php';

if (isset($_SESSION['user_id'])) {
    echo json_encode(['authenticated' => true, 'user' => ['id' => $_SESSION['user_id'], 'name' => $_SESSION['user_name']]]);
} else {
    http_response_code(401);
    echo json_encode(['authenticated' => false, 'error' => 'Not authenticated']);
}
?>
