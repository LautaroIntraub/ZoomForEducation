<?php
$string['pluginname'] = 'Zoom for Education Signature';
$string['settings_header'] = '🎥 Configuración de Zoom SDK';
$string['settings_header_desc'] = '<div style="background: linear-gradient(135deg, #2D8CFF 0%, #0B5CFF 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
    <h3 style="color: white; margin: 0 0 10px 0; font-size: 24px;">Zoom para Educación</h3>
    <p style="margin: 0; opacity: 0.95; font-size: 14px;">Configure sus credenciales de Zoom SDK para habilitar videoconferencias con funciones avanzadas de monitoreo para entornos educativos.</p>
</div>';

$string['sdkkey'] = 'SDK Key (Client ID)';
$string['sdkkey_desc'] = 'Ingrese su Zoom SDK Key. Puede encontrarla en el <a href="https://marketplace.zoom.us/" target="_blank">Zoom Marketplace</a> en las credenciales de su aplicación.';
$string['sdksecret'] = 'SDK Secret (Client Secret)';
$string['sdksecret_desc'] = 'Ingrese su Zoom SDK Secret. Manténgalo seguro y nunca lo comparta públicamente.';
$string['sdknotconfigured'] = 'El SDK de Zoom no está configurado. Por favor configure la SDK Key y Secret en la administración del sitio.';

$string['instructions_header'] = '📋 Cómo Obtener sus Credenciales';
$string['instructions_desc'] = '<div style="background: #f8f9fa; padding: 15px; border-left: 4px solid #2D8CFF; border-radius: 4px;">
    <ol style="margin: 0; padding-left: 20px;">
        <li>Vaya a <a href="https://marketplace.zoom.us/" target="_blank"><strong>Zoom Marketplace</strong></a></li>
        <li>Haga clic en <strong>Develop</strong> → <strong>Build App</strong></li>
        <li>Cree una aplicación de tipo <strong>Meeting SDK</strong></li>
        <li>Copie su <strong>Client ID</strong> (SDK Key) y <strong>Client Secret</strong> (SDK Secret)</li>
        <li>Péguelos en los campos de arriba y haga clic en <strong>Guardar cambios</strong></li>
    </ol>
    <p style="margin: 10px 0 0 0; color: #666; font-size: 13px;">
        <strong>Nota:</strong> Ambas credenciales estarán ocultas (●●●●●) por seguridad, pero puede hacer clic en "Mostrar" para verlas cuando sea necesario.
    </p>
</div>';
