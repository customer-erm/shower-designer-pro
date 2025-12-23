/**
 * Shower Designer Pro - Admin Scripts
 */

(function($) {
    'use strict';

    $(document).ready(function() {
        // Initialize color pickers
        $('.sdp-color-picker').wpColorPicker();

        // Test OpenAI Connection
        $('#sdp-test-connection').on('click', function() {
            const $button = $(this);
            const $status = $('#sdp-connection-status');
            const $debug = $('#sdp-debug-panel');
            const $debugOutput = $('#sdp-debug-output');

            $button.prop('disabled', true).text('Testing...');
            $status.html('');
            $debug.hide();

            $.ajax({
                url: sdpAdmin.ajaxUrl,
                type: 'POST',
                data: {
                    action: 'sdp_test_connection',
                    nonce: sdpAdmin.nonce
                },
                success: function(response) {
                    $button.prop('disabled', false).text('Test Connection');

                    if (response.success) {
                        $status.html('<span style="color: green;">✓ ' + response.data.message + '</span>');
                        $debugOutput.text(JSON.stringify(response.data, null, 2));
                        $debug.show();
                    } else {
                        $status.html('<span style="color: red;">✗ ' + (response.data.message || 'Connection failed') + '</span>');
                        $debugOutput.text(JSON.stringify(response.data, null, 2));
                        $debug.show();
                    }
                },
                error: function(xhr) {
                    $button.prop('disabled', false).text('Test Connection');
                    $status.html('<span style="color: red;">✗ Request failed</span>');
                    $debugOutput.text('Error: ' + xhr.statusText + '\n\n' + xhr.responseText);
                    $debug.show();
                }
            });
        });

        // Fetch Available Models
        $('#sdp-fetch-models').on('click', function() {
            const $button = $(this);
            const $list = $('#sdp-models-list');
            const $select = $('#openai_model');

            $button.prop('disabled', true).text('Fetching...');
            $list.html('<em>Loading...</em>');

            $.ajax({
                url: sdpAdmin.ajaxUrl,
                type: 'POST',
                data: {
                    action: 'sdp_get_models',
                    nonce: sdpAdmin.nonce
                },
                success: function(response) {
                    $button.prop('disabled', false).text('Fetch Available Models');

                    if (response.success && response.data.models) {
                        const models = response.data.models;
                        let html = '<strong>Available Models (' + models.length + '):</strong><br><ul style="margin: 5px 0; padding-left: 20px;">';

                        // Update dropdown with all available models
                        const currentValue = $select.val();
                        $select.empty();

                        models.forEach(function(model) {
                            html += '<li><code>' + model + '</code></li>';
                            const label = model.replace('gpt-', 'GPT-');
                            $select.append('<option value="' + model + '">' + label + '</option>');
                        });

                        html += '</ul>';
                        $list.html(html);

                        // Restore previous selection if it exists
                        if (models.indexOf(currentValue) !== -1) {
                            $select.val(currentValue);
                        }
                    } else {
                        $list.html('<span style="color: red;">Failed to fetch models: ' + (response.data?.message || 'Unknown error') + '</span>');
                    }
                },
                error: function() {
                    $button.prop('disabled', false).text('Fetch Available Models');
                    $list.html('<span style="color: red;">Request failed</span>');
                }
            });
        });

        // Media uploader for images
        let mediaUploader;

        $(document).on('click', '.sdp-upload-image', function(e) {
            e.preventDefault();

            const button = $(this);
            const card = button.closest('.sdp-option-card');
            const imageInput = card.find('input[name*="[image]"]');
            const imagePreview = card.find('.sdp-option-image img');
            const placeholder = card.find('.sdp-placeholder-image');

            // Create new media uploader instance for each click
            const uploader = wp.media({
                title: 'Select Image',
                button: { text: 'Use This Image' },
                multiple: false
            });

            uploader.on('select', function() {
                const attachment = uploader.state().get('selection').first().toJSON();
                imageInput.val(attachment.url);

                if (imagePreview.length) {
                    imagePreview.attr('src', attachment.url);
                    placeholder.remove();
                } else if (placeholder.length) {
                    placeholder.replaceWith('<img src="' + attachment.url + '" alt="">');
                } else {
                    button.before('<img src="' + attachment.url + '" alt="">');
                }
            });

            uploader.open();
        });

        // Avatar uploader
        $('#upload-avatar').on('click', function(e) {
            e.preventDefault();

            if (mediaUploader) {
                mediaUploader.open();
                return;
            }

            mediaUploader = wp.media({
                title: 'Select Avatar',
                button: { text: 'Use This Image' },
                multiple: false
            });

            mediaUploader.on('select', function() {
                const attachment = mediaUploader.state().get('selection').first().toJSON();
                $('#chatbot_avatar').val(attachment.url);
                
                if ($('#avatar-preview').length) {
                    $('#avatar-preview').attr('src', attachment.url);
                } else {
                    $('.sdp-avatar-preview').html('<img src="' + attachment.url + '" id="avatar-preview">');
                }
            });

            mediaUploader.open();
        });

        // Add hardware option
        $('#add-hardware').on('click', function() {
            const grid = $('#hardware-options');
            const index = grid.find('.sdp-option-card').length;
            
            const card = $(`
                <div class="sdp-option-card" data-index="${index}">
                    <div class="sdp-option-image">
                        <button type="button" class="button sdp-upload-image">Upload Image</button>
                        <input type="hidden" name="sdp_hardware_options[${index}][image]" value="">
                    </div>
                    <div class="sdp-option-fields">
                        <input type="text" name="sdp_hardware_options[${index}][id]" placeholder="ID (e.g., matteBlack)">
                        <input type="text" name="sdp_hardware_options[${index}][name]" placeholder="Display Name">
                        <input type="text" name="sdp_hardware_options[${index}][color]" class="sdp-color-picker" placeholder="Color">
                    </div>
                    <button type="button" class="button sdp-remove-option">Remove</button>
                </div>
            `);
            
            grid.append(card);
            card.find('.sdp-color-picker').wpColorPicker();
        });

        // Add handle option
        $('#add-handle').on('click', function() {
            const grid = $('#handle-options');
            const index = grid.find('.sdp-option-card').length;
            
            const card = $(`
                <div class="sdp-option-card" data-index="${index}">
                    <div class="sdp-option-image">
                        <button type="button" class="button sdp-upload-image">Upload Image</button>
                        <input type="hidden" name="sdp_handle_options[${index}][image]" value="">
                    </div>
                    <div class="sdp-option-fields">
                        <input type="text" name="sdp_handle_options[${index}][id]" placeholder="ID (e.g., dPull)">
                        <input type="text" name="sdp_handle_options[${index}][name]" placeholder="Display Name">
                    </div>
                    <button type="button" class="button sdp-remove-option">Remove</button>
                </div>
            `);
            
            grid.append(card);
        });

        // Remove option
        $(document).on('click', '.sdp-remove-option', function() {
            if (confirm('Remove this option?')) {
                $(this).closest('.sdp-option-card').remove();
                reindexOptions();
            }
        });

        // Reindex options after removal
        function reindexOptions() {
            $('.sdp-options-grid').each(function() {
                const grid = $(this);
                const prefix = grid.attr('id').replace('-options', '_options');
                
                grid.find('.sdp-option-card').each(function(index) {
                    $(this).attr('data-index', index);
                    $(this).find('input, select').each(function() {
                        const name = $(this).attr('name');
                        if (name) {
                            $(this).attr('name', name.replace(/\[\d+\]/, '[' + index + ']'));
                        }
                    });
                });
            });
        }
    });

})(jQuery);
