<?php
/**
 * Settings handler
 */

if (!defined('ABSPATH')) exit;

class SDP_Settings {
    
    public static function get($key, $default = '') {
        $settings = get_option('sdp_settings', []);
        return $settings[$key] ?? $default;
    }
    
    public static function update($key, $value) {
        $settings = get_option('sdp_settings', []);
        $settings[$key] = $value;
        update_option('sdp_settings', $settings);
    }
}
