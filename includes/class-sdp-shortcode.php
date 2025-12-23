<?php
/**
 * Shortcode handler for shower designer
 */

if (!defined('ABSPATH')) exit;

class SDP_Shortcode {
    
    public function __construct() {
        add_shortcode('shower_designer', [$this, 'render']);
    }
    
    public function render($atts) {
        $atts = shortcode_atts([
            'theme' => 'dark',
            'show_price' => 'true',
            'show_chatbot' => 'true',
        ], $atts);
        
        $settings = get_option('sdp_settings', []);
        $pricing = get_option('sdp_pricing', []);
        
        ob_start();
        ?>

        <!-- Trigger Button -->
        <div class="sdp-trigger-container">
            <button id="sdp-open-designer" class="sdp-trigger-btn">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <path d="M9 3v18"/>
                    <path d="M9 9h12"/>
                    <path d="M9 15h12"/>
                </svg>
                <span>Open Shower Designer</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
            </button>
        </div>

        <!-- Fullscreen Designer Modal -->
        <div id="sdp-shower-designer" class="sdp-fullscreen-modal" style="display: none;"
             data-show-price="<?php echo esc_attr($atts['show_price']); ?>"
             data-show-chatbot="<?php echo esc_attr($atts['show_chatbot']); ?>">

            <!-- Close Button -->
            <button class="sdp-close-modal" id="sdp-close-designer">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
            </button>

            <!-- AI Agent - Alex -->
            <div id="sdp-ai-agent" class="sdp-ai-agent">
                <div class="sdp-agent-avatar">
                    <div class="sdp-agent-pulse"></div>
                    <div class="sdp-agent-icon">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                            <circle cx="9" cy="10" r="1" fill="white"/>
                            <circle cx="15" cy="10" r="1" fill="white"/>
                            <path d="M9 14s1 2 3 2 3-2 3-2"/>
                        </svg>
                    </div>
                </div>
                <div class="sdp-agent-speech">
                    <div class="sdp-agent-text">Hi! I'm Alex, your shower design expert. Let's create your perfect shower together!</div>
                </div>
            </div>

            <!-- Main Layout -->
            <div class="sdp-layout">

                <!-- Left: 3D Viewport (55%) -->
                <div class="sdp-viewport-wrapper">
                    <div class="sdp-header">
                        <div class="sdp-logo">
                            <h1>Shower<span>Designer</span></h1>
                            <span class="sdp-tagline">3D Configurator</span>
                        </div>
                        <div class="sdp-price-display" id="sdp-price-display">
                            <span class="sdp-price-label">Estimated Price</span>
                            <span class="sdp-price-value" id="sdp-price-value">$1,450</span>
                        </div>
                    </div>

                    <div id="sdp-viewport" class="sdp-viewport"></div>

                    <!-- 3D Viewport Controls -->
                    <div class="sdp-3d-controls">
                        <div class="sdp-3d-control-card">
                            <h4>View Mode</h4>
                            <div class="sdp-view-mode-btns">
                                <button class="sdp-view-btn active" data-wall="wireframe">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <rect x="3" y="3" width="18" height="18"/>
                                        <line x1="3" y1="12" x2="21" y2="12"/>
                                        <line x1="12" y1="3" x2="12" y2="21"/>
                                    </svg>
                                    Wireframe
                                </button>
                                <button class="sdp-view-btn" data-wall="whiteTile">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                        <rect x="3" y="3" width="8" height="8" opacity="0.3"/>
                                        <rect x="13" y="3" width="8" height="8" opacity="0.5"/>
                                        <rect x="3" y="13" width="8" height="8" opacity="0.5"/>
                                        <rect x="13" y="13" width="8" height="8" opacity="0.3"/>
                                    </svg>
                                    Light Tile
                                </button>
                                <button class="sdp-view-btn" data-wall="darkTile">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                        <rect x="3" y="3" width="8" height="8" opacity="0.7"/>
                                        <rect x="13" y="3" width="8" height="8" opacity="0.9"/>
                                        <rect x="3" y="13" width="8" height="8" opacity="0.9"/>
                                        <rect x="13" y="13" width="8" height="8" opacity="0.7"/>
                                    </svg>
                                    Dark Tile
                                </button>
                            </div>
                        </div>

                        <div class="sdp-3d-control-card">
                            <h4>Lighting</h4>
                            <div class="sdp-slider-control">
                                <label>Brightness</label>
                                <input type="range" id="sdp-lighting" min="0.3" max="2.0" step="0.1" value="2.0">
                            </div>
                        </div>

                        <div class="sdp-3d-control-card">
                            <h4>Camera</h4>
                            <div class="sdp-slider-control">
                                <label>Field of View</label>
                                <input type="range" id="sdp-fov" min="30" max="75" step="5" value="50">
                            </div>
                            <button class="sdp-reset-btn" id="sdp-reset-view">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
                                </svg>
                                Reset View
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Right: Multi-Step Wizard (45%) -->
                <div class="sdp-wizard">

                    <!-- Step Progress Indicator -->
                    <div class="sdp-wizard-progress">
                        <div class="sdp-progress-step active" data-step="1">
                            <span class="sdp-progress-num">1</span>
                            <span class="sdp-progress-label">Layout</span>
                        </div>
                        <div class="sdp-progress-step" data-step="2">
                            <span class="sdp-progress-num">2</span>
                            <span class="sdp-progress-label">Glass</span>
                        </div>
                        <div class="sdp-progress-step" data-step="3">
                            <span class="sdp-progress-num">3</span>
                            <span class="sdp-progress-label">Hardware</span>
                        </div>
                        <div class="sdp-progress-step" data-step="4">
                            <span class="sdp-progress-num">4</span>
                            <span class="sdp-progress-label">Options</span>
                        </div>
                        <div class="sdp-progress-step" data-step="5">
                            <span class="sdp-progress-num">5</span>
                            <span class="sdp-progress-label">Dimensions</span>
                        </div>
                        <div class="sdp-progress-step" data-step="6">
                            <span class="sdp-progress-num">6</span>
                            <span class="sdp-progress-label">Review</span>
                        </div>
                    </div>

                    <!-- Wizard Steps Container -->
                    <div class="sdp-wizard-steps">

                        <!-- Step 1: Layout -->
                        <div class="sdp-wizard-step active" data-step="1">
                            <div class="sdp-step-header">
                                <h2>Choose Your Shower Layout</h2>
                                <p class="sdp-step-desc">Select the configuration that best fits your bathroom space</p>
                            </div>
                            <div class="sdp-step-content">
                                <div class="sdp-layout-grid" id="sdp-layout-grid"></div>
                            </div>
                            <div class="sdp-step-education">
                                <h4>💡 What You'll Learn</h4>
                                <ul>
                                    <li>How to measure your shower opening</li>
                                    <li>Which layouts work best for your space</li>
                                    <li>Professional installation requirements</li>
                                </ul>
                            </div>
                        </div>


                        <!-- Step 2: Glass -->
                        <div class="sdp-wizard-step" data-step="2">
                            <div class="sdp-step-header">
                                <h2>Select Your Glass Type</h2>
                                <p class="sdp-step-desc">Choose the perfect balance of clarity, privacy, and style</p>
                            </div>
                            <div class="sdp-step-content">
                                <div class="sdp-option-grid" id="sdp-glass-grid"></div>
                            </div>
                            <div class="sdp-step-education">
                                <h4>🔍 Installation Process</h4>
                                <ul>
                                    <li><strong>Step 1:</strong> Precise measurement and template creation</li>
                                    <li><strong>Step 2:</strong> Custom glass fabrication (7-10 days)</li>
                                    <li><strong>Step 3:</strong> Professional installation (4-6 hours)</li>
                                </ul>
                            </div>
                        </div>


                        <!-- Step 3: Hardware -->
                        <div class="sdp-wizard-step" data-step="3">
                            <div class="sdp-step-header">
                                <h2>Choose Hardware Finish</h2>
                                <p class="sdp-step-desc">Match your bathroom fixtures with premium finishes</p>
                            </div>
                            <div class="sdp-step-content">
                                <h3 class="sdp-subsection-title">Metal Finish</h3>
                                <div class="sdp-hardware-grid" id="sdp-hardware-grid"></div>

                                <h3 class="sdp-subsection-title">Handle Style</h3>
                                <div class="sdp-handle-grid" id="sdp-handle-grid"></div>
                            </div>
                            <div class="sdp-step-education">
                                <h4>🛠️ Installation Details</h4>
                                <ul>
                                    <li><strong>Hardware:</strong> All mounting brackets included</li>
                                    <li><strong>Hinges:</strong> Self-closing premium hinges</li>
                                    <li><strong>Sealing:</strong> Professional waterproofing guaranteed</li>
                                </ul>
                            </div>
                        </div>


                        <!-- Step 4: Options -->
                        <div class="sdp-wizard-step" data-step="4">
                            <div class="sdp-step-header">
                                <h2>Premium Upgrades</h2>
                                <p class="sdp-step-desc">Enhance your shower with optional features</p>
                            </div>
                            <div class="sdp-step-content">
                                <div class="sdp-options-list">
                                    <label class="sdp-checkbox">
                                        <input type="checkbox" id="sdp-armor-coating">
                                        <span class="sdp-checkbox-label">
                                            <strong>Armor Coating <span class="sdp-info-icon" data-type="option" data-id="armorCoating">i</span></strong>
                                            <small>Easy-clean protective coating</small>
                                        </span>
                                        <span class="sdp-option-price">+$<?php echo esc_html($pricing['armor_coating'] ?? 200); ?></span>
                                    </label>

                                    <label class="sdp-checkbox">
                                        <input type="checkbox" id="sdp-steam-shower">
                                        <span class="sdp-checkbox-label">
                                            <strong>Steam Shower Ready <span class="sdp-info-icon" data-type="option" data-id="steamShower">i</span></strong>
                                            <small>Extended panels for steam containment</small>
                                        </span>
                                        <span class="sdp-option-price">+$<?php echo esc_html($pricing['steam_shower'] ?? 300); ?></span>
                                    </label>

                                    <label class="sdp-checkbox">
                                        <input type="checkbox" id="sdp-grid-finish">
                                        <span class="sdp-checkbox-label">
                                            <strong>Grid Frame <span class="sdp-info-icon" data-type="option" data-id="gridFinish">i</span></strong>
                                            <small>Black grid pattern overlay</small>
                                        </span>
                                        <span class="sdp-option-price">+$<?php echo esc_html($pricing['grid_finish'] ?? 200); ?></span>
                                    </label>
                                </div>
                            </div>
                            <div class="sdp-step-education">
                                <h4>✨ Why Upgrade?</h4>
                                <ul>
                                    <li><strong>Armor Coating:</strong> Reduces cleaning time by 80%</li>
                                    <li><strong>Steam Ready:</strong> Increases home value significantly</li>
                                    <li><strong>Grid Frame:</strong> Modern industrial aesthetic</li>
                                </ul>
                            </div>
                        </div>


                        <!-- Step 5: Dimensions -->
                        <div class="sdp-wizard-step" data-step="5">
                            <div class="sdp-step-header">
                                <h2>Enter Your Measurements</h2>
                                <p class="sdp-step-desc">Provide exact dimensions for a perfect fit</p>
                            </div>
                            <div class="sdp-step-content">
                                <!-- Dynamic dimension inputs based on layout -->
                                <div class="sdp-dimension-inputs" id="sdp-dimension-inputs">
                                <!-- For alcove layouts: single wall -->
                                <div class="sdp-dimension-group sdp-alcove-dims" style="display: none;">
                                    <div class="sdp-input-group">
                                        <label for="sdp-width">
                                            <strong>Opening Width</strong>
                                            <small>Wall to wall measurement</small>
                                        </label>
                                        <div class="sdp-input-with-unit">
                                            <input type="number" id="sdp-width" min="24" max="120" value="48" step="0.5">
                                            <span class="sdp-unit">inches</span>
                                        </div>
                                    </div>
                                    <div class="sdp-input-group">
                                        <label for="sdp-height">
                                            <strong>Glass Height</strong>
                                            <small>Floor to desired top</small>
                                        </label>
                                        <div class="sdp-input-with-unit">
                                            <input type="number" id="sdp-height" min="60" max="96" value="80" step="0.5">
                                            <span class="sdp-unit">inches</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- For corner layouts: two walls -->
                                <div class="sdp-dimension-group sdp-corner-dims" style="display: none;">
                                    <div class="sdp-input-group">
                                        <label for="sdp-width-corner">
                                            <strong>Wall A Width</strong>
                                            <small>First wall measurement</small>
                                        </label>
                                        <div class="sdp-input-with-unit">
                                            <input type="number" id="sdp-width-corner" min="24" max="120" value="48" step="0.5">
                                            <span class="sdp-unit">inches</span>
                                        </div>
                                    </div>
                                    <div class="sdp-input-group">
                                        <label for="sdp-depth-corner">
                                            <strong>Wall B Depth</strong>
                                            <small>Second wall measurement</small>
                                        </label>
                                        <div class="sdp-input-with-unit">
                                            <input type="number" id="sdp-depth-corner" min="24" max="120" value="48" step="0.5">
                                            <span class="sdp-unit">inches</span>
                                        </div>
                                    </div>
                                    <div class="sdp-input-group">
                                        <label for="sdp-height-corner">
                                            <strong>Glass Height</strong>
                                            <small>Floor to desired top</small>
                                        </label>
                                        <div class="sdp-input-with-unit">
                                            <input type="number" id="sdp-height-corner" min="60" max="96" value="80" step="0.5">
                                            <span class="sdp-unit">inches</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                                <div class="sdp-custom-needs-section">
                                    <h3 class="sdp-subsection-title">
                                        Custom Considerations
                                        <button class="sdp-guidance-link" data-question="I need help measuring my shower space. Can you guide me through what measurements I need?">Need Guidance?</button>
                                    </h3>

                                    <div class="sdp-custom-option">
                                        <label class="sdp-custom-checkbox">
                                            <input type="checkbox" id="sdp-has-knee-wall">
                                            <strong>Knee Wall / Pony Wall</strong>
                                            <small>Short wall extending from floor (common in tub-to-shower conversions)</small>
                                        </label>
                                    </div>

                                    <div class="sdp-knee-wall-options" id="sdp-knee-wall-options" style="display: none;">
                                        <label class="sdp-radio-group-label">Where is the knee wall located?</label>
                                        <div class="sdp-radio-group">
                                            <label class="sdp-radio">
                                                <input type="radio" name="knee-wall-position" value="left">
                                                <span>Left Side</span>
                                            </label>
                                            <label class="sdp-radio">
                                                <input type="radio" name="knee-wall-position" value="right">
                                                <span>Right Side</span>
                                            </label>
                                            <label class="sdp-radio">
                                                <input type="radio" name="knee-wall-position" value="both">
                                                <span>Both Sides</span>
                                            </label>
                                        </div>

                                        <div class="sdp-dimension-group" id="sdp-knee-wall-dims" style="display: none; margin-top: 15px;">
                                            <div class="sdp-input-group">
                                                <label for="sdp-knee-wall-height">
                                                    <strong>Knee Wall Height</strong>
                                                    <small>Floor to top of wall</small>
                                                </label>
                                                <div class="sdp-input-with-unit">
                                                    <input type="number" id="sdp-knee-wall-height" min="12" max="48" value="24" step="0.5">
                                                    <span class="sdp-unit">inches</span>
                                                </div>
                                            </div>
                                            <div class="sdp-input-group">
                                                <label for="sdp-knee-wall-width">
                                                    <strong>Knee Wall Width</strong>
                                                    <small>Length along shower opening</small>
                                                </label>
                                                <div class="sdp-input-with-unit">
                                                    <input type="number" id="sdp-knee-wall-width" min="6" max="60" value="12" step="0.5">
                                                    <span class="sdp-unit">inches</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="sdp-custom-option">
                                        <label class="sdp-custom-checkbox">
                                            <input type="checkbox" id="sdp-has-ceiling-slope">
                                            <strong>Sloped Ceiling</strong>
                                            <small>Angled or cathedral ceiling above shower</small>
                                        </label>
                                    </div>

                                    <div class="sdp-ceiling-slope-options" id="sdp-ceiling-slope-options" style="display: none;">
                                        <div class="sdp-input-group">
                                            <label for="sdp-ceiling-height-low">
                                                <strong>Lowest Ceiling Point</strong>
                                                <small>Shortest height above shower</small>
                                            </label>
                                            <div class="sdp-input-with-unit">
                                                <input type="number" id="sdp-ceiling-height-low" min="72" max="144" value="84" step="1">
                                                <span class="sdp-unit">inches</span>
                                            </div>
                                        </div>
                                        <div class="sdp-input-group">
                                            <label for="sdp-ceiling-height-high">
                                                <strong>Highest Ceiling Point</strong>
                                                <small>Tallest height above shower</small>
                                            </label>
                                            <div class="sdp-input-with-unit">
                                                <input type="number" id="sdp-ceiling-height-high" min="72" max="200" value="120" step="1">
                                                <span class="sdp-unit">inches</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="sdp-custom-option">
                                        <label class="sdp-custom-checkbox">
                                            <input type="checkbox" id="sdp-has-curb">
                                            <strong>Shower Curb / Step</strong>
                                            <small>Raised threshold at shower entrance</small>
                                        </label>
                                    </div>

                                    <div class="sdp-curb-options" id="sdp-curb-options" style="display: none;">
                                        <div class="sdp-input-group">
                                            <label for="sdp-curb-height">
                                                <strong>Curb Height</strong>
                                                <small>Floor to top of curb</small>
                                            </label>
                                            <div class="sdp-input-with-unit">
                                                <input type="number" id="sdp-curb-height" min="2" max="12" value="6" step="0.25">
                                                <span class="sdp-unit">inches</span>
                                            </div>
                                        </div>
                                    </div>

                                    <p class="sdp-dimension-note">
                                        <strong>Note:</strong> All measurements will be verified during our free in-home consultation.
                                        <button class="sdp-guidance-link" data-question="I have a unique shower space configuration. Can you help me figure out what measurements and details you need?">Unusual layout? Chat with us</button>
                                    </p>
                                </div>
                            </div>
                            <div class="sdp-step-education">
                                <h4>📐 Measuring Tips</h4>
                                <ul>
                                    <li>Measure at 3 different heights and use the smallest</li>
                                    <li>Account for tile thickness if not yet installed</li>
                                    <li>We'll verify all measurements during site visit</li>
                                </ul>
                            </div>
                        </div>

                        <!-- Step 6: Review & Quote -->
                        <div class="sdp-wizard-step" data-step="6">
                            <div class="sdp-step-header">
                                <h2>Review Your Custom Design</h2>
                                <p class="sdp-step-desc">Confirm your selections and get your free quote</p>
                            </div>
                            <div class="sdp-step-content">
                                <div class="sdp-review-summary" id="sdp-review-summary">
                                    <!-- Populated by JavaScript -->
                                </div>

                                <div class="sdp-timeline">
                                    <h4>📅 Your Project Timeline</h4>
                                    <div class="sdp-timeline-step">
                                        <strong>Week 1:</strong> Free in-home consultation & measurement
                                    </div>
                                    <div class="sdp-timeline-step">
                                        <strong>Week 2-3:</strong> Custom glass fabrication
                                    </div>
                                    <div class="sdp-timeline-step">
                                        <strong>Week 4:</strong> Professional installation (4-6 hours)
                                    </div>
                                </div>

                                <div class="sdp-final-cta">
                                    <div class="sdp-price-breakdown">
                                        <div class="sdp-price-row">
                                            <span>Base Configuration</span>
                                            <span id="sdp-base-price">$1,450</span>
                                        </div>
                                        <div class="sdp-price-row sdp-price-upgrades" id="sdp-upgrades-price" style="display: none;">
                                            <span>Premium Upgrades</span>
                                            <span id="sdp-upgrades-amount">$0</span>
                                        </div>
                                        <div class="sdp-price-row sdp-price-total">
                                            <span>Estimated Total</span>
                                            <span id="sdp-total-price">$1,450</span>
                                        </div>
                                    </div>

                                    <button class="sdp-cta-btn" id="sdp-get-quote">
                                        <span>Get Your Free Quote</span>
                                        <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>
                                    </button>
                                    <p class="sdp-cta-subtext">Professional measurement included • No obligation</p>
                                </div>
                            </div>
                        </div>

                    </div>

                    <!-- Wizard Navigation -->
                    <div class="sdp-wizard-nav">
                        <button class="sdp-wizard-btn sdp-btn-prev" id="sdp-prev-step" disabled>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M19 12H5M12 19l-7-7 7-7"/>
                            </svg>
                            Previous
                        </button>
                        <button class="sdp-wizard-btn sdp-btn-next" id="sdp-next-step">
                            Next
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M5 12h14M12 5l7 7-7 7"/>
                            </svg>
                        </button>
                    </div>

                </div>
                
            </div>
            
            <!-- Chatbot -->
            <?php if ($atts['show_chatbot'] === 'true' && !empty($settings['openai_api_key'])) : ?>
            <div class="sdp-chatbot" id="sdp-chatbot">
                <button class="sdp-chatbot-toggle" id="sdp-chatbot-toggle">
                    <img src="<?php echo esc_url($settings['chatbot_avatar'] ?? SDP_PLUGIN_URL . 'assets/images/avatar-default.svg'); ?>" 
                         alt="<?php echo esc_attr($settings['chatbot_name'] ?? 'Assistant'); ?>" 
                         class="sdp-chatbot-avatar">
                    <span class="sdp-chatbot-badge">?</span>
                </button>
                
                <div class="sdp-chatbot-panel" id="sdp-chatbot-panel">
                    <div class="sdp-chatbot-header">
                        <img src="<?php echo esc_url($settings['chatbot_avatar'] ?? SDP_PLUGIN_URL . 'assets/images/avatar-default.svg'); ?>" 
                             alt="" class="sdp-chatbot-header-avatar">
                        <div>
                            <h3><?php echo esc_html($settings['chatbot_name'] ?? 'ShowerPro Assistant'); ?></h3>
                            <span class="sdp-chatbot-status">Online</span>
                        </div>
                        <button class="sdp-chatbot-close" id="sdp-chatbot-close">&times;</button>
                    </div>
                    
                    <div class="sdp-chatbot-messages" id="sdp-chatbot-messages">
                        <div class="sdp-message sdp-message-bot">
                            <p><?php echo esc_html($settings['welcome_message'] ?? "Hi! I'm here to help you design your perfect shower. What questions do you have?"); ?></p>
                        </div>
                    </div>
                    
                    <div class="sdp-chatbot-suggestions" id="sdp-chatbot-suggestions">
                        <button class="sdp-suggestion-btn">What layout is best for me?</button>
                        <button class="sdp-suggestion-btn">Explain glass options</button>
                        <button class="sdp-suggestion-btn">How do I measure?</button>
                    </div>
                    
                    <div class="sdp-chatbot-input-area">
                        <input type="text" id="sdp-chatbot-input" placeholder="Type your question...">
                        <button id="sdp-chatbot-send">
                            <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                        </button>
                    </div>
                </div>
            </div>
            <?php endif; ?>
            
        </div>
        <?php
        return ob_get_clean();
    }
}

new SDP_Shortcode();
