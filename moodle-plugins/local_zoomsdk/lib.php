<?php
defined('MOODLE_INTERNAL') || die();

/**
 * Genera la firma JWT para autenticar con el Zoom SDK
 *
 * @param string $meetingNumber Número de la reunión de Zoom
 * @param int $role Rol del usuario (0 = participante, 1 = host)
 * @return array Array con 'signature' y 'sdkKey'
 */
function local_zoomsdk_generate_signature($meetingNumber, $role = 0) {
    $sdkKey = get_config('local_zoomsdk', 'sdkkey');
    $sdkSecret = get_config('local_zoomsdk', 'sdksecret');

    if (empty($sdkKey) || empty($sdkSecret)) {
        throw new moodle_exception('sdknotconfigured', 'local_zoomsdk');
    }

    $iat = time();
    $exp = $iat + 60 * 60 * 2; // 2 horas de validez
    $tokenExp = $iat + 60 * 60 * 2;

    $payload = [
        'appKey' => $sdkKey,  // Cambiado de 'sdkKey' a 'appKey'
        'mn' => $meetingNumber,
        'role' => $role,
        'iat' => $iat,
        'exp' => $exp,
        'tokenExp' => $tokenExp
    ];

    // Usar biblioteca JWT si está disponible, sino implementación manual
    if (function_exists('jwt_encode')) {
        $signature = jwt_encode($payload, $sdkSecret, 'HS256');
    } else {
        $signature = local_zoomsdk_jwt_encode($payload, $sdkSecret);
    }

    return [
        'signature' => $signature,
        'sdkKey' => $sdkKey
    ];
}

/**
 * Implementación simple de JWT encode (HS256)
 */
function local_zoomsdk_jwt_encode($payload, $secret) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($payload)));
    
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}
