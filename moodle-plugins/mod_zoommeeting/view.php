<?php
require_once('../../config.php');
require_once($CFG->dirroot.'/local/zoomsdk/lib.php');

$id = required_param('id', PARAM_INT); // Course Module ID

if (!$cm = get_coursemodule_from_id('zoommeeting', $id)) {
    throw new moodle_exception('invalidcoursemodule');
}

if (!$course = $DB->get_record('course', ['id' => $cm->course])) {
    throw new moodle_exception('coursemisconf');
}

if (!$zoommeeting = $DB->get_record('zoommeeting', ['id' => $cm->instance])) {
    throw new moodle_exception('invalidid', 'zoommeeting');
}

require_login($course, true, $cm);
$context = context_module::instance($cm->id);

// Page setup
$PAGE->set_url('/mod/zoommeeting/view.php', ['id' => $cm->id]);
$PAGE->set_title(format_string($zoommeeting->name));
$PAGE->set_heading(format_string($course->fullname));
$PAGE->set_context($context);

// Generate signature using local_zoomsdk
try {
    $signatureData = local_zoomsdk_generate_signature($zoommeeting->meetingnumber, 0);
} catch (Exception $e) {
    throw new moodle_exception('signatureerror', 'mod_zoommeeting', '', $e->getMessage());
}

// Output
echo $OUTPUT->header();
echo $OUTPUT->heading(format_string($zoommeeting->name));

if ($zoommeeting->intro) {
    echo $OUTPUT->box(format_module_intro('zoommeeting', $zoommeeting, $cm->id), 'generalbox', 'intro');
}

// Prepare URL for iframe
$staticBaseUrl = $CFG->wwwroot . '/mod/zoommeeting/static/zoom.html';
$params = [
    'meetingNumber' => $zoommeeting->meetingnumber,
    'password' => $zoommeeting->password,
    'signature' => $signatureData['signature'],
    'sdkKey' => $signatureData['sdkKey'],
    'userName' => !empty($zoommeeting->username) ? $zoommeeting->username : fullname($USER),
    // Monitoring settings
    'enableStrikes' => isset($zoommeeting->enablestrikes) ? $zoommeeting->enablestrikes : 1,
    'maxStrikes' => isset($zoommeeting->maxstrikes) ? $zoommeeting->maxstrikes : 3,
    'noiseThreshold' => isset($zoommeeting->noisethreshold) ? $zoommeeting->noisethreshold : 60,
    'kickNoCamera' => isset($zoommeeting->kicknocamera) ? $zoommeeting->kicknocamera : 0,
    'kickNoMic' => isset($zoommeeting->kicknomic) ? $zoommeeting->kicknomic : 0,
];

$iframeUrl = $staticBaseUrl . '?' . http_build_query($params);

// Render iframe
echo html_writer::tag('iframe', '', [
    'src' => $iframeUrl,
    'width' => '100%',
    'height' => '800px',
    'scrolling' => 'no',
    'style' => 'border: none; border-radius: 8px; overflow: hidden;',
    'allow' => 'camera; microphone; display-capture'
]);

echo $OUTPUT->footer();
