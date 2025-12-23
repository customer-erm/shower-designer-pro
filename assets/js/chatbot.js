/**
 * Shower Designer Pro - Simple Chatbot
 * Clean rebuild for reliability
 */

(function($) {
    'use strict';

    let messages = []; // Full conversation history

    function init() {
        console.log('=== CHAT INIT ===');

        // Bind events
        $('#sdp-chatbot-toggle').on('click', openChat);
        $('#sdp-chatbot-close').on('click', closeChat);
        $('#sdp-chatbot-send').on('click', sendMessage);

        $('#sdp-chatbot-input').on('keypress', function(e) {
            if (e.which === 13 && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        console.log('=== CHAT READY ===');
    }

    function openChat() {
        $('#sdp-chatbot-panel').addClass('active');
    }

    function closeChat() {
        $('#sdp-chatbot-panel').removeClass('active');
    }

    function sendMessage() {
        const $input = $('#sdp-chatbot-input');
        const userMessage = $input.val().trim();

        if (!userMessage) return;

        console.log('>>> SEND:', userMessage);

        // Clear input
        $input.val('');

        // Show user message
        addMessageToUI(userMessage, 'user');

        // Show typing
        showTyping();

        // Call API
        $.ajax({
            url: sdpConfig.ajaxUrl,
            method: 'POST',
            data: {
                action: 'sdp_chat',
                nonce: sdpConfig.nonce,
                message: userMessage,
                history: JSON.stringify(messages)
            },
            success: function(response) {
                console.log('<<< RESPONSE:', response);
                hideTyping();

                if (response.success && response.data.message) {
                    // Add user message to history
                    messages.push({role: 'user', content: userMessage});

                    // Add AI response to UI
                    const aiMessage = response.data.message;
                    addMessageToUI(aiMessage, 'bot');

                    // Add AI response to history
                    messages.push({role: 'assistant', content: aiMessage});

                    console.log('History length:', messages.length);
                } else {
                    addMessageToUI('Sorry, I had trouble responding.', 'bot');
                }
            },
            error: function(xhr) {
                console.error('!!! ERROR:', xhr.responseText);
                hideTyping();
                addMessageToUI('Connection error.', 'bot');
            }
        });
    }

    function addMessageToUI(text, type) {
        const className = type === 'user' ? 'sdp-message-user' : 'sdp-message-bot';
        const $messages = $('#sdp-chatbot-messages');

        $messages.append(`
            <div class="sdp-message ${className}">
                <p>${text.replace(/\n/g, '<br>')}</p>
            </div>
        `);

        $messages.scrollTop($messages[0].scrollHeight);
    }

    function showTyping() {
        $('#sdp-chatbot-messages').append(`
            <div class="sdp-message sdp-message-bot" id="typing">
                <span>●</span><span>●</span><span>●</span>
            </div>
        `);
    }

    function hideTyping() {
        $('#typing').remove();
    }

    // Global function - trigger chat from info icons
    window.triggerChatQuestion = function(question) {
        console.log('=== TRIGGER:', question);
        openChat();
        $('#sdp-chatbot-input').val(question);
        setTimeout(sendMessage, 100);
    };

    // Initialize
    $(document).ready(init);

})(jQuery);
