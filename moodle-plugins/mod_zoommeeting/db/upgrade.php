<?php
defined('MOODLE_INTERNAL') || die();

function xmldb_zoommeeting_upgrade($oldversion) {
    global $DB;
    $dbman = $DB->get_manager();

    // Drop username field if it exists (now always use logged-in user's name)
    if ($oldversion < 2024011702) {
        $table = new xmldb_table('zoommeeting');
        $field = new xmldb_field('username');

        if ($dbman->field_exists($table, $field)) {
            $dbman->drop_field($table, $field);
        }

        upgrade_mod_savepoint(true, 2024011702, 'zoommeeting');
    }

    if ($oldversion < 2024011703) {
        $table = new xmldb_table('zoommeeting');

        // Add maxreconnects field
        $field = new xmldb_field('maxreconnects', XMLDB_TYPE_INTEGER, '2', null, XMLDB_NOTNULL, null, '3', 'kicknomic');
        if (!$dbman->field_exists($table, $field)) {
            $dbman->add_field($table, $field);
        }

        // Add kicktimerduration field
        $field = new xmldb_field('kicktimerduration', XMLDB_TYPE_INTEGER, '4', null, XMLDB_NOTNULL, null, '120', 'maxreconnects');
        if (!$dbman->field_exists($table, $field)) {
            $dbman->add_field($table, $field);
        }

        // Add kickonnoise field
        $field = new xmldb_field('kickonnoise', XMLDB_TYPE_INTEGER, '1', null, XMLDB_NOTNULL, null, '0', 'kicktimerduration');
        if (!$dbman->field_exists($table, $field)) {
            $dbman->add_field($table, $field);
        }

        upgrade_mod_savepoint(true, 2024011703, 'zoommeeting');
    }

    return true;
}
