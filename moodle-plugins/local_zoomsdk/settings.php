<?php
defined('MOODLE_INTERNAL') || die();

if ($hassiteconfig) {
    $settings = new admin_settingpage('local_zoomsdk', get_string('pluginname', 'local_zoomsdk'));
    
    $settings->add(new admin_setting_configtext(
        'local_zoomsdk/sdkkey',
        get_string('sdkkey', 'local_zoomsdk'),
        get_string('sdkkey_desc', 'local_zoomsdk'),
        '',
        PARAM_TEXT
    ));
    
    $settings->add(new admin_setting_configpasswordunmask(
        'local_zoomsdk/sdksecret',
        get_string('sdksecret', 'local_zoomsdk'),
        get_string('sdksecret_desc', 'local_zoomsdk'),
        ''
    ));
    
    $ADMIN->add('localplugins', $settings);
}
