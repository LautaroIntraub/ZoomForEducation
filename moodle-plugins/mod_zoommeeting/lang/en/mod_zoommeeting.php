<?php
$string['modulename'] = 'Zoom for Education';
$string['modulenameplural'] = 'Zoom for Education';
$string['pluginname'] = 'Zoom for Education';
$string['pluginadministration'] = 'Zoom for Education administration';

$string['zoomsettings'] = 'Zoom Meeting Settings';
$string['meetingnumber'] = 'Meeting Number';
$string['meetingnumber_help'] = 'The Zoom meeting number (e.g., 123456789)';
$string['password'] = 'Meeting Password';

$string['monitoringsettings'] = 'Monitoring & Strike System';
$string['monitoringsettings_desc'] = 'Advanced monitoring tools to ensure students stay engaged and follow meeting guidelines';
$string['enablestrikes'] = 'Enable Strike System';
$string['enablestrikes_help'] = 'Enable the yellow/red card system for monitoring student behavior';
$string['maxstrikes'] = 'Maximum Strikes';
$string['maxstrikes_help'] = 'Number of yellow cards before receiving a red card and being kicked (default: 3)';
$string['noisethreshold'] = 'Noise Threshold';
$string['noisethreshold_help'] = 'Audio level (0-100) above which noise is detected. Lower = more sensitive (default: 60)';
$string['kicknocamera'] = 'Kick if Camera Off';
$string['kicknocamera_help'] = 'Automatically kick students who turn off their camera during the meeting';
$string['kicknomic'] = 'Kick if Microphone Off';
$string['kicknomic_help'] = 'Automatically kick students who turn off their microphone during the meeting';

$string['signatureerror'] = 'Error generating Zoom signature: {$a}';

$string['joinmeeting'] = 'Join Meeting';
$string['fullscreen'] = 'Enter Fullscreen';
$string['exitfullscreen'] = 'Exit Fullscreen';

$string['rolehost'] = 'Host';
$string['roleparticipant'] = 'Participant';

$string['settings_header'] = 'Default Settings for New Activities';
$string['settings_header_desc'] = 'Configure default values that will be used when creating new Zoom for Education activities. Teachers can override these settings for individual activities.';
$string['default_strikes_enabled'] = 'Enable Strike System by Default';
$string['default_max_strikes'] = 'Default Maximum Strikes';
$string['default_noise_threshold'] = 'Default Noise Threshold';
$string['default_kick_no_camera'] = 'Kick if Camera Off by Default';
$string['default_kick_no_mic'] = 'Kick if Microphone Off by Default';

$string['maxreconnects'] = 'Maximum Reconnections';
$string['maxreconnects_help'] = 'Maximum number of times a student can reconnect to the meeting after being kicked (default: 3)';
$string['kicktimerduration'] = 'Kick Timer Duration (seconds)';
$string['kicktimerduration_help'] = 'Time in seconds a student has in the waiting room before being automatically kicked (default: 120)';
$string['kickonnoise'] = 'Kick on Excessive Noise';
$string['kickonnoise_help'] = 'Automatically give a yellow card when a student makes excessive noise';

$string['default_max_reconnects'] = 'Default Maximum Reconnections';
$string['default_kick_timer_duration'] = 'Default Kick Timer Duration';
$string['default_kick_on_noise'] = 'Kick on Excessive Noise by Default';

// Reusing existing help strings
$string['strikes_enabled'] = 'Enable Strike System';
$string['strikes_enabled_help'] = 'Enable the yellow/red card system for monitoring student behavior';
$string['max_strikes'] = 'Maximum Strikes';
$string['max_strikes_help'] = 'Number of yellow cards before receiving a red card and being kicked (default: 3)';
$string['noise_threshold'] = 'Noise Threshold';
$string['noise_threshold_help'] = 'Audio level (0-100) above which noise is detected. Lower = more sensitive (default: 60)';
$string['kick_no_camera'] = 'Kick if Camera Off';
$string['kick_no_camera_help'] = 'Automatically kick students who turn off their camera during the meeting';
$string['kick_no_mic'] = 'Kick if Microphone Off';
$string['kick_no_mic_help'] = 'Automatically kick students who turn off their microphone during the meeting';
