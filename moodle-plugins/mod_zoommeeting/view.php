<?php
header('Cross-Origin-Embedder-Policy: require-corp');
header('Cross-Origin-Opener-Policy: same-origin');
header('Cross-Origin-Resource-Policy: cross-origin');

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

$meetingsource = isset($zoommeeting->meetingsource) ? $zoommeeting->meetingsource : 'manual';

$meetingnumber = $zoommeeting->meetingnumber;
$password = $zoommeeting->password;

if ($meetingsource === 'zoom' && !empty($zoommeeting->zoomid)) {
    $zoom = $DB->get_record('zoom', ['id' => $zoommeeting->zoomid], '*', IGNORE_MISSING);

    if (!$zoom) {
        throw new moodle_exception('invalidzoomid', 'mod_zoommeeting');
    }

    if (!empty($zoom->meeting_id)) {
        $meetingnumber = $zoom->meeting_id;
    } elseif (!empty($zoom->meetingid)) {
        $meetingnumber = $zoom->meetingid;
    }

    if (isset($zoom->password)) {
        $password = $zoom->password;
    } elseif (isset($zoom->passcode)) {
        $password = $zoom->passcode;
    }
}

require_login($course, true, $cm);
$context = context_module::instance($cm->id);

// Page setup
$PAGE->set_url('/mod/zoommeeting/view.php', ['id' => $cm->id]);
$PAGE->set_title(format_string($zoommeeting->name));
$PAGE->set_heading(format_string($course->fullname));
$PAGE->set_context($context);

$PAGE->requires->css('/mod/zoommeeting/styles.css');

// Role 1 = Host (teachers, admins, managers)
// Role 0 = Participant (students)
$zoomRole = 0; // Default: participant

// Check if user has teacher/moderator capabilities
if (has_capability('mod/zoommeeting:addinstance', $context) || 
    has_capability('moodle/course:manageactivities', $context) ||
    has_capability('moodle/course:update', $context) ||
    is_siteadmin()) {
    $zoomRole = 1; // Host
}

// Generate signature using local_zoomsdk with the correct role
try {
    $signatureData = local_zoomsdk_generate_signature($meetingnumber, $zoomRole);
} catch (Exception $e) {
    throw new moodle_exception('signatureerror', 'mod_zoommeeting', '', $e->getMessage());
}

$userName = fullname($USER);
$userEmail = $USER->email;

// Output
echo $OUTPUT->header();

?>

<div class="zoom-landing-page">
    <div class="zoom-meeting-header">
        <div class="zoom-icon-wrapper">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="24" height="24" rx="4" fill="#2D8CFF"/>
                <path d="M8 7.5C8 6.67157 8.67157 6 9.5 6H18.5C19.3284 6 20 6.67157 20 7.5V16.5C20 17.3284 19.3284 18 18.5 18H9.5C8.67157 18 8 17.3284 8 16.5V7.5Z" fill="white"/>
                <path d="M4 9.5C4 8.67157 4.67157 8 5.5 8H6V16H5.5C4.67157 16 4 15.3284 4 14.5V9.5Z" fill="white"/>
                <circle cx="16" cy="9" r="1.5" fill="#2D8CFF"/>
            </svg>
        </div>
        <h2 class="zoom-meeting-title"><?php echo format_string($zoommeeting->name); ?></h2>
        <?php if ($zoomRole === 1): ?>
            <span class="zoom-role-badge zoom-role-host"><?php echo get_string('rolehost', 'mod_zoommeeting'); ?></span>
        <?php else: ?>
            <span class="zoom-role-badge zoom-role-participant"><?php echo get_string('roleparticipant', 'mod_zoommeeting'); ?></span>
        <?php endif; ?>
    </div>

    <?php if ($zoommeeting->intro): ?>
        <div class="zoom-meeting-intro">
            <?php echo format_module_intro('zoommeeting', $zoommeeting, $cm->id); ?>
        </div>
    <?php endif; ?>

    <div class="zoom-join-section">
        <button id="join-meeting-btn" class="zoom-join-button">
            <?php echo get_string('joinmeeting', 'mod_zoommeeting'); ?>
        </button>
    </div>

    <div id="zoom-iframe-container" class="zoom-iframe-container" style="display: none;">
        <button id="fullscreen-btn" class="zoom-fullscreen-btn" title="<?php echo get_string('fullscreen', 'mod_zoommeeting'); ?>">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 3H5C3.89543 3 3 3.89543 3 5V8M21 8V5C21 3.89543 20.1046 3 19 3H16M16 21H19C20.1046 21 21 20.1046 21 19V16M3 16V19C3 20.1046 3.89543 21 5 21H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', function() {
    const joinBtn = document.getElementById('join-meeting-btn');
    const iframeContainer = document.getElementById('zoom-iframe-container');
    const landingPage = document.querySelector('.zoom-landing-page');

    joinBtn.addEventListener('click', function() {
        const params = new URLSearchParams({
            meetingNumber: '<?php echo $meetingnumber; ?>',
            password: '<?php echo $password; ?>',
            signature: '<?php echo $signatureData['signature']; ?>',
            sdkKey: '<?php echo $signatureData['sdkKey']; ?>',
            userName: '<?php echo addslashes($userName); ?>',
            userEmail: '<?php echo $userEmail; ?>',
            userId: '<?php echo $USER->id; ?>',
            zoomRole: '<?php echo $zoomRole; ?>',
            enableStrikes: '<?php echo isset($zoommeeting->enablestrikes) ? $zoommeeting->enablestrikes : 1; ?>',
            maxStrikes: '<?php echo isset($zoommeeting->maxstrikes) ? $zoommeeting->maxstrikes : 3; ?>',
            noiseThreshold: '<?php echo isset($zoommeeting->noisethreshold) ? $zoommeeting->noisethreshold : 60; ?>',
            kickNoCamera: '<?php echo isset($zoommeeting->kicknocamera) ? $zoommeeting->kicknocamera : 0; ?>',
            kickNoMic: '<?php echo isset($zoommeeting->kicknomic) ? $zoommeeting->kicknomic : 0; ?>',
            maxReconnects: '<?php echo isset($zoommeeting->maxreconnects) ? $zoommeeting->maxreconnects : 3; ?>',
            kickTimerDuration: '<?php echo isset($zoommeeting->kicktimerduration) ? $zoommeeting->kicktimerduration : 120; ?>',
            kickOnNoise: '<?php echo isset($zoommeeting->kickonnoise) ? $zoommeeting->kickonnoise : 0; ?>'
        });

        const iframeUrl = '<?php echo $CFG->wwwroot; ?>/mod/zoommeeting/static/index.php?' + params.toString();
        
        const iframe = document.createElement('iframe');
        iframe.src = iframeUrl;
        iframe.width = '100%';
        const viewportHeight = window.innerHeight;
        const headerHeight = document.querySelector('#page-header')?.offsetHeight || 0;
        const footerHeight = document.querySelector('#page-footer')?.offsetHeight || 0;
        const availableHeight = viewportHeight - headerHeight - footerHeight - 40;
        iframe.height = Math.max(availableHeight, 600) + 'px';
        iframe.scrolling = 'no';
        iframe.style.border = 'none';
        iframe.style.borderRadius = '8px';
        iframe.style.overflow = 'hidden';
        iframe.allow = 'camera; microphone; display-capture';
        iframe.id = 'zoom-meeting-iframe';

        iframeContainer.appendChild(iframe);
        iframeContainer.style.display = 'block';
        
        landingPage.style.maxWidth = '100%';
        landingPage.style.padding = '0';
        
        joinBtn.style.display = 'none';
        document.querySelector('.zoom-meeting-header').style.display = 'none';
        const intro = document.querySelector('.zoom-meeting-intro');
        if (intro) intro.style.display = 'none';
        
        window.addEventListener('resize', function() {
            const newViewportHeight = window.innerHeight;
            const newHeaderHeight = document.querySelector('#page-header')?.offsetHeight || 0;
            const newFooterHeight = document.querySelector('#page-footer')?.offsetHeight || 0;
            const newAvailableHeight = newViewportHeight - newHeaderHeight - newFooterHeight - 40;
            iframe.height = Math.max(newAvailableHeight, 600) + 'px';
        });
    });

    const fullscreenBtn = document.getElementById('fullscreen-btn');
    
    fullscreenBtn.addEventListener('click', function() {
        const container = document.getElementById('zoom-iframe-container');
        
        if (!document.fullscreenElement) {
            if (container.requestFullscreen) {
                container.requestFullscreen();
            } else if (container.webkitRequestFullscreen) {
                container.webkitRequestFullscreen();
            } else if (container.msRequestFullscreen) {
                container.msRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    });

    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.addEventListener('webkitfullscreenchange', updateFullscreenButton);
    document.addEventListener('msfullscreenchange', updateFullscreenButton);

    function updateFullscreenButton() {
        const btn = document.getElementById('fullscreen-btn');
        const isFullscreen = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
        
        if (isFullscreen) {
            btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 8V5M8 5H5M8 5L3 10M16 8V5M16 5H19M16 5L21 10M8 16V19M8 19H5M8 19L3 14M16 16V19M16 19H19M16 19L21 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            btn.title = '<?php echo get_string('exitfullscreen', 'mod_zoommeeting'); ?>';
        } else {
            btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 3H5C3.89543 3 3 3.89543 3 5V8M21 8V5C21 3.89543 20.1046 3 19 3H16M16 21H19C20.1046 21 21 20.1046 21 19V16M3 16V19C3 20.1046 3.89543 21 5 21H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            btn.title = '<?php echo get_string('fullscreen', 'mod_zoommeeting'); ?>';
        }
    }
});
</script>

<?php
echo $OUTPUT->footer();
