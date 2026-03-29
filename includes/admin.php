<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* ── Admin Bar ───────────────────────────────────────── */
function marsislav_pb_add_admin_bar_link( $wp_admin_bar ) {
    if ( ! is_admin() && is_singular() && current_user_can( 'edit_posts' ) ) {
        global $post;
        $wp_admin_bar->add_node([
            'id'    => 'mars_edit_page',
            'title' => '<span class="ab-icon dashicons dashicons-edit" style="margin-top:2px;"></span> Edit with MarsBuilder',
            'href'  => admin_url( 'post.php?post=' . $post->ID . '&action=edit&mars_active=1' ),
        ]);
    }
}

/* ── Enqueue Scripts ─────────────────────────────────── */
function marsislav_pb_admin_scripts( $hook ) {
    if ( ! in_array( $hook, [ 'post.php', 'post-new.php' ] ) ) return;
    wp_enqueue_media();
    wp_enqueue_editor();
    wp_enqueue_style( 'mars-admin-css', MARS_PB_URL . 'assets/css/admin.css', [], MARS_PB_VERSION );
    wp_enqueue_script( 'mars-admin-js', MARS_PB_URL . 'assets/js/admin.js', [ 'jquery', 'jquery-ui-sortable' ], MARS_PB_VERSION, true );
    global $post;
    $content = $post ? $post->post_content : '';
    wp_localize_script( 'mars-admin-js', 'marsConfig', [
        'post_id'  => $post ? $post->ID : 0,
        'nonce'    => wp_create_nonce( 'mars_nonce' ),
        'ajax_url' => admin_url( 'admin-ajax.php' ),
        'version'  => MARS_PB_VERSION,
    ]);
    // Pass raw post content separately to avoid JSON encoding issues with shortcode brackets
    wp_add_inline_script( 'mars-admin-js', 'window.mars_initial_content = ' . wp_json_encode( $content ) . ';', 'before' );
}

/* ── Meta Box ────────────────────────────────────────── */
function marsislav_pb_add_builder_meta_box() {
    add_meta_box( 'mars_builder_box', '🚀 MarsBuilder Pro', 'marsislav_pb_render_meta_box', [ 'page', 'post' ], 'normal', 'high' );
}

function marsislav_pb_render_meta_box( $post ) {
    ?>
    <div id="mars-mode-switcher">
        <span class="mars-logo-badge">MB<span>PRO</span></span>
        <strong style="font-size:15px;">MarsBuilder Pro</strong>
        <span style="color:#888;font-size:12px;">v<?php echo esc_html( MARS_PB_VERSION ); ?></span>
        <button type="button" class="button button-primary" id="mars-btn-backend">⚡ Page Builder</button>
        <button type="button" class="button" id="mars-btn-classic">Classic Editor</button>
        <span id="mars-save-status">✓ Saved!</span>
    </div>
    <div id="mars-admin-wrapper" style="display:none;">
        <div class="mars-toolbar">
            <button type="button" class="button button-primary button-large" id="mars-add-row">
                <span class="dashicons dashicons-plus-alt"></span> Add Row
            </button>
            <button type="button" class="button" id="mars-undo-btn" title="Undo (Ctrl+Z)" disabled>↩ Undo</button>
            <button type="button" class="button" id="mars-redo-btn" title="Redo (Ctrl+Y)" disabled>↪ Redo</button>
            <button type="button" class="button" id="mars-find-replace-btn">🔍 Find &amp; Replace</button>
            <button type="button" class="button" id="mars-templates-btn">📦 Templates</button>
            <button type="button" class="button" id="mars-revisions-btn">🕐 Revisions</button>
            <button type="button" class="button" id="mars-saved-rows-btn">⭐ Saved Sections</button>
            <select id="mars-device-preview" title="Preview device">
                <option value="desktop">🖥 Desktop</option>
                <option value="tablet">📱 Tablet</option>
                <option value="mobile">📲 Mobile</option>
            </select>
        </div>
        <div id="mars-canvas"></div>
    </div>
    <?php
}

/* ── Modals ──────────────────────────────────────────── */
function marsislav_pb_admin_modals() {
    $screen = get_current_screen();
    if ( ! $screen || $screen->base !== 'post' ) return;
    ?>

    <!-- Elements Modal -->
    <div id="mars-modal-elements" class="mars-modal-overlay">
        <div class="mars-modal mars-modal-wide">
            <button class="mars-modal-close">&times;</button>
            <h2 class="mars-modal-title"><span class="dashicons dashicons-grid-view"></span> Add Element</h2>
            <input type="text" id="mars-element-search" placeholder="Search elements..." style="width:100%;margin-bottom:16px;padding:8px 12px;border:1px solid #ddd;border-radius:6px;">

            <div class="mars-elements-category">
                <div class="mars-cat-label">Basic</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_text"><span class="dashicons dashicons-editor-paragraph"></span>Text Block</div>
                    <div class="mars-el-card" data-type="mars_heading"><span class="dashicons dashicons-heading"></span>Heading</div>
                    <div class="mars-el-card" data-type="mars_image"><span class="dashicons dashicons-format-image"></span>Image</div>
                    <div class="mars-el-card" data-type="mars_button"><span class="dashicons dashicons-button"></span>Button</div>
                    <div class="mars-el-card" data-type="mars_spacer"><span class="dashicons dashicons-sort"></span>Spacer</div>
                    <div class="mars-el-card" data-type="mars_divider"><span class="dashicons dashicons-minus"></span>Divider</div>
                    <div class="mars-el-card" data-type="mars_separator_text"><span class="dashicons dashicons-minus"></span>Divider + Text</div>
                    <div class="mars-el-card" data-type="mars_alert"><span class="dashicons dashicons-bell"></span>Alert Box</div>
                    <div class="mars-el-card" data-type="mars_icon_list"><span class="dashicons dashicons-editor-ul"></span>Icon List</div>
                    <div class="mars-el-card" data-type="mars_table"><span class="dashicons dashicons-editor-table"></span>Table</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Media</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_video"><span class="dashicons dashicons-video-alt3"></span>Video</div>
                    <div class="mars-el-card" data-type="mars_slider"><span class="dashicons dashicons-images-alt2"></span>Image Slider</div>
                    <div class="mars-el-card" data-type="mars_gallery_grid"><span class="dashicons dashicons-format-gallery"></span>Gallery Grid</div>
                    <div class="mars-el-card" data-type="mars_pdf_embed"><span class="dashicons dashicons-media-document"></span>PDF Embed</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Content &amp; Stats</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_infobox"><span class="dashicons dashicons-lightbulb"></span>Info Box</div>
                    <div class="mars-el-card" data-type="mars_counter"><span class="dashicons dashicons-chart-bar"></span>Counter</div>
                    <div class="mars-el-card" data-type="mars_number_ticker"><span class="dashicons dashicons-update"></span>Number Ticker</div>
                    <div class="mars-el-card" data-type="mars_stats_counter"><span class="dashicons dashicons-chart-area"></span>Stats Counter</div>
                    <div class="mars-el-card" data-type="mars_progress_bar"><span class="dashicons dashicons-chart-line"></span>Progress Bar</div>
                    <div class="mars-el-card" data-type="mars_star_rating"><span class="dashicons dashicons-star-filled"></span>Star Rating</div>
                    <div class="mars-el-card" data-type="mars_social_icons"><span class="dashicons dashicons-share"></span>Social Icons</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Interactive</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_accordion"><span class="dashicons dashicons-menu-alt3"></span>Accordion</div>
                    <div class="mars-el-card" data-type="mars_tabs"><span class="dashicons dashicons-category"></span>Tabs</div>
                    <div class="mars-el-card" data-type="mars_content_toggle"><span class="dashicons dashicons-randomize"></span>Content Toggle</div>
                    <div class="mars-el-card" data-type="mars_flipbox"><span class="dashicons dashicons-image-flip-horizontal"></span>Flip Box</div>
                    <div class="mars-el-card" data-type="mars_before_after"><span class="dashicons dashicons-image-crop"></span>Before / After</div>
                    <div class="mars-el-card" data-type="mars_timeline"><span class="dashicons dashicons-editor-ol"></span>Timeline</div>
                    <div class="mars-el-card" data-type="mars_popup"><span class="dashicons dashicons-external"></span>Popup</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Marketing</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_testimonial"><span class="dashicons dashicons-format-quote"></span>Testimonial</div>
                    <div class="mars-el-card" data-type="mars_testimonial_carousel"><span class="dashicons dashicons-slides"></span>Testimonial Carousel</div>
                    <div class="mars-el-card" data-type="mars_cta"><span class="dashicons dashicons-megaphone"></span>Call to Action</div>
                    <div class="mars-el-card" data-type="mars_pricing_table"><span class="dashicons dashicons-money-alt"></span>Pricing Table</div>
                    <div class="mars-el-card" data-type="mars_countdown"><span class="dashicons dashicons-clock"></span>Countdown</div>
                    <div class="mars-el-card" data-type="mars_animated_text"><span class="dashicons dashicons-editor-textcolor"></span>Animated Text</div>
                    <div class="mars-el-card" data-type="mars_logo_carousel"><span class="dashicons dashicons-screenoptions"></span>Logo Carousel</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Blog &amp; Maps</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_blog_posts"><span class="dashicons dashicons-admin-post"></span>Blog Posts Grid</div>
                    <div class="mars-el-card" data-type="mars_gmap"><span class="dashicons dashicons-location-alt"></span>Google Map</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Team &amp; Advanced</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_team_member"><span class="dashicons dashicons-groups"></span>Team Member</div>
                    <div class="mars-el-card" data-type="mars_faq"><span class="dashicons dashicons-editor-help"></span>FAQ (SEO)</div>
                    <div class="mars-el-card" data-type="mars_toc"><span class="dashicons dashicons-list-view"></span>Table of Contents</div>
                    <div class="mars-el-card" data-type="mars_image_hotspot"><span class="dashicons dashicons-location"></span>Image Hotspot</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Settings Modal -->
    <div id="mars-modal-settings" class="mars-modal-overlay">
        <div class="mars-modal">
            <button class="mars-modal-close">&times;</button>
            <h2 id="mars-settings-title" class="mars-modal-title"></h2>
            <div id="mars-settings-tabs" class="mars-stabs" style="display:none;">
                <button class="mars-stab active" data-stab="content">Content</button>
                <button class="mars-stab" data-stab="style">Style</button>
                <button class="mars-stab" data-stab="advanced">Advanced</button>
            </div>
            <div id="mars-settings-body"></div>
            <div id="mars-tinymce-container" style="display:none;margin-bottom:15px;">
                <?php wp_editor( '', 'mars_hidden_editor', [ 'textarea_rows' => 8, 'media_buttons' => true ] ); ?>
            </div>
            <div class="mars-modal-footer">
                <button type="button" class="button button-large" id="mars-cancel-element">Cancel</button>
                <button type="button" class="button button-primary button-large" id="mars-save-element">
                    <span class="dashicons dashicons-yes"></span> Save &amp; Close
                </button>
            </div>
        </div>
    </div>

    <!-- Find & Replace Modal -->
    <div id="mars-modal-find-replace" class="mars-modal-overlay">
        <div class="mars-modal" style="max-width:480px;">
            <button class="mars-modal-close">&times;</button>
            <h2 class="mars-modal-title">🔍 Find &amp; Replace</h2>
            <div style="margin-bottom:14px;">
                <label style="display:block;margin-bottom:6px;font-weight:600;">Find</label>
                <input type="text" id="mars-find-input" style="width:100%;" placeholder="Text or color to find...">
            </div>
            <div style="margin-bottom:14px;">
                <label style="display:block;margin-bottom:6px;font-weight:600;">Replace with</label>
                <input type="text" id="mars-replace-input" style="width:100%;" placeholder="Replacement text or color...">
            </div>
            <div style="margin-bottom:14px;">
                <label><input type="checkbox" id="mars-fr-case"> Case sensitive</label>
            </div>
            <div id="mars-fr-result" style="font-size:12px;color:#666;min-height:20px;margin-bottom:12px;"></div>
            <div class="mars-modal-footer">
                <button type="button" class="button" id="mars-fr-cancel">Cancel</button>
                <button type="button" class="button" id="mars-fr-preview">Preview</button>
                <button type="button" class="button button-primary" id="mars-fr-apply">Replace All</button>
            </div>
        </div>
    </div>

    <!-- Templates Modal -->
    <div id="mars-modal-templates" class="mars-modal-overlay">
        <div class="mars-modal mars-modal-wide">
            <button class="mars-modal-close">&times;</button>
            <h2 class="mars-modal-title">📦 Page Templates</h2>
            <div style="display:flex;gap:12px;margin-bottom:20px;align-items:flex-end;">
                <div style="flex:1;">
                    <label style="display:block;margin-bottom:6px;font-weight:600;">Save current page as template</label>
                    <input type="text" id="mars-template-name" placeholder="Template name..." style="width:100%;">
                </div>
                <button type="button" class="button button-primary" id="mars-save-template-btn">💾 Save Template</button>
            </div>
            <hr>
            <h3 style="margin:16px 0 12px;font-size:14px;">Saved Templates</h3>
            <div id="mars-templates-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;"></div>
        </div>
    </div>

    <!-- Revisions Modal -->
    <div id="mars-modal-revisions" class="mars-modal-overlay">
        <div class="mars-modal">
            <button class="mars-modal-close">&times;</button>
            <h2 class="mars-modal-title">🕐 Revision History</h2>
            <p style="font-size:12px;color:#888;margin-bottom:16px;">Last 20 auto-saved states. Restoring will replace current builder content.</p>
            <div id="mars-revisions-list"></div>
        </div>
    </div>

    <!-- Saved Sections Modal -->
    <div id="mars-modal-saved-rows" class="mars-modal-overlay">
        <div class="mars-modal mars-modal-wide">
            <button class="mars-modal-close">&times;</button>
            <h2 class="mars-modal-title">⭐ Saved Sections</h2>
            <p style="font-size:12px;color:#888;margin-bottom:16px;">Save rows to reuse across pages. Right-click any row to save it.</p>
            <div id="mars-saved-rows-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;"></div>
        </div>
    </div>

    <?php
}
