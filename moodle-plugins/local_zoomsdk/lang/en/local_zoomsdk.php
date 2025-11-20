<?php
$string['pluginname'] = 'Zoom for Education Signature';
$string['settings_header'] = '🎥 Zoom SDK Configuration';
$string['settings_header_desc'] = '<div style="background: linear-gradient(135deg, #2D8CFF 0%, #0B5CFF 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
    <h3 style="color: white; margin: 0 0 10px 0; font-size: 24px;">Zoom for Education</h3>
    <p style="margin: 0; opacity: 0.95; font-size: 14px;">Configure your Zoom SDK credentials to enable video conferencing with advanced monitoring features for educational environments.</p>
</div>';

$string['sdkkey'] = 'SDK Key (Client ID)';
$string['sdkkey_desc'] = 'Enter your Zoom SDK Key. You can find this in your <a href="https://marketplace.zoom.us/" target="_blank">Zoom Marketplace</a> under your app credentials.';
$string['sdksecret'] = 'SDK Secret (Client Secret)';
$string['sdksecret_desc'] = 'Enter your Zoom SDK Secret. Keep this secure and never share it publicly.';
$string['sdknotconfigured'] = 'Zoom SDK is not configured. Please configure SDK Key and Secret in site administration.';

$string['instructions_header'] = '📋 How to Get Your Credentials';
$string['instructions_desc'] = '<div style="background: #f8f9fa; padding: 15px; border-left: 4px solid #2D8CFF; border-radius: 4px;">
    <ol style="margin: 0; padding-left: 20px;">
        <li>Go to <a href="https://marketplace.zoom.us/" target="_blank"><strong>Zoom Marketplace</strong></a></li>
        <li>Click <strong>Develop</strong> → <strong>Build App</strong></li>
        <li>Create a <strong>Meeting SDK</strong> app</li>
        <li>Copy your <strong>Client ID</strong> (SDK Key) and <strong>Client Secret</strong> (SDK Secret)</li>
        <li>Paste them into the fields above and click <strong>Save changes</strong></li>
    </ol>
    <p style="margin: 10px 0 0 0; color: #666; font-size: 13px;">
        <strong>Note:</strong> Both credentials will be hidden (●●●●●) for security, but you can click "Unmask" to view them when needed.
    </p>
</div>';
