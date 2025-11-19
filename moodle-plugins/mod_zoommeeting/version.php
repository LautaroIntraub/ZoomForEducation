<?php
defined('MOODLE_INTERNAL') || die();

$plugin->component = 'mod_zoommeeting';
$plugin->version = 2024011700;
$plugin->requires = 2020110900; // Moodle 3.10+
$plugin->maturity = MATURITY_STABLE;
$plugin->release = '1.0.0';
$plugin->dependencies = [
    'local_zoomsdk' => 2024011700
];
