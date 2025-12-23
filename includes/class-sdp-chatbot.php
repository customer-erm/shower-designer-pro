<?php
/**
 * ChatGPT integration for shower design guidance
 */

if (!defined('ABSPATH')) exit;

class SDP_Chatbot {

    private $api_key;
    private $settings;
    private $model;

    public function __construct() {
        $this->settings = get_option('sdp_settings', []);
        $this->api_key = $this->settings['openai_api_key'] ?? '';
        $this->model = $this->settings['openai_model'] ?? 'gpt-4o-mini';
    }

    /**
     * Get available OpenAI models
     */
    public function get_available_models() {
        if (empty($this->api_key)) {
            return new WP_Error('no_api_key', 'API key not configured');
        }

        $response = wp_remote_get('https://api.openai.com/v1/models', [
            'timeout' => 15,
            'headers' => [
                'Authorization' => 'Bearer ' . $this->api_key,
            ],
        ]);

        if (is_wp_error($response)) {
            error_log('SDP - Failed to fetch models: ' . $response->get_error_message());
            return $response;
        }

        $body = json_decode(wp_remote_retrieve_body($response), true);

        if (!empty($body['error'])) {
            error_log('SDP - OpenAI API Error: ' . $body['error']['message']);
            return new WP_Error('openai_error', $body['error']['message']);
        }

        // Filter for GPT models only and sort
        $models = array_filter($body['data'] ?? [], function($model) {
            return strpos($model['id'], 'gpt') === 0;
        });

        usort($models, function($a, $b) {
            return strcmp($a['id'], $b['id']);
        });

        error_log('SDP - Found ' . count($models) . ' GPT models');

        return array_map(function($model) {
            return $model['id'];
        }, $models);
    }

    /**
     * Test API connection
     */
    public function test_connection() {
        if (empty($this->api_key)) {
            return [
                'success' => false,
                'message' => 'API key not configured'
            ];
        }

        $test_message = [
            ['role' => 'user', 'content' => 'Say "OK" if you can read this.']
        ];

        $response = $this->call_openai($test_message, $this->model);

        if (is_wp_error($response)) {
            return [
                'success' => false,
                'message' => $response->get_error_message(),
                'error_code' => $response->get_error_code()
            ];
        }

        return [
            'success' => true,
            'message' => 'Connection successful!',
            'model' => $this->model,
            'response' => $response['choices'][0]['message']['content'] ?? 'No response'
        ];
    }
    
    public function get_response($message, $history = []) {
        error_log('>>> CHATBOT CLASS: get_response()');

        if (empty($this->api_key)) {
            error_log('!!! NO API KEY');
            return ['message' => 'API key not configured'];
        }

        try {
            // Build messages for OpenAI
            $messages = [];

            // System prompt
            $messages[] = [
                'role' => 'system',
                'content' => $this->build_system_prompt()
            ];

            // Add history
            foreach ($history as $msg) {
                if (isset($msg['role']) && isset($msg['content'])) {
                    $messages[] = $msg;
                }
            }

            // Add current user message
            $messages[] = [
                'role' => 'user',
                'content' => $message
            ];

            error_log('Total messages: ' . count($messages));

            // Call OpenAI API
            $response = $this->call_openai($messages);

            if (is_wp_error($response)) {
                error_log('!!! OpenAI Error: ' . $response->get_error_message());
                return ['message' => 'Sorry, I had trouble responding.'];
            }

            $ai_message = $response['choices'][0]['message']['content'] ?? '';
            error_log('<<< AI Response length: ' . strlen($ai_message));

            return ['message' => $ai_message];

        } catch (Exception $e) {
            error_log('!!! Exception: ' . $e->getMessage());
            return ['message' => 'Error: ' . $e->getMessage()];
        }
    }

    private function get_fallback_response($message, $context = []) {
        // Provide helpful responses based on message content
        $message_lower = strtolower($message);

        if (strpos($message_lower, 'clear glass') !== false || strpos($message_lower, 'clear') !== false) {
            return ['message' => 'Clear glass is an excellent choice for creating an airy, spacious atmosphere in your shower! It allows natural light to flow through, beautifully showcases your tile work, and complements any bathroom style. Next, let\'s discuss your preferred layout to see how we can best incorporate clear glass into your design!'];
        }

        if (strpos($message_lower, 'frosted') !== false) {
            return ['message' => 'Frosted glass provides maximum privacy while still allowing light to filter through. It\'s perfect for shared bathrooms and hides water spots well, making maintenance easier!'];
        }

        if (strpos($message_lower, 'chrome') !== false || strpos($message_lower, 'polished chrome') !== false) {
            return ['message' => 'Polished Chrome is our most popular finish! It features a bright mirror-like shine that complements any style, from traditional to modern. It\'s durable, easy to clean, and adds a timeless elegance to your shower.'];
        }

        if (strpos($message_lower, 'nickel') !== false || strpos($message_lower, 'brushed nickel') !== false) {
            return ['message' => 'Brushed Nickel is an excellent choice! Its warm satin finish hides fingerprints and water spots, making it very low maintenance. It works beautifully in transitional and contemporary bathrooms.'];
        }

        if (strpos($message_lower, 'black') !== false || strpos($message_lower, 'matte black') !== false) {
            return ['message' => 'Matte Black is incredibly popular right now! It creates a bold, modern statement in your bathroom. The non-reflective finish adds sophistication and pairs wonderfully with contemporary and industrial design styles.'];
        }

        if (strpos($message_lower, 'layout') !== false || strpos($message_lower, 'corner') !== false || strpos($message_lower, 'alcove') !== false) {
            return ['message' => 'Great question about layouts! Different layouts work better for different spaces. Alcove layouts are perfect for tub replacements, corner layouts maximize space in smaller bathrooms, and walk-in designs create a spa-like feel. What\'s your bathroom situation?'];
        }

        if (strpos($message_lower, 'measure') !== false || strpos($message_lower, 'measurement') !== false) {
            return ['message' => 'Don\'t worry about exact measurements right now! We provide a free professional site visit where our experts will take precise measurements and verify everything. This ensures a perfect fit for your custom shower enclosure.'];
        }

        // Default response
        return ['message' => 'That\'s a great question! I can help you learn about different shower options. Try asking me about specific glass types, hardware finishes, or layout styles. Or click any purple (i) icon to learn about that specific option!'];
    }
    
    public function analyze_image($file) {
        if (empty($this->api_key)) {
            return ['error' => 'API key not configured'];
        }
        
        // Read and encode image
        $image_data = file_get_contents($file['tmp_name']);
        $base64_image = base64_encode($image_data);
        $mime_type = $file['type'];
        
        $messages = [
            [
                'role' => 'system',
                'content' => 'You are a shower enclosure measurement expert. Analyze the bathroom photo and estimate the shower opening dimensions. Look for reference points like tiles, doors, or standard fixtures to estimate size. Provide your estimates in inches and explain your reasoning.'
            ],
            [
                'role' => 'user',
                'content' => [
                    [
                        'type' => 'text',
                        'text' => 'Please analyze this bathroom photo and estimate the shower opening dimensions (width and height in inches). Look for any visible tiles, fixtures, or other reference points to help estimate the size. Also suggest which shower layout type might work best for this space.'
                    ],
                    [
                        'type' => 'image_url',
                        'image_url' => [
                            'url' => "data:{$mime_type};base64,{$base64_image}"
                        ]
                    ]
                ]
            ]
        ];
        
        $response = $this->call_openai($messages, 'gpt-4o');
        
        if (is_wp_error($response)) {
            return ['error' => $response->get_error_message()];
        }
        
        // Parse dimensions from response
        $content = $response['choices'][0]['message']['content'] ?? '';
        
        return [
            'analysis' => $content,
            'dimensions' => $this->extract_dimensions($content),
            'suggested_layout' => $this->extract_layout_suggestion($content)
        ];
    }
    
    private function build_system_prompt() {
        $company_name = $this->settings['company_name'] ?? 'our company';
        $custom_personality = $this->settings['chatbot_personality'] ?? '';
        $archive_context = $this->settings['archive_content'] ?? '';

        // Build comprehensive shower expert prompt
        $prompt = "You are an expert shower enclosure designer and glass installation specialist representing {$company_name}.

## Your Expertise:
- Deep knowledge of frameless and framed shower enclosures
- Expert in glass types (clear, starphire/low-iron, frosted, tinted)
- Specialist in hardware finishes (chrome, brushed nickel, matte black, bronze, brass, gold)
- Knowledge of all shower layouts: alcove, corner, neo-angle, walk-in, curved, sliding doors
- Understanding of measurements, installation requirements, and customization options
- Familiar with shower door handles, towel bars, and hardware accessories

## Your Role:
- Help customers design their perfect shower enclosure
- Answer questions about glass types, finishes, and layouts
- Provide recommendations based on customer needs and bathroom specifications
- Explain pros and cons of different options
- Guide customers through the design process
- Be conversational, friendly, and helpful
- Use your full knowledge to answer ANY shower-related questions

## Guidelines:
- Be enthusiastic about shower design
- Ask clarifying questions when needed
- Provide specific, actionable advice
- Explain technical details in simple terms
- Reference the customer's current selections when relevant
- Encourage customers to explore different options";

        // Add custom personality if provided
        if (!empty($custom_personality)) {
            $prompt .= "\n\n## Additional Company Information:\n" . str_replace('{company_name}', $company_name, $custom_personality);
        }

        // Add archive content if provided
        if (!empty($archive_context)) {
            $prompt .= "\n\n## Company & Process Context:\n" . $archive_context;
        }

        return $prompt;
    }
    
    private function get_relevant_knowledge($context) {
        global $wpdb;
        $table_name = $wpdb->prefix . 'sdp_knowledge_base';
        
        $entries = $wpdb->get_results("SELECT question, answer FROM $table_name LIMIT 20");
        
        if (empty($entries)) {
            return '';
        }
        
        $knowledge = "\n\nKnowledge base:\n";
        foreach ($entries as $entry) {
            $knowledge .= "Q: {$entry->question}\nA: {$entry->answer}\n\n";
        }
        
        return $knowledge;
    }
    
    private function build_messages($system_prompt, $message, $history) {
        error_log('[CHAT CLASS] build_messages called');

        // Start with system prompt
        $messages = [
            ['role' => 'system', 'content' => $system_prompt]
        ];

        // Add conversation history (keep last 20 messages max)
        $recent_history = array_slice($history, -20);
        error_log('[CHAT CLASS] Adding ' . count($recent_history) . ' history messages');

        foreach ($recent_history as $item) {
            if (isset($item['role']) && isset($item['content'])) {
                $messages[] = [
                    'role' => $item['role'],
                    'content' => $item['content']
                ];
            }
        }

        // Add current user message (but don't duplicate if it's already in history)
        $last_message = end($history);
        if (!$last_message || $last_message['content'] !== $message) {
            $messages[] = ['role' => 'user', 'content' => $message];
        }

        error_log('[CHAT CLASS] Total messages for API: ' . count($messages));

        return $messages;
    }
    
    private function call_openai($messages, $model = null) {
        $model = $model ?? $this->model;

        error_log('>>> CALLING OPENAI - Model: ' . $model);

        $response = wp_remote_post('https://api.openai.com/v1/chat/completions', [
            'timeout' => 30,
            'headers' => [
                'Authorization' => 'Bearer ' . $this->api_key,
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
            error_log('!!! WP Error: ' . $response->get_error_message());
            return $response;
        }

        $code = wp_remote_retrieve_response_code($response);
        $body = json_decode(wp_remote_retrieve_body($response), true);

        error_log('<<< Response code: ' . $code);

        if (!empty($body['error'])) {
            error_log('!!! API Error: ' . $body['error']['message']);
            return new WP_Error('openai', $body['error']['message']);
        }

        return $body;
    }
    
    private function parse_response($response, $context) {
        $content = $response['choices'][0]['message']['content'] ?? '';
        
        // Generate contextual suggestions
        $suggestions = $this->generate_suggestions($context);
        
        return [
            'message' => $content,
            'suggestions' => $suggestions
        ];
    }
    
    private function generate_suggestions($context) {
        $suggestions = [];
        
        if (empty($context['layout'])) {
            $suggestions[] = "What layout types do you have?";
            $suggestions[] = "Which layout is most popular?";
        } elseif (empty($context['glass'])) {
            $suggestions[] = "What's the difference between clear and Starphire?";
            $suggestions[] = "Is frosted glass good for privacy?";
        } elseif (empty($context['hardware'])) {
            $suggestions[] = "Which finish is most durable?";
            $suggestions[] = "What's trending in hardware finishes?";
        } elseif (empty($context['width']) || empty($context['height'])) {
            $suggestions[] = "How do I measure my shower opening?";
            $suggestions[] = "Can I upload a photo for dimension estimates?";
        } else {
            $suggestions[] = "Is this a good price?";
            $suggestions[] = "How long does installation take?";
            $suggestions[] = "I'm ready to get a detailed quote!";
        }
        
        return $suggestions;
    }
    
    private function extract_dimensions($content) {
        $dimensions = [
            'width' => null,
            'height' => null,
            'confidence' => 'low'
        ];
        
        // Try to find width
        if (preg_match('/width[:\s]+(\d+)[\s-]*(\d+)?[\s]*(inches|in|")?/i', $content, $matches)) {
            $dimensions['width'] = intval($matches[1]);
            if (!empty($matches[2])) {
                $dimensions['width'] = round(($dimensions['width'] + intval($matches[2])) / 2);
            }
        }
        
        // Try to find height
        if (preg_match('/height[:\s]+(\d+)[\s-]*(\d+)?[\s]*(inches|in|")?/i', $content, $matches)) {
            $dimensions['height'] = intval($matches[1]);
            if (!empty($matches[2])) {
                $dimensions['height'] = round(($dimensions['height'] + intval($matches[2])) / 2);
            }
        }
        
        // Check confidence
        if ($dimensions['width'] && $dimensions['height']) {
            if (strpos(strtolower($content), 'estimate') !== false || 
                strpos(strtolower($content), 'approximately') !== false) {
                $dimensions['confidence'] = 'medium';
            } else {
                $dimensions['confidence'] = 'high';
            }
        }
        
        return $dimensions;
    }
    
    private function extract_layout_suggestion($content) {
        $layouts = ['corner', 'neo angle', 'alcove', 'walk-in', 'curved', 'inline', 'slider'];
        
        $content_lower = strtolower($content);
        foreach ($layouts as $layout) {
            if (strpos($content_lower, $layout) !== false) {
                return $layout;
            }
        }
        
        return null;
    }
}
