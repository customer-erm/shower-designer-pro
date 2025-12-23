/**
 * Smart Tooltip Positioner
 * Handles dynamic positioning of tooltips to ensure they're always visible
 */

(function($) {
    'use strict';

    function positionTooltip(icon, tooltip) {
        const $tooltip = $(tooltip);
        const iconRect = icon.getBoundingClientRect();
        const tooltipWidth = 260; // Match CSS width
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        // Measure tooltip height (make it visible temporarily to measure)
        const wasVisible = $tooltip.css('opacity') !== '0';
        if (!wasVisible) {
            $tooltip.css({visibility: 'hidden', opacity: 1, display: 'block'});
        }
        const tooltipHeight = tooltip.offsetHeight;
        if (!wasVisible) {
            $tooltip.css({visibility: '', opacity: '', display: ''});
        }

        // Switch to fixed positioning
        $tooltip.css('position', 'fixed');

        // Calculate horizontal position (center below icon)
        let left = iconRect.left + (iconRect.width / 2);

        // Check boundaries and adjust
        if (left - (tooltipWidth / 2) < 10) {
            // Too far left, align to left edge
            left = 10;
            $tooltip.css({
                left: left + 'px',
                transform: 'translateX(0)'
            });
        } else if (left + (tooltipWidth / 2) > viewportWidth - 10) {
            // Too far right, align to right edge
            left = viewportWidth - tooltipWidth - 10;
            $tooltip.css({
                left: left + 'px',
                transform: 'translateX(0)'
            });
        } else {
            // Center it
            $tooltip.css({
                left: left + 'px',
                transform: 'translateX(-50%)'
            });
        }

        // Calculate vertical position (below icon by default)
        let top = iconRect.bottom + 10;
        $tooltip.removeClass('tooltip-above');

        // Check if it would overflow bottom of viewport
        if (top + tooltipHeight > viewportHeight - 10) {
            // Show above icon instead
            top = iconRect.top - tooltipHeight - 10;
            $tooltip.addClass('tooltip-above');
        }

        $tooltip.css('top', top + 'px');
    }

    function initTooltipPositioning() {
        // Position tooltip on mouseenter
        $(document).on('mouseenter', '.sdp-info-icon', function() {
            const icon = this;
            const $tooltip = $(this).find('.sdp-tooltip');

            if ($tooltip.length) {
                // Small delay to ensure tooltip is starting to show
                setTimeout(function() {
                    positionTooltip(icon, $tooltip[0]);
                }, 10);
            }
        });

        // Reposition on scroll
        let scrollTimeout;
        $(window).on('scroll', function() {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(function() {
                $('.sdp-info-icon:hover').each(function() {
                    const $tooltip = $(this).find('.sdp-tooltip');
                    if ($tooltip.length && $tooltip.css('visibility') === 'visible') {
                        positionTooltip(this, $tooltip[0]);
                    }
                });
            }, 10);
        }, true);

        // Reposition on window resize
        let resizeTimeout;
        $(window).on('resize', function() {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(function() {
                $('.sdp-info-icon:hover').each(function() {
                    const $tooltip = $(this).find('.sdp-tooltip');
                    if ($tooltip.length && $tooltip.css('visibility') === 'visible') {
                        positionTooltip(this, $tooltip[0]);
                    }
                });
            }, 100);
        });
    }

    // Initialize when DOM is ready
    $(document).ready(function() {
        // Delay to ensure modal and elements are rendered
        setTimeout(initTooltipPositioning, 200);
    });

})(jQuery);
