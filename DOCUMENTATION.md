# Shower Designer Pro - Plugin Documentation

**Version:** 1.0.1
**Author:** Elite Results Marketing
**License:** GPL v2 or later

---

## Table of Contents

1. [Overview](#overview)
2. [Installation & Setup](#installation--setup)
3. [User Guide](#user-guide)
4. [Developer Reference](#developer-reference)
5. [LLM Context for Development](#llm-context-for-development)

---

## Overview

### What This Plugin Does

Shower Designer Pro is an AI-powered 3D shower configurator with ChatGPT integration, dynamic pricing, and Go High Level CRM integration. It helps customers design custom glass shower enclosures online with real-time 3D visualization and instant pricing.

### Key Features

- **3D Configurator** - Real-time Three.js visualization of shower designs
- **AI Chatbot** - ChatGPT-powered guidance with photo analysis
- **Dynamic Pricing** - Real-time price calculation based on selections
- **6-Step Wizard** - Guided design process from layout to quote
- **Go High Level Integration** - Automatic CRM form population
- **Knowledge Base** - Custom Q&A for chatbot training
- **Mobile Responsive** - Works on all devices

### Shower Options

**8 Layouts:** Single Door, Door+Panel, 90° Corner, 90° Hinge, Neo Angle, Walk-In, Sliding, Curved

**5 Glass Types:** Clear, Starphire, Frosted, Gray Tint, Bronze Tint

**6 Hardware Finishes:** Polished Chrome, Brushed Nickel, Matte Black, Oil Rubbed Bronze, Satin Brass, Brushed Gold

**6 Handle Styles:** Ladder Pull, C-Pull, Round Knob, Towel Bar, D-Pull, Square Ladder

**3 Premium Upgrades:** Armor Coating, Steam Ready, Grid Pattern

---

## Installation & Setup

### Requirements

- WordPress 5.8+
- PHP 7.4+
- OpenAI API key (for AI features)
- Modern browser with WebGL support

### Installation Steps

1. **Upload Plugin**
   - Upload `shower-designer-pro` folder to `/wp-content/plugins/`
   - OR upload as ZIP via Plugins → Add New → Upload

2. **Activate**
   - Go to Plugins in WordPress admin
   - Click "Activate" on Shower Designer Pro
   - Menu item "Shower Designer" appears

3. **Configure Settings**

**Step 1: General Settings** (Shower Designer → Settings)
- Company Name
- Quote Review Page URL (Go High Level form)

**Step 2: Pricing** (Shower Designer → Pricing)
- Base prices for each layout
- Price per square foot
- Glass type upcharges
- Hardware finish upcharges
- Upgrade prices

**Step 3: Upload Images**
- Hardware Finishes (Shower Designer → Hardware)
- Handle Styles (Shower Designer → Handles)
- Layout References (Shower Designer → Layouts)
- Recommended: 200x200px PNG with transparency

**Step 4: AI Chatbot** (Shower Designer → AI Chatbot)
1. Get API key from https://platform.openai.com/api-keys
2. Enter API key in settings
3. Select GPT model (gpt-4o-mini recommended)
4. Customize chatbot name, avatar, welcome message
5. Add personality prompt and company context

**Step 5: Knowledge Base** (Shower Designer → Knowledge Base)
- Add Q&A entries to train chatbot
- Organize by category
- Add keywords for matching

### Adding to Your Site

**Basic Shortcode:**
```
[shower_designer]
```

**With Options:**
```
[shower_designer theme="light" show_price="true" show_chatbot="true"]
```

---

## User Guide

### Customer Journey

**Step 1: Layout Selection**
- Choose from 8 shower configurations
- Educational content explains each option
- 3D preview updates immediately

**Step 2: Glass Type**
- Select glass and transparency level
- Learn about each glass option
- Price updates in real-time

**Step 3: Hardware**
- Choose metal finish
- Select handle style
- View in 3D viewport

**Step 4: Premium Upgrades**
- Armor Coating (easy cleaning)
- Steam Ready (sealed enclosure)
- Grid Pattern (decorative lines)

**Step 5: Dimensions**
- Enter measurements
- Form adapts to layout type
- Option to upload photo for AI analysis

**Step 6: Review & Quote**
- Complete configuration summary
- Price breakdown
- Request free quote (links to GHL)

### 3D Viewport Controls

- **View Mode:** Wireframe, Light Tile, Dark Tile
- **Lighting:** Brightness slider
- **Camera:** Field of View slider
- **Reset View:** Button to restore default

### AI Chatbot Features

- Real-time guidance through design
- Photo analysis for dimension estimates
- Knowledge base answers
- Contextual suggestions
- "Learn More" tooltips trigger chat

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Drag | Rotate 3D view |
| Scroll | Zoom in/out |
| Click option | Select and update 3D |

---

## Developer Reference

### File Structure

```
shower-designer-pro/
├── shower-designer-pro.php          # Main plugin file
├── admin/
│   └── class-sdp-admin.php          # Admin interface
├── includes/
│   ├── class-sdp-settings.php       # Settings helper
│   ├── class-sdp-shortcode.php      # Shortcode rendering
│   ├── class-sdp-chatbot.php        # OpenAI integration
│   ├── class-sdp-pricing.php        # Pricing calculator
│   └── class-sdp-knowledge-base.php # Knowledge base
└── assets/
    ├── css/
    │   ├── shower-designer.css      # Main styles
    │   └── admin.css                # Admin styles
    └── js/
        ├── shower-designer.js       # Main configurator
        ├── 3d-engine.js             # Three.js wrapper
        ├── chatbot.js               # Chat UI
        ├── wizard.js                # Multi-step wizard
        └── ai-guide.js              # AI agent behavior
```

### WordPress Options

| Option Key | Description |
|------------|-------------|
| `sdp_settings` | General settings, API key, chatbot config |
| `sdp_pricing` | All pricing configuration |
| `sdp_glass_options` | Glass type settings |
| `sdp_hardware_options` | Hardware finish settings with images |
| `sdp_handle_options` | Handle style settings with images |
| `sdp_layout_options` | Layout settings with preview images |

### Database Table

**Table:** `wp_sdp_knowledge_base`

| Column | Type | Description |
|--------|------|-------------|
| `id` | mediumint | Primary key |
| `category` | varchar(100) | Category name |
| `question` | text | Question text |
| `answer` | text | Answer text |
| `keywords` | text | Search keywords |
| `created_at` | datetime | Creation timestamp |

### Key Classes

| Class | File | Purpose |
|-------|------|---------|
| `ShowerDesignerPro` | shower-designer-pro.php | Main plugin (singleton) |
| `SDP_Admin` | class-sdp-admin.php | Admin pages & settings |
| `SDP_Shortcode` | class-sdp-shortcode.php | Shortcode rendering |
| `SDP_Chatbot` | class-sdp-chatbot.php | OpenAI API integration |
| `SDP_Pricing` | class-sdp-pricing.php | Price calculations |
| `SDP_Knowledge_Base` | class-sdp-knowledge-base.php | Q&A management |

### AJAX Endpoints

| Action | Purpose |
|--------|---------|
| `sdp_chat` | ChatGPT conversation |
| `sdp_analyze_image` | Photo analysis with GPT-4 Vision |
| `sdp_get_pricing` | Calculate price |
| `sdp_test_connection` | Test API key |
| `sdp_get_models` | Fetch available GPT models |

### Pricing Calculation

```
Total = Base Price (by layout)
      + (Width/12 × Height/12 × Price/sqft)
      + Glass Upcharge
      + Hardware Upcharge
      + Armor Coating (if selected)
      + Steam Shower (if selected)
      + Grid Finish (if selected)

Rounded to nearest $50
```

### Go High Level Integration

URL parameters generated for quote page:
```
?quote_type=Glass+Showers
&product_type=90%C2%B0+Corner
&glass_type=Clear
&hardware_finish=Brushed+Nickel
&handle_type=8%22+D-Pull
&armor_coating=Without+Coating
&steam_shower=No
&grid_finish=Without+Grid+Finish
&width=48
&height=80
```

GHL form uses `{{query.parameter_name}}` to populate fields.

### JavaScript Modules

| Module | Purpose |
|--------|---------|
| `shower-designer.js` | Main controller, state management |
| `3d-engine.js` | Three.js geometry, materials, lighting |
| `wizard.js` | Step navigation, validation |
| `chatbot.js` | Chat UI, message handling |
| `ai-guide.js` | AI agent behavior, suggestions |

### External Dependencies

- **Three.js r146** (CDN) - 3D visualization
- **jQuery** - DOM manipulation
- **OpenAI API** - ChatGPT and Vision

---

## LLM Context for Development

### Quick Reference for AI Assistants

**Architecture:**
- Singleton main class `ShowerDesignerPro`
- Modular class structure in `/includes/`
- Admin in `/admin/`
- All frontend JS modules work together
- Three.js for 3D rendering

**Key Files to Edit:**

| Task | File(s) |
|------|---------|
| Add new layout | `shower-designer-pro.php` (get_layout_options), `assets/js/3d-engine.js` |
| Add glass type | `shower-designer-pro.php` (get_glass_options), `class-sdp-shortcode.php` |
| Modify pricing | `includes/class-sdp-pricing.php` |
| Change chatbot behavior | `includes/class-sdp-chatbot.php` |
| Modify 3D rendering | `assets/js/3d-engine.js` |
| Change wizard steps | `includes/class-sdp-shortcode.php`, `assets/js/wizard.js` |
| Admin settings | `admin/class-sdp-admin.php` |

**Data Flow:**
1. Shortcode renders full HTML structure
2. JS initializes Three.js scene and wizard
3. User selections update state and 3D model
4. Price recalculated on every change
5. Chat requests go to OpenAI via AJAX
6. Quote button generates GHL URL with parameters

**Common Modifications:**

*Adding a new hardware finish:*
1. Add to `get_hardware_finishes()` in main plugin file
2. Upload image via admin (Shower Designer → Hardware)
3. Pricing picks up automatically from `sdp_pricing` option

*Adding a new pricing factor:*
1. Add field to admin pricing page in `class-sdp-admin.php`
2. Include in `calculate()` method of `class-sdp-pricing.php`
3. Add to sanitization in admin class

*Modifying AI system prompt:*
1. Edit `build_system_prompt()` in `class-sdp-chatbot.php`
2. Add knowledge base entries for new topics
3. Test with various questions

*Adding to 3D viewport:*
1. Add geometry creation in `3d-engine.js`
2. Create materials matching existing patterns
3. Update on selection change events

**Security Patterns:**
- Nonces on all AJAX calls
- `check_ajax_referer()` verification
- `sanitize_text_field()`, `esc_url_raw()` for inputs
- `current_user_can('manage_options')` for admin
- API key stored in WordPress options

**Testing:**
1. Configure API key and pricing in admin
2. Place shortcode on test page
3. Walk through all 6 wizard steps
4. Test chatbot interactions
5. Verify price calculations
6. Check quote URL generation
7. Test on mobile

### Prompt Template for Development Tasks

```
I need to modify the Shower Designer Pro WordPress plugin.

TASK: [describe what you want to change]

CONTEXT:
- Main plugin: shower-designer-pro.php (ShowerDesignerPro singleton)
- Admin: admin/class-sdp-admin.php
- Shortcode: includes/class-sdp-shortcode.php
- Chatbot: includes/class-sdp-chatbot.php
- Pricing: includes/class-sdp-pricing.php
- Knowledge Base: includes/class-sdp-knowledge-base.php
- 3D Engine: assets/js/3d-engine.js (Three.js)
- Main JS: assets/js/shower-designer.js
- Wizard: assets/js/wizard.js

Settings stored in wp_options:
- sdp_settings (API key, company info)
- sdp_pricing (all prices)
- sdp_hardware_options, sdp_handle_options, sdp_layout_options

Uses Three.js r146 for 3D, OpenAI API for chat.
Shortcode: [shower_designer]

Please provide the specific code changes needed.
```

### OpenAI API Integration

**Chat Endpoint:** `https://api.openai.com/v1/chat/completions`

**Request Format:**
```json
{
  "model": "gpt-4o-mini",
  "messages": [
    {"role": "system", "content": "..."},
    {"role": "user", "content": "..."}
  ],
  "max_tokens": 500,
  "temperature": 0.7
}
```

**Photo Analysis:** Uses `gpt-4o` with base64 image in request.

---

## Support

**Author:** Elite Results Marketing
**Website:** https://www.eliteresultsmarketing.com
