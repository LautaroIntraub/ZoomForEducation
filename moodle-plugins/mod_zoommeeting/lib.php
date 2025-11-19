<?php
defined('MOODLE_INTERNAL') || die();

/**
 * Add zoom meeting instance
 */
function zoommeeting_add_instance($data) {
    global $DB;
    
    $data->timecreated = time();
    $data->timemodified = time();
    
    return $DB->insert_record('zoommeeting', $data);
}

/**
 * Update zoom meeting instance
 */
function zoommeeting_update_instance($data) {
    global $DB;
    
    $data->timemodified = time();
    $data->id = $data->instance;
    
    return $DB->update_record('zoommeeting', $data);
}

/**
 * Delete zoom meeting instance
 */
function zoommeeting_delete_instance($id) {
    global $DB;
    
    if (!$zoommeeting = $DB->get_record('zoommeeting', ['id' => $id])) {
        return false;
    }
    
    $DB->delete_records('zoommeeting', ['id' => $id]);
    
    return true;
}

/**
 * Supported features
 */
function zoommeeting_supports($feature) {
    switch($feature) {
        case FEATURE_MOD_INTRO:
            return true;
        case FEATURE_SHOW_DESCRIPTION:
            return true;
        case FEATURE_BACKUP_MOODLE2:
            return true;
        default:
            return null;
    }
}
