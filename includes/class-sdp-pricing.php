<?php
/**
 * Pricing calculator
 */

if (!defined('ABSPATH')) exit;

class SDP_Pricing {
    
    private $pricing;
    
    public function __construct() {
        $this->pricing = get_option('sdp_pricing', []);
    }
    
    public function calculate($layout, $width, $height, $glass, $hardware, $handle, $options = []) {
        // Base price
        $base = $this->pricing['base_prices'][$layout] ?? 1000;
        
        // Size-based pricing (convert inches to feet for sq ft calculation)
        $sqft = ($width / 12) * ($height / 12);
        $size_price = $sqft * ($this->pricing['price_per_sqft'] ?? 45);
        
        // Glass upcharge
        $glass_price = $this->pricing['glass_upcharges'][$glass] ?? 0;
        
        // Hardware upcharge
        $hardware_price = $this->pricing['hardware_upcharges'][$hardware] ?? 0;
        
        // Options
        $options_price = 0;
        if (!empty($options['armor_coating'])) {
            $options_price += $this->pricing['armor_coating'] ?? 200;
        }
        if (!empty($options['steam_shower'])) {
            $options_price += $this->pricing['steam_shower'] ?? 300;
        }
        if (!empty($options['grid_finish'])) {
            $options_price += $this->pricing['grid_finish'] ?? 200;
        }
        
        $total = $base + $size_price + $glass_price + $hardware_price + $options_price;
        
        // Round to nearest $50
        $total = round($total / 50) * 50;
        
        return [
            'total' => $total,
            'breakdown' => [
                'base' => $base,
                'size' => round($size_price),
                'glass' => $glass_price,
                'hardware' => $hardware_price,
                'options' => $options_price,
            ],
            'range' => [
                'low' => round($total * 0.9 / 50) * 50,
                'high' => round($total * 1.15 / 50) * 50,
            ]
        ];
    }
}
