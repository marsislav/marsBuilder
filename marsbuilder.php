<?php
/*
Plugin Name: MarsBuilder
Plugin URI: https://marsislav.net/marsbuilder
Description: Powerful visual Page Builder for WordPress. Drag & Drop interface, 35+ elements, animations and full design control.
Version: 13.0.0
Author: Marsislav
Author URI: https://marsislav.net
Text Domain: marsbuilder-pro
Domain Path: /languages
License: GPL v2 or later
*/

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'MARS_PB_VERSION', '13.0.0' );
define( 'MARS_PB_URL', plugin_dir_url( __FILE__ ) );
define( 'MARS_PB_PATH', plugin_dir_path( __FILE__ ) );

require_once MARS_PB_PATH . 'includes/shortcodes.php';
require_once MARS_PB_PATH . 'includes/admin.php';

$mars_shortcodes = ['row','column','text','button','image','spacer','divider','infobox','gmap','accordion','tabs','slider','counter','testimonial','cta','video','progress_bar','pricing_table','team_member','icon_list','alert','social_icons','heading','flipbox','before_after','separator_text','countdown','stats_counter','testimonial_carousel','gallery_grid','faq','animated_text','logo_carousel','star_rating','image_hotspot','toc'];
foreach ( $mars_shortcodes as $sc ) {
    add_shortcode( 'mars_' . $sc, 'marsislav_pb_shortcode_' . $sc );
}

add_action( 'wp_enqueue_scripts', 'marsislav_pb_frontend_assets' );
add_filter( 'the_content', 'marsislav_pb_clean_wpautop_shortcodes', 10 );

if ( is_admin() ) {
    add_action( 'admin_enqueue_scripts', 'marsislav_pb_admin_scripts' );
    add_action( 'add_meta_boxes', 'marsislav_pb_add_builder_meta_box' );
    add_action( 'admin_footer', 'marsislav_pb_admin_modals' );
}

add_action( 'admin_bar_menu', 'marsislav_pb_add_admin_bar_link', 999 );

add_action( 'plugins_loaded', function() {
    load_plugin_textdomain( 'marsbuilder-pro', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );
} );
