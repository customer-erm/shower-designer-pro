<?php
/**
 * Diagnostic script - Upload to wp-content/plugins/shower-designer-pro/
 * Then visit: http://yourdomain.com/wp-content/plugins/shower-designer-pro/check-settings.php
 */

// Try different paths to wp-load.php
$wp_load_paths = [
    '../../../../wp-load.php',
    '../../../wp-load.php',
    '../../wp-load.php',
    '../wp-load.php',
];

$wp_loaded = false;
foreach ($wp_load_paths as $path) {
    if (file_exists(__DIR__ . '/' . $path)) {
        require_once(__DIR__ . '/' . $path);
        $wp_loaded = true;
        break;
    }
}

if (!$wp_loaded) {
    die('Could not load WordPress. Tried paths: ' . implode(', ', $wp_load_paths));
}

// Check if user is admin
if (!current_user_can('manage_options')) {
    die('Unauthorized - Please log in as admin first');
}

echo "<h1>Shower Designer Pro - Settings Check</h1>";

// Get settings
$settings = get_option('sdp_settings', []);

echo "<h2>Settings Data:</h2>";
echo "<pre>";
print_r($settings);
echo "</pre>";

echo "<h2>API Key Status:</h2>";
if (isset($settings['openai_api_key']) && !empty($settings['openai_api_key'])) {
    echo "✅ API Key is SET<br>";
    echo "Length: " . strlen($settings['openai_api_key']) . " characters<br>";
    echo "First 10 chars: " . substr($settings['openai_api_key'], 0, 10) . "...<br>";
} else {
    echo "❌ API Key is NOT SET or EMPTY<br>";
}

echo "<h2>All Options Starting with 'sdp':</h2>";
global $wpdb;
$results = $wpdb->get_results("SELECT option_name, option_value FROM {$wpdb->options} WHERE option_name LIKE 'sdp%'");
echo "<pre>";
foreach ($results as $row) {
    echo "Option: {$row->option_name}\n";
    if ($row->option_name === 'sdp_settings') {
        $data = maybe_unserialize($row->option_value);
        print_r($data);
    } else {
        echo "Value length: " . strlen($row->option_value) . " bytes\n";
    }
    echo "\n---\n";
}
echo "</pre>";
