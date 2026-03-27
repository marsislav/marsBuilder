<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

function marsislav_pb_add_admin_bar_link( $wp_admin_bar ) {
    if ( ! is_admin() && is_singular() && current_user_can( 'edit_posts' ) ) {
        global $post;
        $wp_admin_bar->add_node([
            'id'    => 'mars_edit_page',
            'title' => '<span class="ab-icon dashicons-edit" style="margin-top:2px;"></span> Edit with MarsBuilder',
            'href'  => admin_url( 'post.php?post=' . $post->ID . '&action=edit&mars_active=1' ),
        ]);
    }
}

function marsislav_pb_admin_scripts( $hook ) {
    if ( ! in_array( $hook, ['post.php', 'post-new.php'] ) ) return;
    wp_enqueue_media();
    wp_enqueue_editor();
    wp_enqueue_style( 'mars-admin-css', MARS_PB_URL . 'assets/css/admin.css', [], MARS_PB_VERSION );
    wp_enqueue_script( 'mars-admin-js', MARS_PB_URL . 'assets/js/admin.js', ['jquery', 'jquery-ui-sortable'], MARS_PB_VERSION, true );
    global $post;
    $content = $post ? $post->post_content : '';
    wp_add_inline_script( 'mars-admin-js', 'window.mars_initial_content = ' . wp_json_encode($content) . ';', 'before' );
}

function marsislav_pb_add_builder_meta_box() {
    add_meta_box( 'mars_builder_box', '🚀 MarsBuilder Pro', 'marsislav_pb_render_meta_box', ['page','post'], 'normal', 'high' );
}

function marsislav_pb_render_meta_box( $post ) {
    ?>
    <div id="mars-mode-switcher">
        <span class="mars-logo-badge">MB<span>PRO</span></span>
        <strong style="font-size:15px;">MarsBuilder Pro</strong>
        <span style="color:#888;font-size:12px;">v<?php echo MARS_PB_VERSION; ?></span>
        <button type="button" class="button button-primary" id="mars-btn-backend">⚡ Page Builder</button>
        <button type="button" class="button" id="mars-btn-classic">Classic Editor</button>
        <span id="mars-save-status">✓ Запазено!</span>
    </div>
    <div id="mars-admin-wrapper" style="display:none;">
        <div class="mars-toolbar">
            <button type="button" class="button button-primary button-large" id="mars-add-row">
                <span class="dashicons dashicons-plus-alt"></span> Добави Ред
            </button>
        </div>
        <div id="mars-canvas"></div>
    </div>
    <?php
}

function marsislav_pb_admin_modals() {
    $screen = get_current_screen();
    if ( ! $screen || ! in_array( $screen->base, ['post'] ) ) return;
    ?>
    <div id="mars-modal-elements" class="mars-modal-overlay">
        <div class="mars-modal">
            <button class="mars-modal-close">&times;</button>
            <h2 class="mars-modal-title"><span class="dashicons dashicons-grid-view"></span> Добави Елемент</h2>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Основни</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_text"><span class="dashicons dashicons-editor-paragraph"></span>Текстов Блок</div>
                    <div class="mars-el-card" data-type="mars_image"><span class="dashicons dashicons-format-image"></span>Изображение</div>
                    <div class="mars-el-card" data-type="mars_button"><span class="dashicons dashicons-button"></span>Бутон</div>
                    <div class="mars-el-card" data-type="mars_video"><span class="dashicons dashicons-video-alt3"></span>Видео</div>
                    <div class="mars-el-card" data-type="mars_spacer"><span class="dashicons dashicons-sort"></span>Разстояние</div>
                    <div class="mars-el-card" data-type="mars_divider"><span class="dashicons dashicons-minus"></span>Разделител</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Съдържание</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_infobox"><span class="dashicons dashicons-lightbulb"></span>Инфо Кутия</div>
                    <div class="mars-el-card" data-type="mars_counter"><span class="dashicons dashicons-chart-bar"></span>Брояч</div>
                    <div class="mars-el-card" data-type="mars_testimonial"><span class="dashicons dashicons-format-quote"></span>Отзив</div>
                    <div class="mars-el-card" data-type="mars_cta"><span class="dashicons dashicons-megaphone"></span>Call to Action</div>
                    <div class="mars-el-card" data-type="mars_slider"><span class="dashicons dashicons-images-alt2"></span>Слайдър</div>
                    <div class="mars-el-card" data-type="mars_gmap"><span class="dashicons dashicons-location-alt"></span>Google Карта</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Интерактивни</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_tabs"><span class="dashicons dashicons-category"></span>Табове</div>
                    <div class="mars-el-card" data-type="mars_accordion"><span class="dashicons dashicons-menu-alt3"></span>Акордеон</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Разширени (WPBakery стил)</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_progress_bar"><span class="dashicons dashicons-chart-line"></span>Прогрес Бар</div>
                    <div class="mars-el-card" data-type="mars_pricing_table"><span class="dashicons dashicons-money-alt"></span>Ценова Таблица</div>
                    <div class="mars-el-card" data-type="mars_team_member"><span class="dashicons dashicons-groups"></span>Екипен Член</div>
                    <div class="mars-el-card" data-type="mars_alert"><span class="dashicons dashicons-bell"></span>Съобщение</div>
                    <div class="mars-el-card" data-type="mars_heading"><span class="dashicons dashicons-heading"></span>Заглавие</div>
                    <div class="mars-el-card" data-type="mars_icon_list"><span class="dashicons dashicons-editor-ul"></span>Икон Списък</div>
                    <div class="mars-el-card" data-type="mars_social_icons"><span class="dashicons dashicons-share"></span>Соц. Икони</div>
                    <div class="mars-el-card" data-type="mars_flipbox"><span class="dashicons dashicons-image-flip-horizontal"></span>Флип Кутия</div>
                    <div class="mars-el-card" data-type="mars_before_after"><span class="dashicons dashicons-image-crop"></span>Преди/След</div>
                    <div class="mars-el-card" data-type="mars_separator_text"><span class="dashicons dashicons-minus"></span>Разделител+</div>
                </div>
            </div>


            <div class="mars-elements-category">
                <div class="mars-cat-label">Премиум</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_countdown"><span class="dashicons dashicons-clock"></span>Обратно Броене</div>
                    <div class="mars-el-card" data-type="mars_stats_counter"><span class="dashicons dashicons-chart-area"></span>Статистика</div>
                    <div class="mars-el-card" data-type="mars_testimonial_carousel"><span class="dashicons dashicons-slides"></span>Отзиви Карусел</div>
                    <div class="mars-el-card" data-type="mars_gallery_grid"><span class="dashicons dashicons-format-gallery"></span>Галерия Грид</div>
                    <div class="mars-el-card" data-type="mars_faq"><span class="dashicons dashicons-editor-help"></span>FAQ (SEO)</div>
                </div>
            </div>

            <div class="mars-elements-category">
                <div class="mars-cat-label">Нови (v13)</div>
                <div class="mars-grid-elements">
                    <div class="mars-el-card" data-type="mars_animated_text"><span class="dashicons dashicons-editor-textcolor"></span>Анимиран Текст</div>
                    <div class="mars-el-card" data-type="mars_logo_carousel"><span class="dashicons dashicons-screenoptions"></span>Лого Карусел</div>
                    <div class="mars-el-card" data-type="mars_star_rating"><span class="dashicons dashicons-star-filled"></span>Рейтинг</div>
                    <div class="mars-el-card" data-type="mars_image_hotspot"><span class="dashicons dashicons-location"></span>Изображение Hotspot</div>
                    <div class="mars-el-card" data-type="mars_toc"><span class="dashicons dashicons-list-view"></span>Съдържание (TOC)</div>
                </div>
            </div>
        </div>
    </div>

    <div id="mars-modal-settings" class="mars-modal-overlay">
        <div class="mars-modal">
            <button class="mars-modal-close">&times;</button>
            <h2 id="mars-settings-title" class="mars-modal-title"></h2>
            <div id="mars-settings-body"></div>
            <div id="mars-tinymce-container" style="display:none;margin-bottom:15px;">
                <?php wp_editor('', 'mars_hidden_editor', ['textarea_rows' => 10, 'media_buttons' => true]); ?>
            </div>
            <div class="mars-modal-footer">
                <button type="button" class="button button-large" id="mars-cancel-element">Откажи</button>
                <button type="button" class="button button-primary button-large" id="mars-save-element">
                    <span class="dashicons dashicons-yes"></span> Запази Промените
                </button>
            </div>
        </div>
    </div>
    <?php
}
