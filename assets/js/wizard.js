/**
 * Shower Designer Wizard Navigation
 * Handles multi-step form flow
 */

(function($) {
    'use strict';

    let currentWizardStep = 1;
    const totalSteps = 6;

    function init() {
        wireNavigation();
        updateWizardUI();
    }

    function wireNavigation() {
        // Next button
        $('#sdp-next-step').on('click', function() {
            if (currentWizardStep < totalSteps) {
                currentWizardStep++;
                updateWizardUI();

                // Notify AI agent of step change
                if (window.sdpAgentStepChange) {
                    window.sdpAgentStepChange(currentWizardStep);
                }
            }
        });

        // Previous button
        $('#sdp-prev-step').on('click', function() {
            if (currentWizardStep > 1) {
                currentWizardStep--;
                updateWizardUI();

                // Notify AI agent of step change
                if (window.sdpAgentStepChange) {
                    window.sdpAgentStepChange(currentWizardStep);
                }
            }
        });

        // Progress indicator clicks (allow jumping to any step)
        $('.sdp-progress-step').on('click', function() {
            const stepNum = parseInt($(this).data('step'));
            if (stepNum >= 1 && stepNum <= totalSteps) {
                currentWizardStep = stepNum;
                updateWizardUI();

                // Notify AI agent of step change
                if (window.sdpAgentStepChange) {
                    window.sdpAgentStepChange(currentWizardStep);
                }
            }
        });
    }

    function updateWizardUI() {
        // Hide all steps
        $('.sdp-wizard-step').removeClass('active');

        // Show current step
        $(`.sdp-wizard-step[data-step="${currentWizardStep}"]`).addClass('active');

        // Update progress indicator
        $('.sdp-progress-step').removeClass('active');
        $(`.sdp-progress-step[data-step="${currentWizardStep}"]`).addClass('active');

        // Mark completed steps
        for (let i = 1; i < currentWizardStep; i++) {
            $(`.sdp-progress-step[data-step="${i}"]`).addClass('completed');
        }

        // Update navigation buttons
        $('#sdp-prev-step').prop('disabled', currentWizardStep === 1);

        if (currentWizardStep === totalSteps) {
            $('#sdp-next-step').hide();
        } else {
            $('#sdp-next-step').show();
        }

        // Scroll to top of step
        $('.sdp-wizard-steps').scrollTop(0);

        // Update review summary on final step
        if (currentWizardStep === 6) {
            updateReviewSummary();
        }
    }

    function updateReviewSummary() {
        const summary = $('#sdp-review-summary');
        if (!summary.length) return;

        // Get current selections (from shower-designer.js state if available)
        const config = window.sdpGetCurrentConfig ? window.sdpGetCurrentConfig() : {};

        let html = '';

        if (config.layout) {
            html += `
                <div class="sdp-review-item">
                    <span class="sdp-review-label">Layout</span>
                    <span class="sdp-review-value">${config.layoutName || config.layout}</span>
                </div>
            `;
        }

        if (config.glass) {
            html += `
                <div class="sdp-review-item">
                    <span class="sdp-review-label">Glass Type</span>
                    <span class="sdp-review-value">${config.glassName || config.glass}</span>
                </div>
            `;
        }

        if (config.hardware) {
            html += `
                <div class="sdp-review-item">
                    <span class="sdp-review-label">Hardware Finish</span>
                    <span class="sdp-review-value">${config.hardwareName || config.hardware}</span>
                </div>
            `;
        }

        if (config.handle) {
            html += `
                <div class="sdp-review-item">
                    <span class="sdp-review-label">Handle Style</span>
                    <span class="sdp-review-value">${config.handleName || config.handle}</span>
                </div>
            `;
        }

        summary.html(html || '<p class="sdp-review-label">Make your selections to see summary</p>');
    }

    // Expose function to allow external step changes
    window.sdpGoToStep = function(step) {
        if (step >= 1 && step <= totalSteps) {
            currentWizardStep = step;
            updateWizardUI();
        }
    };

    // Expose function to get current step
    window.sdpGetCurrentStep = function() {
        return currentWizardStep;
    };

    // Initialize when DOM ready
    $(document).ready(function() {
        // Small delay to ensure modal is ready
        setTimeout(init, 100);
    });

})(jQuery);
