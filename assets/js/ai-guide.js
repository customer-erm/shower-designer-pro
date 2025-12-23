/**
 * AI Guide - Revolutionary AI-Powered Sales Agent
 * Buyer's Guide + ChatGPT Integration
 */

(function($) {
    'use strict';

    // Tour steps - Synchronized with wizard
    const TOUR_STEPS = [
        {
            id: 'intro',
            wizardStep: 1,
            position: { left: '24px', bottom: '180px' },
            message: "Hi! I'm Alex, your shower design expert. I'll guide you through each step. Click me anytime to chat!",
            showActions: true,
            hideSkip: false
        },
        {
            id: '3d-navigation',
            wizardStep: 1,
            position: { left: '24px', bottom: '180px' },
            message: "First, let's explore the 3D view! Use your mouse wheel to zoom, click and drag to rotate. Try the view modes below!",
            showActions: true,
            hideSkip: false,
            highlight3DControls: true
        },
        {
            id: 'layout',
            wizardStep: 1,
            position: { left: '24px', bottom: '180px' },
            message: "Choose your shower layout. Hover the purple (i) icons to see details, or click the (i) to chat with me about that option!",
            showActions: true,
            hideSkip: false
        },
        {
            id: 'glass',
            wizardStep: 2,
            position: { left: '24px', bottom: '180px' },
            message: "Select your glass type. Click any (i) icon to open chat and ask me about that glass type!",
            showActions: true,
            hideSkip: false
        },
        {
            id: 'hardware',
            wizardStep: 3,
            position: { left: '24px', bottom: '180px' },
            message: "Choose your hardware finish. Click any (i) icon and I'll tell you all about that finish in the chat!",
            showActions: true,
            hideSkip: false
        },
        {
            id: 'options',
            wizardStep: 4,
            position: { left: '24px', bottom: '180px' },
            message: "Consider these premium upgrades. Click the (i) icons to chat with me about each upgrade's benefits!",
            showActions: true,
            hideSkip: false
        },
        {
            id: 'dimensions',
            wizardStep: 5,
            position: { left: '24px', bottom: '180px' },
            message: "Enter your measurements. Don't worry - we'll verify everything during our free professional site visit!",
            showActions: true,
            hideSkip: false
        },
        {
            id: 'review',
            wizardStep: 6,
            position: { left: '24px', bottom: '180px' },
            message: "Perfect! Review your custom design and get your free quote. Ready to transform your bathroom?",
            showActions: true,
            hideSkip: true
        }
    ];

    // Option details database
    const OPTION_DETAILS = {
        layouts: {
            inline: {
                title: "Single Door Alcove",
                pros: ["Space-efficient", "Budget-friendly", "Easy installation"],
                cons: ["Limited entry width"],
                bestFor: "Standard bathtub replacements, 48\"-60\" openings",
                startingPrice: "$950"
            },
            doorPanel: {
                title: "Door + Panel Alcove",
                pros: ["Wider entry", "Modern look", "Flexible sizing"],
                cons: ["More expensive than single door"],
                bestFor: "Larger alcove spaces, 60\"-72\" openings",
                startingPrice: "$1,250"
            },
            corner: {
                title: "90° Corner L-Shape",
                pros: ["Space-saving", "Two glass walls", "Elegant appearance"],
                cons: ["Requires corner location"],
                bestFor: "Corner installations, maximizing small bathrooms",
                startingPrice: "$1,450"
            },
            neoAngle: {
                title: "Neo Angle Diamond",
                pros: ["Unique design", "Space-efficient corners", "Luxury aesthetic"],
                cons: ["Higher cost", "Complex installation"],
                bestFor: "Corner showers with style focus",
                startingPrice: "$1,650"
            },
            walkIn: {
                title: "Walk-In Open Entry",
                pros: ["Accessible", "Spa-like feel", "No door maintenance"],
                cons: ["Requires larger space", "Water splash potential"],
                bestFor: "Modern bathrooms, accessibility needs",
                startingPrice: "$850"
            },
            slider: {
                title: "Barn Door Sliding",
                pros: ["No swing clearance", "Modern style", "Smooth operation"],
                cons: ["Track maintenance", "Higher price"],
                bestFor: "Tight bathrooms, contemporary design",
                startingPrice: "$1,550"
            },
            curved: {
                title: "Curved Radius",
                pros: ["Luxury appearance", "Spacious interior", "Unique design"],
                cons: ["Premium cost", "Complex fabrication"],
                bestFor: "High-end bathrooms, statement piece",
                startingPrice: "$2,200"
            }
        },
        glass: {
            clear: {
                title: "Clear Glass",
                description: "Maximum light transmission, showcases tile work",
                privacy: "Low",
                maintenance: "Shows water spots easily",
                bestFor: "Beautiful tile interiors, spacious bathrooms"
            },
            lowIron: {
                title: "Starphire Low-Iron",
                description: "Ultra-clear, no green tint, premium clarity",
                privacy: "Low",
                maintenance: "Shows water spots easily",
                bestFor: "High-end installations, true color rendering"
            },
            frosted: {
                title: "Frosted Glass",
                description: "Maximum privacy, diffused light",
                privacy: "High",
                maintenance: "Hides water spots well",
                bestFor: "Shared bathrooms, privacy preference"
            },
            gray: {
                title: "Gray Tint",
                description: "Modern aesthetic, moderate privacy",
                privacy: "Medium",
                maintenance: "Hides some water spots",
                bestFor: "Contemporary design, subtle privacy"
            },
            bronze: {
                title: "Bronze Tint",
                description: "Warm tone, vintage appeal",
                privacy: "Medium",
                maintenance: "Hides some water spots",
                bestFor: "Traditional bathrooms, warm color schemes"
            }
        },
        hardware: {
            polishedChrome: {
                title: "Polished Chrome",
                description: "Bright mirror finish, classic appearance",
                durability: "Excellent",
                maintenance: "Wipe clean, shows fingerprints",
                matches: "Any style, most popular choice"
            },
            brushedNickel: {
                title: "Brushed Nickel",
                description: "Warm satin finish, hides fingerprints",
                durability: "Excellent",
                maintenance: "Low maintenance",
                matches: "Transitional, contemporary styles"
            },
            matteBlack: {
                title: "Matte Black",
                description: "Bold modern statement, non-reflective",
                durability: "Very good",
                maintenance: "Wipe clean regularly",
                matches: "Modern, industrial design"
            },
            oilRubbedBronze: {
                title: "Oil Rubbed Bronze",
                description: "Dark antique finish, living patina",
                durability: "Good",
                maintenance: "Develops character over time",
                matches: "Traditional, rustic styles"
            },
            satinBrass: {
                title: "Satin Brass",
                description: "Warm gold tone, soft luster",
                durability: "Very good",
                maintenance: "Moderate care needed",
                matches: "Transitional, glam styles"
            },
            brushedGold: {
                title: "Brushed Gold",
                description: "Luxury finish, statement piece",
                durability: "Very good",
                maintenance: "Regular cleaning",
                matches: "High-end, luxury design"
            }
        }
    };

    let currentStep = 0;
    let tourActive = false;
    let chatOpen = false;
    let agentElement, speechElement, modalElement, chatPanel, detailPanel;
    let conversationHistory = [];

    function init() {
        // Open modal
        $('#sdp-open-designer').on('click', openModal);

        // Close modal
        $('#sdp-close-designer').on('click', closeModal);

        // ESC key closes modal or chat
        $(document).on('keydown', function(e) {
            if (e.key === 'Escape') {
                if (chatOpen) {
                    closeChat();
                } else if (modalElement && modalElement.is(':visible')) {
                    closeModal();
                }
            }
        });

        // Info icon clicks - REMOVED (handled in shower-designer.js)
    }

    function openModal() {
        modalElement = $('#sdp-shower-designer');
        agentElement = $('#sdp-ai-agent');
        speechElement = $('.sdp-agent-text');

        // Create chat panel if not exists
        if (!$('#sdp-chat-panel').length) {
            createChatPanel();
        }

        // Create detail panel if not exists
        if (!$('#sdp-detail-panel').length) {
            createDetailPanel();
        }

        chatPanel = $('#sdp-chat-panel');
        detailPanel = $('#sdp-detail-panel');

        // Show modal
        modalElement.fadeIn(400, function() {
            $('body').css('overflow', 'hidden');

            // Initialize 3D designer AFTER modal is visible
            if (typeof window.sdpInitDesigner === 'function') {
                window.sdpInitDesigner();
            }

            // Start tour after initialization
            setTimeout(startTour, 1500);
        });

        // Click agent avatar to toggle chat
        agentElement.find('.sdp-agent-avatar').off('click').on('click', toggleChat);

        // Wire up option clicks to show details
        wireOptionClicks();
    }

    function closeModal() {
        modalElement.fadeOut(400, function() {
            $('body').css('overflow', '');
            endTour();
            closeChat();
        });
    }

    function createChatPanel() {
        const chatHTML = `
            <div id="sdp-chat-panel" class="sdp-chat-panel">
                <div class="sdp-chat-header">
                    <div class="sdp-chat-avatar"></div>
                    <div>
                        <div class="sdp-chat-name">Alex - Design Expert</div>
                        <div class="sdp-chat-status">Online • AI-Powered</div>
                    </div>
                    <button class="sdp-chat-close" id="sdp-chat-close-btn">×</button>
                </div>
                <div class="sdp-chat-messages" id="sdp-chat-messages"></div>
                <div class="sdp-chat-suggestions" id="sdp-chat-suggestions">
                    <button class="sdp-suggestion">What layout is best for a small bathroom?</button>
                    <button class="sdp-suggestion">How do I measure my shower space?</button>
                    <button class="sdp-suggestion">What's the difference between glass types?</button>
                </div>
                <div class="sdp-chat-input-wrapper">
                    <input type="text" id="sdp-chat-input" placeholder="Ask me anything about showers..." />
                    <button id="sdp-chat-send">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        modalElement.append(chatHTML);

        // Wire up chat events
        $('#sdp-chat-close-btn').on('click', closeChat);
        $('#sdp-chat-send').on('click', sendChatMessage);
        $('#sdp-chat-input').on('keypress', function(e) {
            if (e.which === 13) sendChatMessage();
        });

        // Suggestion clicks
        $(document).on('click', '.sdp-suggestion', function() {
            const message = $(this).text();
            $('#sdp-chat-input').val(message);
            sendChatMessage();
        });
    }

    function createDetailPanel() {
        // Use existing persistent detail panel in template
        // No need to create, just reference it
        detailPanel = $('#sdp-selection-detail');
    }

    function toggleChat() {
        if (chatOpen) {
            closeChat();
        } else {
            openChat();
        }
    }

    function openChat() {
        chatOpen = true;
        chatPanel.addClass('active');
        agentElement.addClass('chat-mode');

        // Welcome message if first time
        if ($('#sdp-chat-messages').children().length === 0) {
            addChatMessage('agent', "Hi! I'm Alex, your AI shower design expert. Ask me anything about layouts, glass types, hardware finishes, measurements, or installation!");
        }

        $('#sdp-chat-input').focus();
    }

    function closeChat() {
        chatOpen = false;
        chatPanel.removeClass('active');
        agentElement.removeClass('chat-mode');
    }

    function addChatMessage(sender, message) {
        // Simple markdown parser for agent messages
        let formattedMessage = message;
        if (sender === 'agent') {
            formattedMessage = message
                // Bold
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                // Bullet lists
                .replace(/^- (.+)$/gm, '<li>$1</li>')
                // Wrap lists in ul
                .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
                // Line breaks
                .replace(/\n\n/g, '</p><p>')
                .replace(/\n/g, '<br>');

            // Wrap in p tags if not already wrapped
            if (!formattedMessage.startsWith('<ul>') && !formattedMessage.startsWith('<p>')) {
                formattedMessage = '<p>' + formattedMessage + '</p>';
            }
        }

        const messageHTML = `
            <div class="sdp-chat-message sdp-chat-${sender}">
                ${sender === 'agent' ? '<div class="sdp-msg-avatar"></div>' : ''}
                <div class="sdp-msg-bubble">${sender === 'agent' ? '' : formattedMessage}</div>
            </div>
        `;

        const $messagesContainer = $('#sdp-chat-messages');
        const $newMessage = $(messageHTML);
        $messagesContainer.append($newMessage);

        // Scroll to top of new message instead of bottom
        const messageTop = $newMessage[0].offsetTop;
        $messagesContainer.scrollTop(messageTop);

        // Apply typewriter effect for agent messages
        if (sender === 'agent') {
            typewriterEffect($newMessage.find('.sdp-msg-bubble'), formattedMessage);
        }
    }

    function typewriterEffect($element, htmlContent) {
        // Extract text content while preserving HTML structure
        const $temp = $('<div>').html(htmlContent);
        const words = [];
        const htmlParts = [];

        // Process each text node, splitting by words
        function processNode(node, currentTag = '') {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent;
                const textWords = text.split(/(\s+)/); // Keep spaces
                textWords.forEach(word => {
                    if (word.trim()) {
                        words.push({word: word, tag: currentTag});
                    } else if (word) {
                        words.push({word: word, tag: currentTag, isSpace: true});
                    }
                });
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const tagName = node.nodeName.toLowerCase();
                const openTag = `<${tagName}>`;
                const closeTag = `</${tagName}>`;

                words.push({word: openTag, tag: '', isTag: true});
                Array.from(node.childNodes).forEach(child => {
                    processNode(child, tagName);
                });
                words.push({word: closeTag, tag: '', isTag: true});
            }
        }

        Array.from($temp[0].childNodes).forEach(node => processNode(node));

        let currentIndex = 0;
        let currentHTML = '';

        function typeNextWord() {
            if (currentIndex >= words.length) {
                return;
            }

            const item = words[currentIndex];
            currentHTML += item.word;
            $element.html(currentHTML);

            currentIndex++;

            // Faster for tags and spaces, slower for actual words
            const delay = item.isTag ? 0 : (item.isSpace ? 20 : 60);
            setTimeout(typeNextWord, delay);
        }

        typeNextWord();
    }

    function sendChatMessage() {
        const input = $('#sdp-chat-input');
        const message = input.val().trim();

        if (!message) return;

        // Debug: Check if sdpConfig exists
        if (typeof sdpConfig === 'undefined') {
            console.error('sdpConfig is not defined!');
            addChatMessage('agent', 'Configuration error: sdpConfig not loaded. Please refresh the page.');
            return;
        }

        console.log('Chat - sdpConfig:', {
            ajaxUrl: sdpConfig.ajaxUrl,
            hasNonce: !!sdpConfig.nonce,
            chatbotEnabled: sdpConfig.chatbotEnabled
        });

        // Add user message
        addChatMessage('user', message);
        input.val('');

        // Hide suggestions after first message
        $('#sdp-chat-suggestions').fadeOut();

        // Show typing indicator
        const typingHTML = '<div class="sdp-typing" id="sdp-typing"><span></span><span></span><span></span></div>';
        const $messagesContainer = $('#sdp-chat-messages');
        const $typing = $(typingHTML);
        $messagesContainer.append($typing);

        // Scroll to typing indicator top
        const typingTop = $typing[0].offsetTop;
        $messagesContainer.scrollTop(typingTop);

        // Send to ChatGPT API via WordPress AJAX
        $.ajax({
            url: sdpConfig.ajaxUrl,
            type: 'POST',
            data: {
                action: 'sdp_chat',
                nonce: sdpConfig.nonce,
                message: message,
                history: JSON.stringify(conversationHistory)
            },
            success: function(response) {
                console.log('AJAX Success:', response);
                $('#sdp-typing').remove();

                if (response.success && response.data.message) {
                    addChatMessage('agent', response.data.message);
                    // Store in OpenAI format for history
                    conversationHistory.push({
                        role: 'user',
                        content: message
                    });
                    conversationHistory.push({
                        role: 'assistant',
                        content: response.data.message
                    });
                } else {
                    // Show actual error if available
                    const errorMsg = response.data?.message || "I'm having trouble connecting. Please check the browser console for details.";
                    console.error('Chat error:', response);
                    addChatMessage('agent', errorMsg);
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error Details:', {
                    status: status,
                    error: error,
                    responseStatus: xhr.status,
                    responseText: xhr.responseText,
                    readyState: xhr.readyState
                });
                $('#sdp-typing').remove();

                // Try to parse error message from response
                let errorMsg = "Connection error. ";
                try {
                    const errResponse = JSON.parse(xhr.responseText);
                    if (errResponse.data && errResponse.data.message) {
                        errorMsg = errResponse.data.message;
                    } else if (errResponse.message) {
                        errorMsg += errResponse.message;
                    } else {
                        errorMsg += `HTTP ${xhr.status}: ${status}. Check console for details.`;
                    }
                } catch(e) {
                    // Could not parse JSON
                    errorMsg += `HTTP ${xhr.status}: ${status}. Raw response: ${xhr.responseText.substring(0, 100)}`;
                }

                addChatMessage('agent', errorMsg);
            }
        });
    }

    function getCurrentDesignContext() {
        return {
            currentStep: TOUR_STEPS[currentStep]?.id,
            viewing: $('.sdp-section.highlighted').data('section')
        };
    }

    function wireOptionClicks() {
        // Layout buttons - Show details AND trigger dimension switching
        $(document).on('click', '.layout-btn', function() {
            // Get the actual layout ID from button's data attribute or parent
            const $btn = $(this);
            const layoutId = $btn.closest('[data-layout]').data('layout') ||
                            $btn.data('layout');

            if (layoutId && OPTION_DETAILS.layouts[layoutId]) {
                showDetailPanel('layout', layoutId);
            }

            // Advance tour if on layout step
            if (currentStep === 1) {
                setTimeout(() => advanceStep(), 1000);
            }
        });

        // Glass options
        $(document).on('click', '.option-btn[data-glass]', function() {
            // Old detail panel removed - using new info modal system instead
            if (currentStep === 2) {
                setTimeout(() => advanceStep(), 1000);
            }
        });

        // Hardware swatches
        $(document).on('click', '.swatch', function() {
            // Old detail panel removed - using new info modal system instead
            if (currentStep === 3) {
                setTimeout(() => advanceStep(), 1000);
            }
        });
    }

    // OLD DETAIL PANEL - Disabled in favor of new modal system
    function showDetailPanel(type, id) {
        // This function is deprecated - info icons now open comprehensive modals
        return;

        let contentHTML = `<h3>${details.title}</h3>`;

        if (type === 'layout') {
            contentHTML += `
                <div class="sdp-detail-section">
                    <h4>✓ Advantages</h4>
                    <ul>${details.pros.map(p => `<li>${p}</li>`).join('')}</ul>
                </div>
                <div class="sdp-detail-section">
                    <h4>⚠ Considerations</h4>
                    <ul>${details.cons.map(c => `<li>${c}</li>`).join('')}</ul>
                </div>
                <div class="sdp-detail-section">
                    <h4>Best For</h4>
                    <p>${details.bestFor}</p>
                </div>
                <div class="sdp-detail-price">Starting at ${details.startingPrice}</div>
            `;
        } else if (type === 'glass') {
            contentHTML += `
                <div class="sdp-detail-section">
                    <p>${details.description}</p>
                </div>
                <div class="sdp-detail-specs">
                    <div class="sdp-spec">
                        <span>Privacy Level:</span>
                        <strong>${details.privacy}</strong>
                    </div>
                    <div class="sdp-spec">
                        <span>Maintenance:</span>
                        <strong>${details.maintenance}</strong>
                    </div>
                </div>
                <div class="sdp-detail-section">
                    <h4>Best For</h4>
                    <p>${details.bestFor}</p>
                </div>
            `;
        } else if (type === 'hardware') {
            contentHTML += `
                <div class="sdp-detail-section">
                    <p>${details.description}</p>
                </div>
                <div class="sdp-detail-specs">
                    <div class="sdp-spec">
                        <span>Durability:</span>
                        <strong>${details.durability}</strong>
                    </div>
                    <div class="sdp-spec">
                        <span>Maintenance:</span>
                        <strong>${details.maintenance}</strong>
                    </div>
                    <div class="sdp-spec">
                        <span>Matches:</span>
                        <strong>${details.matches}</strong>
                    </div>
                </div>
            `;
        }

        // Update persistent detail panel
        $('#sdp-detail-empty').hide();
        $('#sdp-detail-content').html(contentHTML).show();
    }

    function startTour() {
        if (tourActive) return;

        tourActive = true;
        currentStep = 0;
        showStep(currentStep);
    }

    function endTour() {
        tourActive = false;
        currentStep = 0;
        agentElement.removeClass('speaking');
        $('.sdp-section').removeClass('highlighted');
        $('.sdp-3d-controls').removeClass('highlighted');
    }

    function showStep(index) {
        if (index >= TOUR_STEPS.length) {
            endTour();
            return;
        }

        const step = TOUR_STEPS[index];

        // Move agent
        moveAgent(step.position);

        // Update speech bubble with message and action buttons
        const speechBubble = $('.sdp-agent-speech');
        const actionsHTML = step.showActions ? `
                <div class="sdp-agent-actions">
                    ${!step.hideSkip ? '<button class="sdp-agent-btn sdp-agent-btn-secondary" id="sdp-tour-skip">Skip Tour</button>' : ''}
                    <button class="sdp-agent-btn sdp-agent-btn-primary" id="sdp-tour-next">${index === TOUR_STEPS.length - 1 ? 'Got it!' : 'Next'}</button>
                </div>
            ` : '';

        speechBubble.html(`<div class="sdp-agent-text"></div>${actionsHTML}`);

        setTimeout(() => {
            agentElement.addClass('speaking');
            // Apply typewriter effect to speech bubble
            typewriterEffect(speechBubble.find('.sdp-agent-text'), step.message);
        }, 400);

        // Wire up action buttons
        $('#sdp-tour-next').off('click').on('click', function(e) {
            e.stopPropagation();
            advanceStep();
        });

        $('#sdp-tour-skip').off('click').on('click', function(e) {
            e.stopPropagation();
            endTour();
        });

        // Pulse the current step title and entire step border to draw attention
        if (step.wizardStep) {
            const $wizardStep = $(`.sdp-wizard-step[data-step="${step.wizardStep}"]`);
            const stepHeader = $wizardStep.find('.sdp-step-header h2');

            if (stepHeader.length) {
                // Remove existing pulse class first
                stepHeader.removeClass('sdp-pulse');
                // Trigger reflow to restart animation
                stepHeader[0].offsetWidth;
                // Add pulse class
                stepHeader.addClass('sdp-pulse');
                // Remove after animation completes
                setTimeout(() => stepHeader.removeClass('sdp-pulse'), 2000);
            }

            // Add pulsing border to entire wizard step
            if ($wizardStep.length) {
                // Remove existing pulse border class first
                $('.sdp-wizard-step').removeClass('sdp-step-pulse-border');
                // Trigger reflow to restart animation
                $wizardStep[0].offsetWidth;
                // Add pulse border class
                $wizardStep.addClass('sdp-step-pulse-border');
                // Remove after animation completes
                setTimeout(() => $wizardStep.removeClass('sdp-step-pulse-border'), 2000);
            }
        }

        // Highlight 3D controls if specified and shift agent up
        $('.sdp-3d-controls').removeClass('highlighted');
        agentElement.removeClass('sdp-agent-shift-up');
        if (step.highlight3DControls) {
            $('.sdp-3d-controls').addClass('highlighted');
            agentElement.addClass('sdp-agent-shift-up');
        }

        // Highlight section
        $('.sdp-section').removeClass('highlighted');
        if (step.section) {
            const sectionEl = $(`[data-section="${step.section}"]`);
            if (sectionEl.length) {
                sectionEl.addClass('highlighted');

                // Scroll to section
                const controlsPanel = $('.sdp-controls');
                const sectionTop = sectionEl.position().top;
                controlsPanel.animate({
                    scrollTop: controlsPanel.scrollTop() + sectionTop - 100
                }, 600);
            }
        }
    }

    function advanceStep() {
        currentStep++;

        // Advance wizard to match tour step
        const nextStep = TOUR_STEPS[currentStep];
        if (nextStep && nextStep.wizardStep) {
            if (typeof window.sdpGoToStep === 'function') {
                window.sdpGoToStep(nextStep.wizardStep);
            }
        }

        showStep(currentStep);
    }

    function moveAgent(position) {
        const css = {};

        agentElement.css({
            left: 'auto',
            right: 'auto',
            top: 'auto',
            bottom: 'auto',
            transform: ''
        });

        if (position.left !== undefined) {
            if (position.left === '50%') {
                css.left = '50%';
                css.transform = 'translateX(-50%)';
            } else {
                css.left = position.left;
            }
        }
        if (position.right !== undefined) {
            css.right = position.right;
        }
        if (position.top !== undefined) {
            if (position.top === '50%') {
                css.top = '50%';
                if (css.transform) {
                    css.transform += ' translateY(-50%)';
                } else {
                    css.transform = 'translateY(-50%)';
                }
            } else {
                css.top = position.top;
            }
        }
        if (position.bottom !== undefined) {
            css.bottom = position.bottom;
        }

        agentElement.css(css);
    }

    // Wizard integration - called when wizard step changes
    window.sdpAgentStepChange = function(wizardStep) {
        if (!tourActive) return;

        // Find tour step matching wizard step and its index
        const stepIndex = TOUR_STEPS.findIndex(s => s.wizardStep === wizardStep);
        if (stepIndex !== -1) {
            currentStep = stepIndex;
            showStep(currentStep);
        }
    };

    // Learn More integration - called from tooltip links
    window.sdpOpenChatWithQuestion = function(question) {
        if (!chatOpen) {
            openChat();
        }

        // Set input value and focus
        $('#sdp-chat-input').val(question).focus();

        // Optionally auto-send
        setTimeout(() => {
            sendChatMessage();
        }, 300);
    };

    // Alias for info icon compatibility
    window.triggerChatQuestion = window.sdpOpenChatWithQuestion;

    // Initialize when DOM ready
    $(document).ready(init);

})(jQuery);
