# Shower Designer Pro - Installation & Setup Guide

## Quick Start

Welcome to Shower Designer Pro! This guide will walk you through installing and configuring your 3D shower configurator.

## 📦 Installation

### Method 1: WordPress Admin Upload

1. **Prepare the plugin**
   - ZIP the entire `shower-designer-pro` folder

2. **Upload to WordPress**
   - Go to **Plugins → Add New → Upload Plugin**
   - Choose your ZIP file and click **Install Now**
   - Click **Activate Plugin**

### Method 2: FTP Upload

1. Upload the `shower-designer-pro` folder to `/wp-content/plugins/`
2. Go to WordPress admin → **Plugins**
3. Find "Shower Designer Pro" and click **Activate**

## ⚙️ Initial Configuration

### Step 1: General Settings

Go to **Shower Designer → Settings** and configure:

**Company Name**
- Enter your business name (appears in the configurator header)

**Quote Review Page URL**
- Enter your Go High Level form URL
- Example: `https://gcsglassandmirror.com/review-quote/`
- The plugin will append parameters automatically

### Step 2: Configure Pricing

Go to **Shower Designer → Pricing** to set your prices:

**Base Prices (by Layout)**
- Single Door: $950
- Door + Panel: $1,250
- 90° Corner: $1,450
- 90° Hinge: $1,650
- Neo Angle: $1,650
- Walk-In: $850
- Barn Door (Slider): $1,550
- Curved: $2,200

**Size-Based Pricing**
- Price per Square Foot: $45 (adjustable)

**Glass Type Upcharges**
- Clear: $0
- Starphire (Low Iron): $150
- Frosted: $100
- Gray Tint: $75
- Bronze Tint: $75

**Hardware Upcharges** (configure based on your costs)
- Brushed Nickel: $0
- Matte Black: $100
- Oil Rubbed Bronze: $125
- Satin Brass: $150
- Brushed Bronze: $175
- Polished Chrome: $0

**Additional Options**
- Armor Coating: $200
- Steam Shower Upgrade: $300
- Grid Frame: $200

### Step 3: Upload Images

**Hardware Finishes** (Shower Designer → Hardware)
- Upload photos of each hardware finish
- Recommended size: 200x200px
- PNG format with transparent background works best
- Placeholder images are included but replace with real photos for best results

**Handle Types** (Shower Designer → Handles)
- Upload photos of each handle style
- Same size recommendations as hardware
- Replace placeholder images with actual product photos

### Step 4: AI Chatbot Setup (Optional but Recommended)

Go to **Shower Designer → AI Chatbot**:

**Get OpenAI API Key**
1. Visit https://platform.openai.com/api-keys
2. Create an account or sign in
3. Click **Create new secret key**
4. Copy the key (starts with `sk-`)
5. Paste it into the plugin settings

**Configure Chatbot Personality**
- **Assistant Name**: Customize the chatbot's name
- **Avatar**: Upload your brand's avatar/logo (recommended: 200x200px circle)
- **Welcome Message**: First message customers see
- **Personality Prompt**: Customize how the AI behaves (pre-configured with defaults)

**Expected API Costs**
- Chat responses (GPT-4o-mini): ~$0.15 per 1M tokens
- Photo analysis (GPT-4o): ~$2.50 per 1M tokens
- Typical usage: $3-8/month for average traffic site

### Step 5: Build Knowledge Base

Go to **Shower Designer → Knowledge Base**:

Add Q&A entries to train the chatbot on:
- Your specific products and features
- Installation process and timeline
- Maintenance instructions
- Warranty information
- Local service areas
- Common customer questions

**Example Entries:**

```
Category: Installation
Question: How long does installation take?
Answer: Most installations are completed in 4-6 hours. We schedule half-day appointments and include all cleanup.
Keywords: install, timeline, schedule, how long

Category: Pricing
Question: Do you offer financing?
Answer: Yes! We partner with [Financing Company] to offer 12-month and 24-month financing options with approved credit.
Keywords: payment, finance, pay, monthly

Category: Glass Types
Question: What's the difference between Clear and Starphire glass?
Answer: Starphire is a low-iron glass that has less green tint, appearing crystal clear with brilliant clarity. It's perfect for showcasing beautiful tile work.
Keywords: starphire, clear, difference, glass
```

## 🎨 Adding the Designer to Your Site

### Create a New Page

1. Go to **Pages → Add New**
2. Title: "Custom Shower Designer" (or your preference)
3. Add the shortcode: `[shower_designer]`
4. Publish the page

### Shortcode Options

```
[shower_designer]                              (default, dark theme)
[shower_designer theme="light"]                (light theme)
[shower_designer show_price="false"]           (hide pricing)
[shower_designer show_chatbot="false"]         (hide chatbot)
```

## 🔗 Go High Level Integration

### Setup Hidden Fields in Your GHL Form

Create these hidden fields in your Go High Level form:

- `quote_type` → "Glass Showers"
- `product_type` → Layout name (e.g., "90° Corner")
- `glass_type` → Glass selection (e.g., "Clear")
- `hardware_finish` → Hardware selection (e.g., "Brushed Nickel")
- `handle_type` → Handle selection (e.g., "8\" D-Pull")
- `armor_coating` → "With Coating" or "Without Coating"
- `steam_shower` → "Yes" or "No"
- `grid_finish` → "With Grid Finish" or "Without Grid Finish"
- `width` → Width in inches (number)
- `height` → Height in inches (number)

### Example URL Generated

```
https://yoursite.com/review-quote/?quote_type=Glass+Showers&product_type=90%C2%B0+Corner&glass_type=Clear&hardware_finish=Brushed+Nickel&handle_type=8%22+D-Pull&armor_coating=Without+Coating&steam_shower=No&grid_finish=Without+Grid+Finish&width=48&height=80
```

### Map Fields in GHL

In your Go High Level form builder:
1. For each hidden field, click **Settings**
2. Set **Default Value** to: `{{query.field_name}}`
   - Example: `{{query.product_type}}`
3. This automatically populates from URL parameters

## 📱 Testing Your Setup

### Test Checklist

- [ ] Load the designer page - does it display?
- [ ] Select different layouts - does the 3D model update?
- [ ] Change glass types - do colors/transparency change?
- [ ] Select hardware finishes - does the hardware color update?
- [ ] Enter dimensions - does pricing update?
- [ ] Check additional options - do prices adjust correctly?
- [ ] Click "Get Your Free Quote" - does it redirect with parameters?
- [ ] Test chatbot (if enabled) - does it respond?
- [ ] Upload a photo - does AI analyze it?
- [ ] Test on mobile device - is it responsive?

## 🔧 Troubleshooting

### 3D Configurator Not Showing

**Issue**: Blank area where configurator should be
**Solution**:
- Check browser console for JavaScript errors
- Ensure Three.js is loading (check Network tab)
- Try disabling other plugins temporarily
- Clear cache and hard refresh (Ctrl+Shift+R)

### Chatbot Not Responding

**Issue**: Chatbot shows but doesn't respond
**Solution**:
- Verify OpenAI API key is entered correctly
- Check API key has available credits at https://platform.openai.com/usage
- Ensure no spaces before/after the API key
- Check browser console for error messages

### Images Not Displaying

**Issue**: Missing hardware or handle images
**Solution**:
- Verify images were uploaded in admin panels
- Check image file permissions (should be 644)
- Clear WordPress cache
- Try re-uploading images

### Pricing Not Updating

**Issue**: Price shows as $0 or doesn't change
**Solution**:
- Verify pricing is configured in Pricing settings
- Check browser console for JavaScript errors
- Ensure jQuery is loading on the page
- Clear cache and refresh

### GHL Form Not Pre-Filling

**Issue**: Form fields are empty after redirect
**Solution**:
- Double-check Review Page URL in settings
- Verify hidden field names match exactly (case-sensitive)
- Ensure hidden fields use `{{query.field_name}}` syntax
- Check URL parameters are being appended (view page source)

## 🎓 Best Practices

### For Best Conversions

1. **Use Real Product Photos**: Replace placeholder images with actual hardware and handle photos
2. **Configure Accurate Pricing**: Set realistic prices for your market
3. **Train the Chatbot**: Add 15-20 knowledge base entries covering common questions
4. **Test Monthly**: Verify everything works and pricing is current
5. **Update Personality**: Customize the chatbot to match your brand voice

### For Best Performance

1. **Enable Caching**: Use a caching plugin (not page-specific cache)
2. **Optimize Images**: Compress hardware/handle images before upload
3. **Monitor API Usage**: Check OpenAI usage monthly to avoid surprises
4. **Mobile Testing**: Test on actual devices, not just browser resize

## 📊 Monitoring Success

### Track These Metrics

- **Page Views**: Designer page traffic
- **Quotes Requested**: Track GHL form submissions
- **Chatbot Engagement**: Check conversation rates
- **Conversion Rate**: Visitors → Quote Requests
- **API Costs**: Monitor OpenAI billing

### A/B Testing Ideas

- Different welcome messages
- Chatbot personality variations
- Pricing display formats (show/hide)
- CTA button text variations

## 🔄 Maintenance

### Monthly Tasks

- [ ] Review and update pricing if needed
- [ ] Check OpenAI API usage and costs
- [ ] Add new knowledge base entries from FAQs
- [ ] Review GHL submissions for data quality
- [ ] Test on mobile devices
- [ ] Update handle/hardware images if products change

### Quarterly Tasks

- [ ] Audit chatbot conversations (if logging enabled)
- [ ] Optimize knowledge base entries
- [ ] Review conversion rates and optimize
- [ ] Check for plugin updates
- [ ] Performance audit

## 🆘 Support

For technical support, customization, or questions:

**Elite Results Marketing**
- Website: https://eliteresultsmarketing.com
- Email: [your-email]

## 🚀 Advanced Customization

### Custom CSS

Add to **Appearance → Customize → Additional CSS**:

```css
/* Customize primary color */
#sdp-shower-designer {
    --sdp-primary: #your-brand-color;
}

/* Adjust mobile viewport height */
@media (max-width: 900px) {
    .sdp-viewport-wrapper {
        height: 50vh !important;
    }
}
```

### Custom JavaScript

Hook into events (add to your theme's JS file):

```javascript
// Track when quote button is clicked
jQuery(document).on('click', '#sdp-get-quote', function() {
    // Your tracking code
    console.log('Quote requested');
    // gtag('event', 'quote_request');
});
```

## ✅ Launch Checklist

Before going live:

- [ ] All pricing configured
- [ ] Real product images uploaded
- [ ] Chatbot tested and responding
- [ ] Knowledge base has at least 10 entries
- [ ] GHL form integration tested
- [ ] Mobile experience tested
- [ ] Company name and branding configured
- [ ] Test quote submission end-to-end
- [ ] Cache cleared
- [ ] Backup created

---

**Congratulations! Your Shower Designer Pro is ready to wow customers and generate leads! 🎉**

Need help? Contact Elite Results Marketing for support and customization services.
