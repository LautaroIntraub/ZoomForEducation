<?php
defined('MOODLE_INTERNAL') || die();

if ($hassiteconfig) {
    $settings = new admin_settingpage('modsettingzoommeeting', get_string('pluginname', 'mod_zoommeeting'));
    
    // Header with styling
    $settings->add(new admin_setting_heading(
        'mod_zoommeeting/header',
        get_string('settings_header', 'mod_zoommeeting'),
        get_string('settings_header_desc', 'mod_zoommeeting')
    ));
    
    // Default settings for new activities
    $settings->add(new admin_setting_configcheckbox(
        'mod_zoommeeting/default_strikes_enabled',
        get_string('strikes_enabled', 'mod_zoommeeting'),
        get_string('strikes_enabled_help', 'mod_zoommeeting'),
        1
    ));
    
    $settings->add(new admin_setting_configtext(
        'mod_zoommeeting/default_max_strikes',
        get_string('max_strikes', 'mod_zoommeeting'),
        get_string('max_strikes_help', 'mod_zoommeeting'),
        3,
        PARAM_INT
    ));
    
    $settings->add(new admin_setting_configtext(
        'mod_zoommeeting/default_noise_threshold',
        get_string('noise_threshold', 'mod_zoommeeting'),
        get_string('noise_threshold_help', 'mod_zoommeeting'),
        60,
        PARAM_INT
    ));
    
    $settings->add(new admin_setting_configcheckbox(
        'mod_zoommeeting/default_kick_no_camera',
        get_string('kick_no_camera', 'mod_zoommeeting'),
        get_string('kick_no_camera_help', 'mod_zoommeeting'),
        0
    ));
    
    $settings->add(new admin_setting_configcheckbox(
        'mod_zoommeeting/default_kick_no_mic',
        get_string('kick_no_mic', 'mod_zoommeeting'),
        get_string('kick_no_mic_help', 'mod_zoommeeting'),
        0
    ));
    
    $ADMIN->add('modsettings', $settings);
}
