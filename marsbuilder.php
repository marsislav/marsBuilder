<?php
/*
Plugin Name: MarsBuilder Pro
Plugin URI: https://marsislav.net/marsbuilder-pro
Description: Advanced visual Page Builder for WordPress. Drag & Drop, 50+ elements, animations, popups, templates, responsive editing and full design control.
Version: 14.1.0
Author: Marsislav
Author URI: https://marsislav.net
Text Domain: marsbuilder-pro
Domain Path: /languages
Requires at least: 5.6
Tested up to: 6.7
Requires PHP: 7.4
License: Proprietary / Commercial
*/
/*
 * MarsBuilder Pro - Commercial License
 * Copyright (C) 2025 Marsislav. All rights reserved.
 * Single-site license. Redistribution or resale is strictly prohibited.
 * https://marsislav.net/marsbuilder-pro/license
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'MARS_PB_VERSION', '14.1.0' );
define( 'MARS_PB_URL',     plugin_dir_url( __FILE__ ) );
define( 'MARS_PB_PATH',    plugin_dir_path( __FILE__ ) );

require_once MARS_PB_PATH . 'includes/license.php';
require_once MARS_PB_PATH . 'includes/shortcodes.php';
require_once MARS_PB_PATH . 'includes/admin.php';

$mars_shortcodes = [
    // Layout
    'row', 'column',
    // Basic
    'text', 'button', 'image', 'spacer', 'divider', 'heading', 'separator_text',
    // Media
    'video', 'slider', 'gallery_grid', 'pdf_embed',
    // Content
    'infobox', 'counter', 'number_ticker', 'stats_counter', 'progress_bar',
    'alert', 'icon_list', 'social_icons', 'star_rating',
    // Interactive
    'accordion', 'tabs', 'content_toggle', 'flipbox', 'before_after', 'timeline',
    // Marketing
    'testimonial', 'testimonial_carousel', 'cta', 'pricing_table', 'countdown',
    'animated_text', 'logo_carousel',
    // Blog & Media
    'blog_posts',
    // Maps & Embeds
    'gmap',
    // Team
    'team_member',
    // Advanced
    'faq', 'toc', 'image_hotspot',
    // Popup
    'popup',
    // Table
    'table',
];
foreach ( $mars_shortcodes as $sc ) {
    add_shortcode( 'mars_' . $sc, 'marsislav_pb_shortcode_' . $sc );
}

add_action( 'wp_enqueue_scripts', 'marsislav_pb_frontend_assets' );
add_filter( 'the_content',        'marsislav_pb_clean_wpautop_shortcodes', 10 );

if ( is_admin() ) {
    add_action( 'admin_enqueue_scripts', 'marsislav_pb_admin_scripts' );
    add_action( 'add_meta_boxes',        'marsislav_pb_add_builder_meta_box' );
    add_action( 'admin_footer',          'marsislav_pb_admin_modals' );
    // AJAX handlers
    add_action( 'wp_ajax_mars_save_template',    'mars_ajax_save_template' );
    add_action( 'wp_ajax_mars_get_templates',    'mars_ajax_get_templates' );
    add_action( 'wp_ajax_mars_delete_template',  'mars_ajax_delete_template' );
    add_action( 'wp_ajax_mars_save_revision',    'mars_ajax_save_revision' );
    add_action( 'wp_ajax_mars_get_revisions',    'mars_ajax_get_revisions' );
    add_action( 'wp_ajax_mars_restore_revision', 'mars_ajax_restore_revision' );
}

add_action( 'admin_bar_menu', 'marsislav_pb_add_admin_bar_link', 999 );
add_action( 'plugins_loaded', function() {
    load_plugin_textdomain( 'marsbuilder-pro', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );
} );

/* ── AJAX: Templates ─────────────────────────────────── */
function mars_ajax_save_template() {
    check_ajax_referer( 'mars_nonce', 'nonce' );
    if ( ! current_user_can( 'edit_posts' ) ) { wp_die( 'Unauthorized' ); }
    $name    = sanitize_text_field( $_POST['name'] ?? 'Template' );
    $content = wp_kses_post( wp_unslash( $_POST['content'] ?? '' ) );
    $templates = get_option( 'mars_pb_templates', [] );
    $templates[] = [ 'id' => uniqid(), 'name' => $name, 'content' => $content, 'date' => date('Y-m-d H:i') ];
    update_option( 'mars_pb_templates', $templates );
    wp_send_json_success( $templates );
}
function mars_ajax_get_templates() {
    check_ajax_referer( 'mars_nonce', 'nonce' );
    wp_send_json_success( get_option( 'mars_pb_templates', [] ) );
}
function mars_ajax_delete_template() {
    check_ajax_referer( 'mars_nonce', 'nonce' );
    if ( ! current_user_can( 'edit_posts' ) ) { wp_die( 'Unauthorized' ); }
    $id        = sanitize_text_field( $_POST['id'] ?? '' );
    $templates = array_values( array_filter( get_option( 'mars_pb_templates', [] ), fn($t) => $t['id'] !== $id ) );
    update_option( 'mars_pb_templates', $templates );
    wp_send_json_success();
}

/* ── AJAX: Revisions ─────────────────────────────────── */
function mars_ajax_save_revision() {
    check_ajax_referer( 'mars_nonce', 'nonce' );
    if ( ! current_user_can( 'edit_posts' ) ) { wp_die( 'Unauthorized' ); }
    $post_id  = (int) ( $_POST['post_id'] ?? 0 );
    $content  = wp_kses_post( wp_unslash( $_POST['content'] ?? '' ) );
    $rev_key  = 'mars_revisions_' . $post_id;
    $revisions = get_option( $rev_key, [] );
    array_unshift( $revisions, [ 'content' => $content, 'date' => date('Y-m-d H:i:s'), 'user' => wp_get_current_user()->display_name ] );
    $revisions = array_slice( $revisions, 0, 20 ); // keep last 20
    update_option( $rev_key, $revisions );
    wp_send_json_success();
}
function mars_ajax_get_revisions() {
    check_ajax_referer( 'mars_nonce', 'nonce' );
    $post_id = (int) ( $_POST['post_id'] ?? 0 );
    wp_send_json_success( get_option( 'mars_revisions_' . $post_id, [] ) );
}
function mars_ajax_restore_revision() {
    check_ajax_referer( 'mars_nonce', 'nonce' );
    if ( ! current_user_can( 'edit_posts' ) ) { wp_die( 'Unauthorized' ); }
    $post_id = (int) ( $_POST['post_id'] ?? 0 );
    $index   = (int) ( $_POST['index']   ?? 0 );
    $revisions = get_option( 'mars_revisions_' . $post_id, [] );
    if ( isset( $revisions[ $index ] ) ) {
        wp_send_json_success( $revisions[ $index ]['content'] );
    }
    wp_send_json_error( 'Revision not found' );
}
