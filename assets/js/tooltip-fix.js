/**
 * Tooltip Positioning Fix
 * Positions fixed tooltips relative to their trigger icons
 */

(function($) {
    'use strict';

    function positionTooltip(icon, tooltip) {
        const iconRect = icon.getBoundingClientRect();
        const tooltipWidth = 260;

        // Calculate position above the icon
        let left = iconRect.left + (iconRect.width / 2) - (tooltipWidth / 2);
        const top = iconRect.top - 10;

        // Keep tooltip on screen
        if (left < 10) {
            left = 10;
        } else if (left + tooltipWidth > window.innerWidth - 10) {
            left = window.innerWidth - tooltipWidth - 10;
        }

        // Apply position
        $(tooltip).css({
            left: left + 'px',
            top: top + 'px',
            transform: 'translateY(-100%)'
        });
    }

    $(document).on('mouseenter', '.sdp-info-icon', function() {
        const $tooltip = $(this).find('.sdp-tooltip');
        if ($tooltip.length) {
            positionTooltip(this, $tooltip[0]);
        }
    });

    // Reposition on scroll
    $('.sdp-wizard-steps').on('scroll', function() {
        $('.sdp-info-icon:hover').each(function() {
            const $tooltip = $(this).find('.sdp-tooltip');
            if ($tooltip.length && $tooltip.css('opacity') === '1') {
                positionTooltip(this, $tooltip[0]);
            }
        });
    });

    // Reposition on window scroll and resize
    $(window).on('scroll resize', function() {
        $('.sdp-info-icon:hover').each(function() {
            const $tooltip = $(this).find('.sdp-tooltip');
            if ($tooltip.length && $tooltip.css('opacity') === '1') {
                positionTooltip(this, $tooltip[0]);
            }
        });
    });

})(jQuery);
