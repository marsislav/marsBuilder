=== MarsBuilder Pro ===
Contributors: marsislav
Tags: page builder, drag and drop, visual editor, shortcodes, layout builder, responsive
Requires at least: 5.6
Tested up to: 6.7
Stable tag: 13.0.0
Requires PHP: 7.4
License: Commercial
License URI: https://marsislav.net/marsbuilder-pro/license

Powerful visual Page Builder for WordPress. Drag & Drop interface, 35+ elements, animations and full design control.

== Description ==

**MarsBuilder Pro** is an easy-to-use drag-and-drop page builder for WordPress. Build beautiful pages without code — directly inside the WordPress editor.

= Key Features =

* ⚡ **Drag & Drop** interface with rows and columns
* 🧩 **35+ elements**: text, images, buttons, sliders, accordions, tabs and much more
* 🎨 **Full control** over colors, fonts, spacing and animations
* 📱 **Responsive** — per-element settings for tablet and mobile
* ✨ **CSS scroll animations** (Fade In, Zoom, Bounce and more)
* 🖼️ **Lightbox gallery** with keyboard navigation
* ⏱️ **Countdown timer**
* 📊 **Animated counters** and statistics
* 💬 **Testimonial carousel** with autoplay
* 🗺️ **Google Maps** embed
* ❓ **FAQ** with JSON-LD SEO Schema markup
* 📋 **Auto Table of Contents** generated from page headings
* 🖱️ **Before/After** image comparison slider
* 🔥 **Image Hotspot** with tooltips
* 🔠 **Animated typing text** effect
* 🏷️ **Logo Carousel** with hover pause

= All 35+ Elements =

**Basic:** Text Block, Image, Button, Video, Spacer, Divider
**Content:** InfoBox, Counter, Testimonial, Call to Action, Slider, Google Map
**Interactive:** Tabs, Accordion
**Advanced:** Progress Bar, Pricing Table, Team Member, Alert, Heading, Icon List, Social Icons, Flip Box, Before/After, Separator Text
**Premium:** Countdown, Stats Counter, Testimonial Carousel, Gallery Grid, FAQ (SEO)
**New in v13:** Animated Text, Logo Carousel, Star Rating, Image Hotspot, Table of Contents

= Works With =

* All standard WordPress themes
* Gutenberg (runs alongside block editor)
* Classic Editor plugin
* WooCommerce pages

== Installation ==

1. Upload the `marsbuilder-pro` folder to `/wp-content/plugins/`
2. Activate the plugin from **Plugins > Installed Plugins**
3. Open or create a Page or Post
4. You will see the **🚀 MarsBuilder Pro** meta box in the editor
5. Click **⚡ Page Builder** to activate the visual builder
6. Go to **Settings > MarsBuilder License** to activate your license key

== Screenshots ==

1. The visual drag-and-drop builder interface inside WordPress admin — add rows, columns and elements with one click.
2. Example of a beautiful front-end page built entirely with MarsBuilder Pro — no custom CSS required.
3. The element settings modal — full control over every element's design, content and animation.

== Frequently Asked Questions ==

= Does it work with Gutenberg? =

Yes — MarsBuilder Pro works alongside Gutenberg. Switch between the block editor and the builder with a single click.

= Does it work with all themes? =

Yes — MarsBuilder Pro uses shortcodes and works with any standard WordPress theme.

= Can I use animations on every element? =

Yes — every element supports scroll-triggered CSS animations: Fade In, Fade In Up/Down/Left, Zoom In, Bounce In.

= Is the license per-site? =

Yes — each license key activates MarsBuilder Pro on a single WordPress installation.

= What happens if I don't activate my license? =

All plugin features remain fully functional. A license key is required to receive automatic updates and priority support.

== Changelog ==

= 13.0.0 =
* Added 5 new elements: Animated Text, Logo Carousel, Star Rating, Image Hotspot, Table of Contents
* Fixed: Lightbox not working in Gallery Grid (data-attribute mismatch)
* Fixed: Countdown date field not loading when re-editing element
* Fixed: Logo Carousel hover pause not working (replaced animationPlayState with rAF flag)
* Fixed: FAQ double event handler conflict between PHP inline onclick and JS listener
* Fixed: Before/After slider broken on mobile and responsive layouts
* Fixed: Gallery hover effect breaking with special characters in image URLs
* Fixed: TOC now generates real anchor links from page headings
* Fixed: Heading shortcode now outputs id attribute for TOC compatibility
* Fixed: base64 decode function causing false positives on plain text
* Fixed: wpautop wrapping shortcodes in unwanted <p> and <br> tags
* Added: Commercial license system with activation key page
* Added: index.php in all subdirectories (directory listing protection)
* Added: languages/ folder and .pot translation template
* Added: uninstall.php for clean plugin removal

= 12.0.0 =
* Added Countdown, Stats Counter, Testimonial Carousel, Gallery Grid, FAQ with SEO schema

= 11.0.0 =
* Added FlipBox, Before/After image comparison, Separator with text

= 10.0.0 =
* Added Progress Bar, Pricing Table, Team Member, Alert, Heading, Icon List, Social Icons

== Upgrade Notice ==

= 13.0.0 =
Recommended update — contains important bug fixes for Lightbox, Countdown, Logo Carousel and Before/After slider. Also adds license activation system.
