<?php
header('Content-Type: application/json');
http_response_code(200);
echo json_encode([
    'status' => 'healthy',
    'server' => getenv('SERVER_LABEL') ?: gethostname(),
    'timestamp' => date('c')
]);