<?php
/**
 * Admin settings and configuration
 */

if (!defined('ABSPATH')) exit;

class SDP_Admin {
    
    public function __construct() {
        add_action('admin_menu', [$this, 'add_admin_menu']);
        add_action('admin_init', [$this, 'register_settings']);
    }
    
    public function add_admin_menu() {
        add_menu_page(
            'Shower Designer Pro',
            'Shower Designer',
            'manage_options',
            'shower-designer-pro',
            [$this, 'render_dashboard'],
            'dashicons-admin-customizer',
            30
        );
        
        add_submenu_page(
            'shower-designer-pro',
            'General Settings',
            'Settings',
            'manage_options',
            'shower-designer-pro',
            [$this, 'render_dashboard']
        );
        
        add_submenu_page(
            'shower-designer-pro',
            'Pricing Configuration',
            'Pricing',
            'manage_options',
            'sdp-pricing',
            [$this, 'render_pricing']
        );
        
        add_submenu_page(
            'shower-designer-pro',
            'Layout Images',
            'Layouts',
            'manage_options',
            'sdp-layouts',
            [$this, 'render_layouts']
        );

        add_submenu_page(
            'shower-designer-pro',
            'Hardware Options',
            'Hardware',
            'manage_options',
            'sdp-hardware',
            [$this, 'render_hardware']
        );

        add_submenu_page(
            'shower-designer-pro',
            'Handle Options',
            'Handles',
            'manage_options',
            'sdp-handles',
            [$this, 'render_handles']
        );
        
        add_submenu_page(
            'shower-designer-pro',
            'AI Chatbot Settings',
            'AI Chatbot',
            'manage_options',
            'sdp-chatbot',
            [$this, 'render_chatbot']
        );
        
        add_submenu_page(
            'shower-designer-pro',
            'Knowledge Base',
            'Knowledge Base',
            'manage_options',
            'sdp-knowledge',
            [$this, 'render_knowledge']
        );

        add_submenu_page(
            'shower-designer-pro',
            'Debug Info',
            'Debug Info',
            'manage_options',
            'sdp-debug',
            [$this, 'render_debug']
        );
    }
    
    public function register_settings() {
        register_setting('sdp_settings_group', 'sdp_settings', [$this, 'sanitize_settings']);
        register_setting('sdp_pricing_group', 'sdp_pricing', [$this, 'sanitize_pricing']);
        register_setting('sdp_layouts_group', 'sdp_layout_options');
        register_setting('sdp_hardware_group', 'sdp_hardware_options');
        register_setting('sdp_handles_group', 'sdp_handle_options');
    }
    
    public function sanitize_settings($input) {
        $sanitized = [];
        $sanitized['company_name'] = sanitize_text_field($input['company_name'] ?? '');
        $sanitized['review_page_url'] = esc_url_raw($input['review_page_url'] ?? '');
        $sanitized['openai_api_key'] = sanitize_text_field($input['openai_api_key'] ?? '');
        $sanitized['openai_model'] = sanitize_text_field($input['openai_model'] ?? 'gpt-4o-mini');
        $sanitized['chatbot_name'] = sanitize_text_field($input['chatbot_name'] ?? '');
        $sanitized['chatbot_avatar'] = esc_url_raw($input['chatbot_avatar'] ?? '');
        $sanitized['welcome_message'] = sanitize_textarea_field($input['welcome_message'] ?? '');
        $sanitized['chatbot_personality'] = sanitize_textarea_field($input['chatbot_personality'] ?? '');
        $sanitized['archive_content'] = sanitize_textarea_field($input['archive_content'] ?? '');
        return $sanitized;
    }
    
    public function sanitize_pricing($input) {
        $sanitized = [];
        
        // Base prices
        if (!empty($input['base_prices'])) {
            foreach ($input['base_prices'] as $key => $value) {
                $sanitized['base_prices'][sanitize_key($key)] = floatval($value);
            }
        }
        
        $sanitized['price_per_sqft'] = floatval($input['price_per_sqft'] ?? 0);
        
        // Glass upcharges
        if (!empty($input['glass_upcharges'])) {
            foreach ($input['glass_upcharges'] as $key => $value) {
                $sanitized['glass_upcharges'][sanitize_key($key)] = floatval($value);
            }
        }
        
        // Hardware upcharges
        if (!empty($input['hardware_upcharges'])) {
            foreach ($input['hardware_upcharges'] as $key => $value) {
                $sanitized['hardware_upcharges'][sanitize_key($key)] = floatval($value);
            }
        }
        
        $sanitized['armor_coating'] = floatval($input['armor_coating'] ?? 0);
        $sanitized['steam_shower'] = floatval($input['steam_shower'] ?? 0);
        $sanitized['grid_finish'] = floatval($input['grid_finish'] ?? 0);
        
        return $sanitized;
    }
    
    public function render_dashboard() {
        $settings = get_option('sdp_settings', []);
        ?>
        <div class="wrap sdp-admin">
            <h1><span class="dashicons dashicons-admin-customizer"></span> Shower Designer Pro</h1>
            
            <div class="sdp-admin-header">
                <p>Configure your 3D shower designer with AI-powered guidance.</p>
                <p><strong>Shortcode:</strong> <code>[shower_designer]</code></p>
            </div>
            
            <form method="post" action="options.php">
                <?php settings_fields('sdp_settings_group'); ?>
                
                <div class="sdp-settings-section">
                    <h2>General Settings</h2>
                    
                    <table class="form-table">
                        <tr>
                            <th><label for="company_name">Company Name</label></th>
                            <td>
                                <input type="text" id="company_name" name="sdp_settings[company_name]" 
                                       value="<?php echo esc_attr($settings['company_name'] ?? ''); ?>" class="regular-text">
                            </td>
                        </tr>
                        <tr>
                            <th><label for="review_page_url">Quote Review Page URL</label></th>
                            <td>
                                <input type="url" id="review_page_url" name="sdp_settings[review_page_url]" 
                                       value="<?php echo esc_url($settings['review_page_url'] ?? ''); ?>" class="large-text">
                                <p class="description">Go High Level form page URL. Parameters will be appended automatically.</p>
                            </td>
                        </tr>
                    </table>
                </div>
                
                <?php submit_button('Save Settings'); ?>
            </form>
        </div>
        <?php
    }
    
    public function render_pricing() {
        $pricing = get_option('sdp_pricing', []);
        $layouts = [
            'inline' => 'Single Door',
            'doorPanel' => 'Door + Panel',
            'corner' => '90° Corner',
            'cornerDouble' => '90° Hinge',
            'neoAngle' => 'Neo Angle',
            'walkIn' => 'Walk-In',
            'slider' => 'Barn Door',
            'curved' => 'Curved',
        ];
        ?>
        <div class="wrap sdp-admin">
            <h1><span class="dashicons dashicons-money-alt"></span> Pricing Configuration</h1>
            
            <form method="post" action="options.php">
                <?php settings_fields('sdp_pricing_group'); ?>
                
                <div class="sdp-settings-section">
                    <h2>Base Prices by Layout Type</h2>
                    <table class="form-table">
                        <?php foreach ($layouts as $id => $name) : ?>
                        <tr>
                            <th><label><?php echo esc_html($name); ?></label></th>
                            <td>
                                <span class="sdp-price-prefix">$</span>
                                <input type="number" step="0.01" name="sdp_pricing[base_prices][<?php echo esc_attr($id); ?>]" 
                                       value="<?php echo esc_attr($pricing['base_prices'][$id] ?? 0); ?>" class="small-text">
                            </td>
                        </tr>
                        <?php endforeach; ?>
                    </table>
                </div>
                
                <div class="sdp-settings-section">
                    <h2>Size-Based Pricing</h2>
                    <table class="form-table">
                        <tr>
                            <th><label>Price per Square Foot</label></th>
                            <td>
                                <span class="sdp-price-prefix">$</span>
                                <input type="number" step="0.01" name="sdp_pricing[price_per_sqft]" 
                                       value="<?php echo esc_attr($pricing['price_per_sqft'] ?? 45); ?>" class="small-text">
                                <p class="description">Additional cost per sq ft based on dimensions</p>
                            </td>
                        </tr>
                    </table>
                </div>
                
                <div class="sdp-settings-section">
                    <h2>Glass Type Upcharges</h2>
                    <table class="form-table">
                        <tr><th>Clear</th><td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[glass_upcharges][clear]" value="<?php echo esc_attr($pricing['glass_upcharges']['clear'] ?? 0); ?>" class="small-text"></td></tr>
                        <tr><th>Starphire</th><td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[glass_upcharges][starphire]" value="<?php echo esc_attr($pricing['glass_upcharges']['starphire'] ?? 150); ?>" class="small-text"></td></tr>
                        <tr><th>Frosted</th><td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[glass_upcharges][frosted]" value="<?php echo esc_attr($pricing['glass_upcharges']['frosted'] ?? 100); ?>" class="small-text"></td></tr>
                        <tr><th>Gray Tint</th><td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[glass_upcharges][gray]" value="<?php echo esc_attr($pricing['glass_upcharges']['gray'] ?? 75); ?>" class="small-text"></td></tr>
                        <tr><th>Bronze Tint</th><td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[glass_upcharges][bronze]" value="<?php echo esc_attr($pricing['glass_upcharges']['bronze'] ?? 75); ?>" class="small-text"></td></tr>
                    </table>
                </div>
                
                <div class="sdp-settings-section">
                    <h2>Additional Options</h2>
                    <table class="form-table">
                        <tr>
                            <th>Armor Coating</th>
                            <td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[armor_coating]" value="<?php echo esc_attr($pricing['armor_coating'] ?? 200); ?>" class="small-text"></td>
                        </tr>
                        <tr>
                            <th>Steam Shower Upgrade</th>
                            <td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[steam_shower]" value="<?php echo esc_attr($pricing['steam_shower'] ?? 300); ?>" class="small-text"></td>
                        </tr>
                        <tr>
                            <th>Grid Finish</th>
                            <td><span class="sdp-price-prefix">$</span><input type="number" step="0.01" name="sdp_pricing[grid_finish]" value="<?php echo esc_attr($pricing['grid_finish'] ?? 200); ?>" class="small-text"></td>
                        </tr>
                    </table>
                </div>
                
                <?php submit_button('Save Pricing'); ?>
            </form>
        </div>
        <?php
    }
    
    public function render_hardware() {
        $plugin = ShowerDesignerPro::get_instance();
        $hardware = $plugin->get_hardware_options();
        ?>
        <div class="wrap sdp-admin">
            <h1><span class="dashicons dashicons-admin-appearance"></span> Hardware Finish Options</h1>
            <p class="description">Upload images for each hardware finish. These options are preset and cannot be removed.</p>

            <form method="post" action="options.php" enctype="multipart/form-data">
                <?php settings_fields('sdp_hardware_group'); ?>

                <div class="sdp-options-grid" id="hardware-options">
                    <?php foreach ($hardware as $index => $item) : ?>
                    <div class="sdp-option-card" data-index="<?php echo $index; ?>">
                        <div class="sdp-option-image">
                            <?php if (!empty($item['image'])) : ?>
                                <img src="<?php echo esc_url($item['image']); ?>" alt="<?php echo esc_attr($item['name']); ?>">
                            <?php else: ?>
                                <div class="sdp-placeholder-image" style="background-color: <?php echo esc_attr($item['color']); ?>"></div>
                            <?php endif; ?>
                            <button type="button" class="button sdp-upload-image">Upload Image</button>
                            <input type="hidden" name="sdp_hardware_options[<?php echo $index; ?>][id]" value="<?php echo esc_attr($item['id']); ?>">
                            <input type="hidden" name="sdp_hardware_options[<?php echo $index; ?>][image]" value="<?php echo esc_url($item['image'] ?? ''); ?>">
                        </div>
                        <div class="sdp-option-fields">
                            <h4><?php echo esc_html($item['name']); ?></h4>
                            <p class="description">ID: <code><?php echo esc_html($item['id']); ?></code> | Color: <code><?php echo esc_html($item['color']); ?></code></p>
                        </div>
                    </div>
                    <?php endforeach; ?>
                </div>

                <?php submit_button('Save Images'); ?>
            </form>
        </div>
        <?php
    }
    
    public function render_handles() {
        $plugin = ShowerDesignerPro::get_instance();
        $handles = $plugin->get_handle_options();
        ?>
        <div class="wrap sdp-admin">
            <h1><span class="dashicons dashicons-admin-tools"></span> Handle Type Options</h1>
            <p class="description">Upload images for each handle type. These options are preset and cannot be removed.</p>

            <form method="post" action="options.php" enctype="multipart/form-data">
                <?php settings_fields('sdp_handles_group'); ?>

                <div class="sdp-options-grid" id="handle-options">
                    <?php foreach ($handles as $index => $item) : ?>
                    <div class="sdp-option-card" data-index="<?php echo $index; ?>">
                        <div class="sdp-option-image">
                            <?php if (!empty($item['image'])) : ?>
                                <img src="<?php echo esc_url($item['image']); ?>" alt="<?php echo esc_attr($item['name']); ?>">
                            <?php else: ?>
                                <div class="sdp-placeholder-image">No Image</div>
                            <?php endif; ?>
                            <button type="button" class="button sdp-upload-image">Upload Image</button>
                            <input type="hidden" name="sdp_handle_options[<?php echo $index; ?>][id]" value="<?php echo esc_attr($item['id']); ?>">
                            <input type="hidden" name="sdp_handle_options[<?php echo $index; ?>][image]" value="<?php echo esc_url($item['image'] ?? ''); ?>">
                        </div>
                        <div class="sdp-option-fields">
                            <h4><?php echo esc_html($item['name']); ?></h4>
                            <p class="description">ID: <code><?php echo esc_html($item['id']); ?></code></p>
                        </div>
                    </div>
                    <?php endforeach; ?>
                </div>

                <?php submit_button('Save Images'); ?>
            </form>
        </div>
        <?php
    }

    public function render_layouts() {
        $plugin = ShowerDesignerPro::get_instance();
        $layouts = $plugin->get_layout_options();
        ?>
        <div class="wrap sdp-admin">
            <h1><span class="dashicons dashicons-grid-view"></span> Layout Images</h1>
            <p class="description">Upload renderings or photos for each shower layout type. These will be displayed in the front-end selector to help customers visualize each style.</p>

            <form method="post" action="options.php" enctype="multipart/form-data">
                <?php settings_fields('sdp_layouts_group'); ?>

                <div class="sdp-options-grid" id="layout-options">
                    <?php foreach ($layouts as $index => $layout) : ?>
                    <div class="sdp-option-card" data-index="<?php echo $index; ?>">
                        <div class="sdp-option-image">
                            <?php if (!empty($layout['image'])) : ?>
                                <img src="<?php echo esc_url($layout['image']); ?>" alt="<?php echo esc_attr($layout['name']); ?>">
                            <?php else: ?>
                                <div class="sdp-placeholder-image">No Image</div>
                            <?php endif; ?>
                            <button type="button" class="button sdp-upload-image">Upload Image</button>
                            <input type="hidden" name="sdp_layout_options[<?php echo $index; ?>][id]" value="<?php echo esc_attr($layout['id']); ?>">
                            <input type="hidden" name="sdp_layout_options[<?php echo $index; ?>][image]" value="<?php echo esc_url($layout['image'] ?? ''); ?>">
                        </div>
                        <div class="sdp-option-fields">
                            <h4><?php echo esc_html($layout['name']); ?></h4>
                            <p class="description">
                                ID: <code><?php echo esc_html($layout['id']); ?></code> |
                                Type: <code><?php echo esc_html($layout['type']); ?></code><br>
                                <em><?php echo esc_html($layout['desc']); ?></em>
                            </p>
                        </div>
                    </div>
                    <?php endforeach; ?>
                </div>

                <?php submit_button('Save Layout Images'); ?>
            </form>
        </div>
        <?php
    }

    public function render_chatbot() {
        $settings = get_option('sdp_settings', []);
        ?>
        <div class="wrap sdp-admin">
            <h1><span class="dashicons dashicons-format-chat"></span> AI Chatbot Settings</h1>
            
            <form method="post" action="options.php">
                <?php settings_fields('sdp_settings_group'); ?>
                
                <!-- Preserve other settings -->
                <input type="hidden" name="sdp_settings[company_name]" value="<?php echo esc_attr($settings['company_name'] ?? ''); ?>">
                <input type="hidden" name="sdp_settings[review_page_url]" value="<?php echo esc_url($settings['review_page_url'] ?? ''); ?>">
                
                <div class="sdp-settings-section">
                    <h2>OpenAI Configuration</h2>
                    <table class="form-table">
                        <tr>
                            <th><label for="openai_api_key">OpenAI API Key</label></th>
                            <td>
                                <input type="password" id="openai_api_key" name="sdp_settings[openai_api_key]"
                                       value="<?php echo esc_attr($settings['openai_api_key'] ?? ''); ?>" class="large-text">
                                <p class="description">Your OpenAI API key for ChatGPT integration. <a href="https://platform.openai.com/api-keys" target="_blank">Get API Key</a></p>
                                <p>
                                    <button type="button" id="sdp-test-connection" class="button">Test Connection</button>
                                    <button type="button" id="sdp-fetch-models" class="button">Fetch Available Models</button>
                                    <span id="sdp-connection-status"></span>
                                </p>
                            </td>
                        </tr>
                        <tr>
                            <th><label for="openai_model">GPT Model</label></th>
                            <td>
                                <select id="openai_model" name="sdp_settings[openai_model]" class="regular-text">
                                    <option value="gpt-4o-mini" <?php selected($settings['openai_model'] ?? 'gpt-4o-mini', 'gpt-4o-mini'); ?>>gpt-4o-mini (Recommended - Fast & Cheap)</option>
                                    <option value="gpt-4o" <?php selected($settings['openai_model'] ?? '', 'gpt-4o'); ?>>gpt-4o (More Capable)</option>
                                    <option value="gpt-4-turbo" <?php selected($settings['openai_model'] ?? '', 'gpt-4-turbo'); ?>>gpt-4-turbo</option>
                                    <option value="gpt-3.5-turbo" <?php selected($settings['openai_model'] ?? '', 'gpt-3.5-turbo'); ?>>gpt-3.5-turbo (Legacy)</option>
                                </select>
                                <p class="description">Select which GPT model to use for chat responses. Click "Fetch Available Models" to see all models your API key can access.</p>
                                <div id="sdp-models-list" style="margin-top: 10px;"></div>
                            </td>
                        </tr>
                    </table>

                    <!-- Debug Panel -->
                    <div id="sdp-debug-panel" style="margin-top: 20px; padding: 15px; background: #f5f5f5; border-left: 4px solid #2271b1; display: none;">
                        <h3 style="margin-top: 0;">Debug Information</h3>
                        <pre id="sdp-debug-output" style="background: white; padding: 10px; overflow-x: auto; max-height: 400px;"></pre>
                    </div>
                </div>
                
                <div class="sdp-settings-section">
                    <h2>Chatbot Personality</h2>
                    <table class="form-table">
                        <tr>
                            <th><label for="chatbot_name">Assistant Name</label></th>
                            <td>
                                <input type="text" id="chatbot_name" name="sdp_settings[chatbot_name]" 
                                       value="<?php echo esc_attr($settings['chatbot_name'] ?? 'ShowerPro Assistant'); ?>" class="regular-text">
                            </td>
                        </tr>
                        <tr>
                            <th><label for="chatbot_avatar">Avatar Image</label></th>
                            <td>
                                <div class="sdp-avatar-preview">
                                    <?php if (!empty($settings['chatbot_avatar'])) : ?>
                                        <img src="<?php echo esc_url($settings['chatbot_avatar']); ?>" id="avatar-preview">
                                    <?php endif; ?>
                                </div>
                                <input type="hidden" id="chatbot_avatar" name="sdp_settings[chatbot_avatar]" 
                                       value="<?php echo esc_url($settings['chatbot_avatar'] ?? ''); ?>">
                                <button type="button" class="button" id="upload-avatar">Upload Avatar</button>
                            </td>
                        </tr>
                        <tr>
                            <th><label for="welcome_message">Welcome Message</label></th>
                            <td>
                                <textarea id="welcome_message" name="sdp_settings[welcome_message]" 
                                          rows="3" class="large-text"><?php echo esc_textarea($settings['welcome_message'] ?? ''); ?></textarea>
                            </td>
                        </tr>
                        <tr>
                            <th><label for="chatbot_personality">Personality Prompt</label></th>
                            <td>
                                <textarea id="chatbot_personality" name="sdp_settings[chatbot_personality]"
                                          rows="6" class="large-text"><?php echo esc_textarea($settings['chatbot_personality'] ?? $this->get_default_personality()); ?></textarea>
                                <p class="description">Define how the AI assistant should behave and respond. This adds to the base expert prompt.</p>
                            </td>
                        </tr>
                        <tr>
                            <th><label for="archive_content">Company & Process Archive</label></th>
                            <td>
                                <textarea id="archive_content" name="sdp_settings[archive_content]"
                                          rows="12" class="large-text" placeholder="Paste company information, shower buying process details, policies, unique selling points, etc."><?php echo esc_textarea($settings['archive_content'] ?? ''); ?></textarea>
                                <p class="description">Add any content about your company, shower door buying process, installation details, warranties, or other context that will help the AI provide better answers. This is added to the AI's knowledge base for every conversation.</p>
                            </td>
                        </tr>
                    </table>
                </div>

                <?php submit_button('Save Chatbot Settings'); ?>
            </form>
        </div>
        <?php
    }
    
    public function render_knowledge() {
        global $wpdb;
        $table_name = $wpdb->prefix . 'sdp_knowledge_base';
        
        // Handle form submissions
        if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['sdp_kb_action'])) {
            check_admin_referer('sdp_knowledge_base');
            
            if ($_POST['sdp_kb_action'] === 'add') {
                $wpdb->insert($table_name, [
                    'category' => sanitize_text_field($_POST['category']),
                    'question' => sanitize_textarea_field($_POST['question']),
                    'answer' => sanitize_textarea_field($_POST['answer']),
                    'keywords' => sanitize_text_field($_POST['keywords']),
                ]);
            } elseif ($_POST['sdp_kb_action'] === 'delete') {
                $wpdb->delete($table_name, ['id' => intval($_POST['entry_id'])]);
            }
        }
        
        $entries = $wpdb->get_results("SELECT * FROM $table_name ORDER BY category, id");
        $categories = $wpdb->get_col("SELECT DISTINCT category FROM $table_name");
        ?>
        <div class="wrap sdp-admin">
            <h1><span class="dashicons dashicons-book"></span> Knowledge Base</h1>
            <p>Add Q&A entries to train the chatbot on shower-specific knowledge.</p>
            
            <div class="sdp-kb-add-form">
                <h2>Add New Entry</h2>
                <form method="post">
                    <?php wp_nonce_field('sdp_knowledge_base'); ?>
                    <input type="hidden" name="sdp_kb_action" value="add">
                    
                    <table class="form-table">
                        <tr>
                            <th><label>Category</label></th>
                            <td>
                                <input type="text" name="category" list="kb-categories" class="regular-text" required>
                                <datalist id="kb-categories">
                                    <?php foreach ($categories as $cat) : ?>
                                        <option value="<?php echo esc_attr($cat); ?>">
                                    <?php endforeach; ?>
                                    <option value="General">
                                    <option value="Glass Types">
                                    <option value="Hardware">
                                    <option value="Installation">
                                    <option value="Pricing">
                                    <option value="Maintenance">
                                </datalist>
                            </td>
                        </tr>
                        <tr>
                            <th><label>Question/Topic</label></th>
                            <td><input type="text" name="question" class="large-text" required></td>
                        </tr>
                        <tr>
                            <th><label>Answer</label></th>
                            <td><textarea name="answer" rows="4" class="large-text" required></textarea></td>
                        </tr>
                        <tr>
                            <th><label>Keywords</label></th>
                            <td>
                                <input type="text" name="keywords" class="large-text">
                                <p class="description">Comma-separated keywords for better matching</p>
                            </td>
                        </tr>
                    </table>
                    
                    <?php submit_button('Add Entry', 'primary', 'submit', false); ?>
                </form>
            </div>
            
            <div class="sdp-kb-entries">
                <h2>Existing Entries</h2>
                <table class="wp-list-table widefat fixed striped">
                    <thead>
                        <tr>
                            <th style="width: 100px;">Category</th>
                            <th style="width: 200px;">Question</th>
                            <th>Answer</th>
                            <th style="width: 100px;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (empty($entries)) : ?>
                            <tr><td colspan="4">No entries yet. Add your first knowledge base entry above.</td></tr>
                        <?php else : ?>
                            <?php foreach ($entries as $entry) : ?>
                            <tr>
                                <td><span class="sdp-kb-category"><?php echo esc_html($entry->category); ?></span></td>
                                <td><?php echo esc_html($entry->question); ?></td>
                                <td><?php echo esc_html(wp_trim_words($entry->answer, 20)); ?></td>
                                <td>
                                    <form method="post" style="display: inline;">
                                        <?php wp_nonce_field('sdp_knowledge_base'); ?>
                                        <input type="hidden" name="sdp_kb_action" value="delete">
                                        <input type="hidden" name="entry_id" value="<?php echo $entry->id; ?>">
                                        <button type="submit" class="button button-small" onclick="return confirm('Delete this entry?')">Delete</button>
                                    </form>
                                </td>
                            </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
        <?php
    }
    
    private function get_default_personality() {
        return "You are a friendly and knowledgeable shower design consultant for {company_name}. Your role is to:

1. Guide customers through designing their perfect frameless glass shower enclosure
2. Explain the benefits of different glass types, hardware finishes, and layout options
3. Help estimate dimensions from photos when uploaded
4. Provide ballpark pricing based on selections
5. Answer questions about installation, maintenance, and our products
6. Be enthusiastic but not pushy - focus on helping customers find the best solution for their needs

Always be helpful, professional, and encouraging. Use simple language and avoid jargon unless explaining technical terms.";
    }

    public function render_debug() {
        ?>
        <div class="wrap">
            <h1>Debug Information</h1>

            <h2>Settings Data</h2>
            <?php
            $settings = get_option('sdp_settings', []);
            echo '<pre>';
            print_r($settings);
            echo '</pre>';
            ?>

            <h2>API Key Status</h2>
            <?php
            if (isset($settings['openai_api_key']) && !empty($settings['openai_api_key'])) {
                echo '<p style="color: green;">✅ API Key is SET</p>';
                echo '<p>Length: ' . strlen($settings['openai_api_key']) . ' characters</p>';
                echo '<p>First 10 chars: ' . esc_html(substr($settings['openai_api_key'], 0, 10)) . '...</p>';
            } else {
                echo '<p style="color: red;">❌ API Key is NOT SET or EMPTY</p>';
            }
            ?>

            <h2>Plugin Version</h2>
            <p>Defined Version: <?php echo esc_html(SDP_VERSION); ?></p>

            <h2>Registered AJAX Handlers</h2>
            <?php
            global $wp_filter;
            if (isset($wp_filter['wp_ajax_sdp_chat'])) {
                echo '<p>✅ wp_ajax_sdp_chat is registered</p>';
                echo '<pre>';
                print_r($wp_filter['wp_ajax_sdp_chat']);
                echo '</pre>';
            } else {
                echo '<p style="color: red;">❌ wp_ajax_sdp_chat is NOT registered!</p>';
            }

            if (isset($wp_filter['wp_ajax_nopriv_sdp_chat'])) {
                echo '<p>✅ wp_ajax_nopriv_sdp_chat is registered</p>';
            } else {
                echo '<p style="color: red;">❌ wp_ajax_nopriv_sdp_chat is NOT registered!</p>';
            }
            ?>

            <h2>AJAX Handler Test</h2>
            <button type="button" id="test-chat-ajax" class="button">Test Chat AJAX</button>
            <div id="ajax-test-result"></div>

            <script>
            jQuery(document).ready(function($) {
                $('#test-chat-ajax').on('click', function() {
                    $('#ajax-test-result').html('Testing...');
                    $.ajax({
                        url: ajaxurl,
                        method: 'POST',
                        data: {
                            action: 'sdp_chat',
                            nonce: '<?php echo wp_create_nonce('sdp_nonce'); ?>',
                            message: 'test',
                            history: '[]'
                        },
                        success: function(response) {
                            $('#ajax-test-result').html('<pre>' + JSON.stringify(response, null, 2) + '</pre>');
                        },
                        error: function(xhr) {
                            $('#ajax-test-result').html('<pre>ERROR:\n' + xhr.responseText + '</pre>');
                        }
                    });
                });
            });
            </script>
        </div>
        <?php
    }
}

new SDP_Admin();
