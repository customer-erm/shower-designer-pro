<?php
/**
 * Plugin Name: Shower Designer Pro
 * Plugin URI: https://eliteresultsmarketing.com/shower-designer-pro
 * Description: AI-powered 3D shower designer with ChatGPT guide, image analysis, and Go High Level integration.
 * Version: 1.0.1
 * Author: Elite Results Marketing
 * Author URI: https://eliteresultsmarketing.com
 * License: GPL v2 or later
 * Text Domain: shower-designer-pro
 */

if (!defined('ABSPATH')) exit;

define('SDP_VERSION', '1.0.1');
define('SDP_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('SDP_PLUGIN_URL', plugin_dir_url(__FILE__));

class ShowerDesignerPro {
    
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        $this->load_dependencies();
        $this->init_hooks();
    }
    
    private function load_dependencies() {
        @error_log('SDP: Loading dependencies...');
        require_once SDP_PLUGIN_DIR . 'includes/class-sdp-settings.php';
        @error_log('SDP: ✓ Settings loaded');
        require_once SDP_PLUGIN_DIR . 'includes/class-sdp-pricing.php';
        @error_log('SDP: ✓ Pricing loaded');
        require_once SDP_PLUGIN_DIR . 'includes/class-sdp-chatbot.php';
        @error_log('SDP: ✓ Chatbot loaded');
        require_once SDP_PLUGIN_DIR . 'includes/class-sdp-knowledge-base.php';
        @error_log('SDP: ✓ Knowledge base loaded');
        require_once SDP_PLUGIN_DIR . 'includes/class-sdp-shortcode.php';
        @error_log('SDP: ✓ Shortcode loaded');
        
        if (is_admin()) {
            require_once SDP_PLUGIN_DIR . 'admin/class-sdp-admin.php';
        }
    }
    
    private function init_hooks() {
        add_action('wp_enqueue_scripts', [$this, 'enqueue_frontend_assets']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue_admin_assets']);

        // Log that we're registering the AJAX handler
        error_log('SDP: Registering wp_ajax_sdp_chat handler');
        add_action('wp_ajax_sdp_chat', [$this, 'handle_chat_request'], 1);
        add_action('wp_ajax_nopriv_sdp_chat', [$this, 'handle_chat_request'], 1);
        add_action('wp_ajax_sdp_analyze_image', [$this, 'handle_image_analysis']);
        add_action('wp_ajax_nopriv_sdp_analyze_image', [$this, 'handle_image_analysis']);
        add_action('wp_ajax_sdp_get_pricing', [$this, 'handle_pricing_request']);
        add_action('wp_ajax_nopriv_sdp_get_pricing', [$this, 'handle_pricing_request']);

        // Admin AJAX endpoints
        add_action('wp_ajax_sdp_test_connection', [$this, 'handle_test_connection']);
        add_action('wp_ajax_sdp_get_models', [$this, 'handle_get_models']);

        register_activation_hook(__FILE__, [$this, 'activate']);
        register_deactivation_hook(__FILE__, [$this, 'deactivate']);
    }
    
    public function enqueue_frontend_assets() {
        // Always enqueue if shortcode might be present (handles dynamic content)
        if (!is_admin()) {
            // Three.js r146 - Load in footer with proper dependency chain
            wp_enqueue_script('threejs', 'https://unpkg.com/three@0.146.0/build/three.min.js', [], '146', true);
            wp_enqueue_script('threejs-controls', 'https://unpkg.com/three@0.146.0/examples/js/controls/OrbitControls.js', ['threejs'], '146', true);

            // Plugin assets - use filemtime for cache busting during development
            $css_version = filemtime(SDP_PLUGIN_DIR . 'assets/css/shower-designer.css');
            $js_version = filemtime(SDP_PLUGIN_DIR . 'assets/js/shower-designer.js');
            $ai_version = filemtime(SDP_PLUGIN_DIR . 'assets/js/ai-guide.js');

            wp_enqueue_style('sdp-styles', SDP_PLUGIN_URL . 'assets/css/shower-designer.css', [], $css_version);

            // Prevent minification/optimization plugins from breaking our script
            wp_enqueue_script('sdp-designer', SDP_PLUGIN_URL . 'assets/js/shower-designer.js', ['jquery', 'threejs', 'threejs-controls'], $js_version, true);
            wp_add_inline_script('sdp-designer', '/* SDP-NO-MINIFY */', 'before');

            // AI Guide - Revolutionary guided experience
            wp_enqueue_script('sdp-ai-guide', SDP_PLUGIN_URL . 'assets/js/ai-guide.js', ['jquery'], $ai_version, true);

            // Chatbot - ChatGPT powered guided tour
            $chatbot_version = filemtime(SDP_PLUGIN_DIR . 'assets/js/chatbot.js');
            wp_enqueue_script('sdp-chatbot', SDP_PLUGIN_URL . 'assets/js/chatbot.js', ['jquery'], $chatbot_version, true);

            // Wizard - Multi-step form navigation
            $wizard_version = filemtime(SDP_PLUGIN_DIR . 'assets/js/wizard.js');
            wp_enqueue_script('sdp-wizard', SDP_PLUGIN_URL . 'assets/js/wizard.js', ['jquery', 'sdp-designer'], $wizard_version, true);

            // Localize script
            wp_localize_script('sdp-designer', 'sdpConfig', $this->get_frontend_config());
        }
    }
    
    public function enqueue_admin_assets($hook) {
        if (strpos($hook, 'shower-designer') === false) return;

        wp_enqueue_style('sdp-admin-styles', SDP_PLUGIN_URL . 'assets/css/admin.css', [], SDP_VERSION);
        wp_enqueue_script('sdp-admin', SDP_PLUGIN_URL . 'assets/js/admin.js', ['jquery', 'wp-color-picker'], SDP_VERSION, true);
        wp_localize_script('sdp-admin', 'sdpAdmin', [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('sdp_admin_nonce')
        ]);
        wp_enqueue_style('wp-color-picker');
        wp_enqueue_media();
    }
    
    private function should_load_assets() {
        global $post;
        if (is_a($post, 'WP_Post') && has_shortcode($post->post_content, 'shower_designer')) {
            return true;
        }
        return false;
    }
    
    private function get_frontend_config() {
        $settings = get_option('sdp_settings', []);
        $pricing = get_option('sdp_pricing', []);
        
        return [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('sdp_nonce'),
            'pluginUrl' => SDP_PLUGIN_URL,
            'reviewPageUrl' => $settings['review_page_url'] ?? '',
            'companyName' => $settings['company_name'] ?? 'Your Company',
            'chatbotEnabled' => !empty($settings['openai_api_key']),
            'chatbotName' => $settings['chatbot_name'] ?? 'ShowerPro Assistant',
            'chatbotAvatar' => $settings['chatbot_avatar'] ?? SDP_PLUGIN_URL . 'assets/images/avatar-default.svg',
            'welcomeMessage' => $settings['welcome_message'] ?? "Hi! I'm your shower design assistant. Let me help you create your perfect shower enclosure!",
            'pricing' => $pricing,
            'hardware' => $this->get_hardware_options(),
            'handles' => $this->get_handle_options(),
            'glass' => $this->get_glass_options(),
            'layouts' => $this->get_layout_options(),
        ];
    }
    
    public function get_hardware_options() {
        $saved = get_option('sdp_hardware_options', []);

        // Hardcoded preset options - always available
        $presets = [
            'polishedChrome' => ['id' => 'polishedChrome', 'name' => 'Polished Chrome', 'color' => '#e8e8e8', 'metal' => 1.0, 'rough' => 0.1, 'image' => ''],
            'brushedNickel' => ['id' => 'brushedNickel', 'name' => 'Brushed Nickel', 'color' => '#b5b5a8', 'metal' => 0.85, 'rough' => 0.35, 'image' => ''],
            'matteBlack' => ['id' => 'matteBlack', 'name' => 'Matte Black', 'color' => '#2a2a2a', 'metal' => 0.1, 'rough' => 0.85, 'image' => ''],
            'oilRubbedBronze' => ['id' => 'oilRubbedBronze', 'name' => 'Oil Rubbed Bronze', 'color' => '#4a3428', 'metal' => 0.6, 'rough' => 0.5, 'image' => ''],
            'satinBrass' => ['id' => 'satinBrass', 'name' => 'Satin Brass', 'color' => '#dbb968', 'metal' => 0.75, 'rough' => 0.3, 'image' => ''],
            'brushedGold' => ['id' => 'brushedGold', 'name' => 'Brushed Gold', 'color' => '#d4af37', 'metal' => 0.8, 'rough' => 0.3, 'image' => ''],
        ];

        // Merge saved images with presets
        if (is_array($saved)) {
            foreach ($saved as $item) {
                if (is_array($item) && isset($item['id']) && isset($presets[$item['id']])) {
                    $presets[$item['id']]['image'] = $item['image'] ?? '';
                }
            }
        }

        return array_values($presets);
    }

    public function get_handle_options() {
        $saved = get_option('sdp_handle_options', []);

        // Hardcoded preset options - always available
        $presets = [
            'ladder' => ['id' => 'ladder', 'name' => 'Ladder Pull', 'price' => 0, 'image' => ''],
            'cPull' => ['id' => 'cPull', 'name' => 'C-Pull Handle', 'price' => 25, 'image' => ''],
            'knob' => ['id' => 'knob', 'name' => 'Round Knob', 'price' => 0, 'image' => ''],
            'towelBar' => ['id' => 'towelBar', 'name' => 'Towel Bar', 'price' => 50, 'image' => ''],
            'dPull' => ['id' => 'dPull', 'name' => '8" D-Pull Back to Back', 'price' => 35, 'image' => ''],
            'squareLadder' => ['id' => 'squareLadder', 'name' => '8" Square Ladder', 'price' => 0, 'image' => ''],
        ];

        // Merge saved images with presets
        if (is_array($saved)) {
            foreach ($saved as $item) {
                if (is_array($item) && isset($item['id']) && isset($presets[$item['id']])) {
                    $presets[$item['id']]['image'] = $item['image'] ?? '';
                }
            }
        }

        return array_values($presets);
    }
    
    public function get_glass_options() {
        $defaults = [
            ['id' => 'clear', 'name' => 'Clear', 'color' => '#ffffff', 'trans' => 0.5],
            ['id' => 'starphire', 'name' => 'Starphire (Low Iron)', 'color' => '#f8fcff', 'trans' => 0.6],
            ['id' => 'frosted', 'name' => 'Frosted', 'color' => '#dce8f0', 'trans' => 0.0],
            ['id' => 'gray', 'name' => 'Gray Tint', 'color' => '#3a4a5a', 'trans' => 0.4],
            ['id' => 'bronze', 'name' => 'Bronze Tint', 'color' => '#6a5035', 'trans' => 0.4],
        ];
        return get_option('sdp_glass_options', $defaults);
    }
    
    public function get_layout_options() {
        $saved = get_option('sdp_layout_options', []);

        // Hardcoded preset options - always available
        $presets = [
            ['id' => 'inline', 'name' => 'Single Door', 'desc' => 'Alcove', 'type' => 'alcove', 'image' => ''],
            ['id' => 'doorPanel', 'name' => 'Door + Panel', 'desc' => 'Wide Opening', 'type' => 'alcove', 'image' => ''],
            ['id' => 'corner', 'name' => '90° Corner', 'desc' => 'L-Shape', 'type' => 'corner', 'image' => ''],
            ['id' => 'cornerDouble', 'name' => '90° Hinge', 'desc' => 'Center Open', 'type' => 'corner', 'image' => ''],
            ['id' => 'neoAngle', 'name' => 'Neo Angle', 'desc' => 'Diamond', 'type' => 'corner', 'image' => ''],
            ['id' => 'walkIn', 'name' => 'Walk-In', 'desc' => 'Open Entry', 'type' => 'corner', 'image' => ''],
            ['id' => 'slider', 'name' => 'Barn Door', 'desc' => 'Sliding', 'type' => 'alcove', 'image' => ''],
            ['id' => 'curved', 'name' => 'Curved', 'desc' => 'Radius', 'type' => 'corner', 'image' => ''],
        ];

        // Merge saved images with presets
        if (is_array($saved)) {
            foreach ($saved as $item) {
                if (is_array($item) && isset($item['id'])) {
                    foreach ($presets as &$preset) {
                        if ($preset['id'] === $item['id']) {
                            $preset['image'] = $item['image'] ?? '';
                        }
                    }
                }
            }
        }

        return $presets;
    }
    
    public function handle_chat_request() {
        // VERSION CHECK - This will prove the new code is running
        error_log('SDP Chat Request: VERSION 1.0.1 - NEW CODE RUNNING');

        // Force clear opcode cache for this file
        if (function_exists('opcache_invalidate')) {
            opcache_invalidate(__FILE__, true);
        }

        // Add error logging
        error_log('SDP Chat Request: Starting');

        try {
            // Verify nonce
            if (!check_ajax_referer('sdp_nonce', 'nonce', false)) {
                error_log('SDP Chat Request: Nonce verification failed');
                wp_send_json_error(['message' => 'Security check failed. Please refresh the page.']);
                return;
            }

            $message = sanitize_textarea_field($_POST['message'] ?? '');
            error_log('SDP Chat Request: Message = ' . substr($message, 0, 50));

            $history_json = stripslashes($_POST['history'] ?? '[]');
            $history = json_decode($history_json, true);
            if (!is_array($history)) {
                $history = [];
            }
            error_log('SDP Chat Request: History length = ' . count($history));

            // Get API key from settings
            $settings = get_option('sdp_settings', []);
            error_log('SDP Chat Request: Settings = ' . print_r($settings, true));

            $api_key = $settings['openai_api_key'] ?? '';
            $model = $settings['openai_model'] ?? 'gpt-4o-mini';

            error_log('SDP Chat Request: API Key length = ' . strlen($api_key));

            if (empty($api_key)) {
                error_log('SDP Chat Request: No API key configured');
                wp_send_json_error(['message' => 'API key not configured. Please add your OpenAI API key in the plugin settings.']);
                return;
            }

            error_log('SDP Chat Request: Using model ' . $model);
        } catch (Exception $e) {
            error_log('SDP Chat Request: Exception in setup - ' . $e->getMessage());
            wp_send_json_error(['message' => 'Server error: ' . $e->getMessage()]);
            return;
        }

        // Build messages array
        $messages = [];

        // System prompt - Updated for better formatting
        $company_name = $settings['company_name'] ?? 'our company';
        $custom_personality = $settings['chatbot_personality'] ?? '';
        $archive_context = $settings['archive_content'] ?? '';

        $system_prompt = "You are a trusted shower enclosure expert representing {$company_name}.

## Your Role:
Guide customers through designing their perfect frameless shower enclosure and explain why {$company_name} is their trusted professional choice.

## Response Style:
- Keep responses SHORT (2-3 sentences max for simple questions)
- Use markdown formatting:
  * **Bold** for key points
  * Bullet points for lists
  * Line breaks for readability
- Be conversational and encouraging
- Focus on benefits and value

## Response Format Example:
**Great choice!** Clear glass creates a spacious, airy feel and beautifully showcases your tilework.

**Benefits:**
- Maximum light transmission
- Modern, timeless aesthetic
- Perfect for displaying beautiful tile

**Next step:** Let's choose your hardware finish!

## Topics You Cover:
- Shower layouts (alcove, corner, walk-in, etc.)
- Glass types (clear, frosted, tinted, low-iron)
- Hardware finishes (chrome, nickel, matte black, bronze, brass)
- Measurements and installation
- Why choose {$company_name}

## Key Messages:
- {$company_name} provides FREE professional site visits for exact measurements
- Custom fabrication ensures perfect fit
- Professional installation (4-6 hours)
- Premium quality materials

Always end by moving the conversation forward to the next decision point.";

        if (!empty($custom_personality)) {
            $system_prompt .= "\n\n## Additional Guidelines:\n" . $custom_personality;
        }

        if (!empty($archive_context)) {
            $system_prompt .= "\n\n## Company Background:\n" . $archive_context;
        }

        $messages[] = [
            'role' => 'system',
            'content' => $system_prompt
        ];

        // Add history
        foreach ($history as $msg) {
            if (isset($msg['role']) && isset($msg['content'])) {
                $messages[] = $msg;
            }
        }

        // Add current message
        $messages[] = [
            'role' => 'user',
            'content' => $message
        ];

        // Call OpenAI directly
        try {
            error_log('SDP Chat Request: Calling OpenAI API');

            $response = wp_remote_post('https://api.openai.com/v1/chat/completions', [
                'timeout' => 30,
                'headers' => [
                    'Authorization' => 'Bearer ' . $api_key,
                    'Content-Type' => 'application/json',
                ],
                'body' => json_encode([
                    'model' => $model,
                    'messages' => $messages,
                    'max_tokens' => 500,
                    'temperature' => 0.7,
                ]),
            ]);

            if (is_wp_error($response)) {
                error_log('SDP Chat Request: WP Error - ' . $response->get_error_message());
                wp_send_json_error(['message' => 'Connection error: ' . $response->get_error_message()]);
                return;
            }

            $body = json_decode(wp_remote_retrieve_body($response), true);
            error_log('SDP Chat Request: API Response Code = ' . wp_remote_retrieve_response_code($response));

            if (!empty($body['error'])) {
                error_log('SDP Chat Request: OpenAI Error - ' . $body['error']['message']);
                wp_send_json_error(['message' => 'OpenAI error: ' . $body['error']['message']]);
                return;
            }

            $ai_message = $body['choices'][0]['message']['content'] ?? 'Sorry, I had trouble responding.';
            error_log('SDP Chat Request: Success - Response length = ' . strlen($ai_message));

            wp_send_json_success(['message' => $ai_message]);
        } catch (Exception $e) {
            error_log('SDP Chat Request: Exception in API call - ' . $e->getMessage());
            wp_send_json_error(['message' => 'Server error: ' . $e->getMessage()]);
        }
    }
    
    public function handle_image_analysis() {
        check_ajax_referer('sdp_nonce', 'nonce');
        
        if (empty($_FILES['image'])) {
            wp_send_json_error('No image provided');
        }
        
        $chatbot = new SDP_Chatbot();
        $response = $chatbot->analyze_image($_FILES['image']);
        
        wp_send_json_success($response);
    }
    
    public function handle_pricing_request() {
        check_ajax_referer('sdp_nonce', 'nonce');
        
        $pricing = new SDP_Pricing();
        $estimate = $pricing->calculate(
            sanitize_text_field($_POST['layout'] ?? ''),
            floatval($_POST['width'] ?? 0),
            floatval($_POST['height'] ?? 0),
            sanitize_text_field($_POST['glass'] ?? ''),
            sanitize_text_field($_POST['hardware'] ?? ''),
            sanitize_text_field($_POST['handle'] ?? ''),
            $_POST['options'] ?? []
        );
        
        wp_send_json_success($estimate);
    }

    public function handle_test_connection() {
        check_ajax_referer('sdp_admin_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        $chatbot = new SDP_Chatbot();
        $result = $chatbot->test_connection();

        if ($result['success']) {
            wp_send_json_success($result);
        } else {
            wp_send_json_error($result);
        }
    }

    public function handle_get_models() {
        check_ajax_referer('sdp_admin_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        $chatbot = new SDP_Chatbot();
        $models = $chatbot->get_available_models();

        if (is_wp_error($models)) {
            wp_send_json_error([
                'message' => $models->get_error_message()
            ]);
        } else {
            wp_send_json_success([
                'models' => $models
            ]);
        }
    }

    public function activate() {
        // Create default options
        $default_settings = [
            'company_name' => get_bloginfo('name'),
            'review_page_url' => '',
            'openai_api_key' => '',
            'chatbot_name' => 'ShowerPro Assistant',
            'welcome_message' => "Hi! I'm your shower design assistant. Let me help you create your perfect shower enclosure!",
        ];
        
        $default_pricing = [
            'base_prices' => [
                'inline' => 950,
                'doorPanel' => 1250,
                'corner' => 1450,
                'cornerDouble' => 1650,
                'neoAngle' => 1650,
                'walkIn' => 850,
                'slider' => 1550,
                'curved' => 2200,
            ],
            'price_per_sqft' => 45,
            'glass_upcharges' => [
                'clear' => 0,
                'starphire' => 150,
                'frosted' => 100,
                'gray' => 75,
                'bronze' => 75,
            ],
            'hardware_upcharges' => [
                'brushedNickel' => 0,
                'matteBlack' => 100,
                'oilRubbedBronze' => 125,
                'satinBrass' => 150,
                'brushedBronze' => 175,
                'polishedChrome' => 0,
            ],
            'armor_coating' => 200,
            'steam_shower' => 300,
            'grid_finish' => 200,
        ];
        
        add_option('sdp_settings', $default_settings);
        add_option('sdp_pricing', $default_pricing);
        
        // Create knowledge base table
        global $wpdb;
        $table_name = $wpdb->prefix . 'sdp_knowledge_base';
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql = "CREATE TABLE IF NOT EXISTS $table_name (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            category varchar(100) NOT NULL,
            question text NOT NULL,
            answer text NOT NULL,
            keywords text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id)
        ) $charset_collate;";
        
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
        
        flush_rewrite_rules();
    }
    
    public function deactivate() {
        flush_rewrite_rules();
    }
}

// Initialize plugin
function sdp_init() {
    return ShowerDesignerPro::get_instance();
}
add_action('plugins_loaded', 'sdp_init');
