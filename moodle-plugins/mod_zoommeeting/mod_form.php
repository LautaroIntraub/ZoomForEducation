<?php
defined('MOODLE_INTERNAL') || die();

require_once($CFG->dirroot.'/course/moodleform_mod.php');

class mod_zoommeeting_mod_form extends moodleform_mod {
    
    public function definition() {
        $mform = $this->_form;
        
        // General settings
        $mform->addElement('header', 'general', get_string('general', 'form'));
        
        $mform->addElement('text', 'name', get_string('name'), ['size' => '64']);
        $mform->setType('name', PARAM_TEXT);
        $mform->addRule('name', null, 'required', null, 'client');
        
        $this->standard_intro_elements();
        
        // Zoom meeting settings
        $mform->addElement('header', 'zoomsettings', 
            html_writer::tag('div', 
                html_writer::tag('span', '🎥 ', ['style' => 'font-size: 1.2em;']) . 
                get_string('zoomsettings', 'mod_zoommeeting'),
                ['style' => 'font-weight: 600; color: #2d8cff;']
            )
        );
        
        $mform->addElement('text', 'meetingnumber', get_string('meetingnumber', 'mod_zoommeeting'), ['size' => '20']);
        $mform->setType('meetingnumber', PARAM_TEXT);
        $mform->addRule('meetingnumber', null, 'required', null, 'client');
        $mform->addHelpButton('meetingnumber', 'meetingnumber', 'mod_zoommeeting');
        
        $mform->addElement('text', 'password', get_string('password', 'mod_zoommeeting'), ['size' => '20']);
        $mform->setType('password', PARAM_TEXT);
        
        // Monitoring settings
        $mform->addElement('header', 'monitoringsettings', 
            html_writer::tag('div', 
                html_writer::tag('span', '🎓 Zoom for Education', ['style' => 'font-size: 1.1em; font-weight: 600; color: #2d8cff;']) . 
                html_writer::tag('p', get_string('monitoringsettings_desc', 'mod_zoommeeting'), 
                    ['style' => 'margin: 8px 0 0 0; font-size: 0.9em; color: #666; font-weight: normal;']
                ),
                ['style' => 'display: block;']
            )
        );
        
        // Enable strike system
        $mform->addElement('advcheckbox', 'enablestrikes', get_string('enablestrikes', 'mod_zoommeeting'));
        $mform->setDefault('enablestrikes', 1);
        $mform->addHelpButton('enablestrikes', 'enablestrikes', 'mod_zoommeeting');
        
        // Max strikes before kick
        $mform->addElement('text', 'maxstrikes', get_string('maxstrikes', 'mod_zoommeeting'), ['size' => '5']);
        $mform->setType('maxstrikes', PARAM_INT);
        $mform->setDefault('maxstrikes', 3);
        $mform->addHelpButton('maxstrikes', 'maxstrikes', 'mod_zoommeeting');
        $mform->disabledIf('maxstrikes', 'enablestrikes');
        
        // Noise threshold
        $mform->addElement('text', 'noisethreshold', get_string('noisethreshold', 'mod_zoommeeting'), ['size' => '5']);
        $mform->setType('noisethreshold', PARAM_INT);
        $mform->setDefault('noisethreshold', 60);
        $mform->addHelpButton('noisethreshold', 'noisethreshold', 'mod_zoommeeting');
        $mform->disabledIf('noisethreshold', 'enablestrikes');
        
        // Kick if no camera
        $mform->addElement('advcheckbox', 'kicknocamera', get_string('kicknocamera', 'mod_zoommeeting'));
        $mform->setDefault('kicknocamera', 0);
        $mform->addHelpButton('kicknocamera', 'kicknocamera', 'mod_zoommeeting');
        
        // Kick if no mic
        $mform->addElement('advcheckbox', 'kicknomic', get_string('kicknomic', 'mod_zoommeeting'));
        $mform->setDefault('kicknomic', 0);
        $mform->addHelpButton('kicknomic', 'kicknomic', 'mod_zoommeeting');

        // Max reconnects
        $mform->addElement('text', 'maxreconnects', get_string('maxreconnects', 'mod_zoommeeting'), ['size' => '5']);
        $mform->setType('maxreconnects', PARAM_INT);
        $mform->setDefault('maxreconnects', 3);
        $mform->addHelpButton('maxreconnects', 'maxreconnects', 'mod_zoommeeting');

        // Kick timer duration
        $mform->addElement('text', 'kicktimerduration', get_string('kicktimerduration', 'mod_zoommeeting'), ['size' => '5']);
        $mform->setType('kicktimerduration', PARAM_INT);
        $mform->setDefault('kicktimerduration', 120);
        $mform->addHelpButton('kicktimerduration', 'kicktimerduration', 'mod_zoommeeting');

        // Kick on noise
        $mform->addElement('advcheckbox', 'kickonnoise', get_string('kickonnoise', 'mod_zoommeeting'));
        $mform->setDefault('kickonnoise', 0);
        $mform->addHelpButton('kickonnoise', 'kickonnoise', 'mod_zoommeeting');
        
        // Standard elements
        $this->standard_coursemodule_elements();
        $this->add_action_buttons();
    }
}
