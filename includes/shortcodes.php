<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

function marsislav_pb_frontend_assets() {
    wp_enqueue_style( 'dashicons' );
    wp_enqueue_style( 'mars-frontend-css', MARS_PB_URL . 'assets/css/frontend.css', [], MARS_PB_VERSION );
    wp_enqueue_script( 'mars-frontend-js', MARS_PB_URL . 'assets/js/frontend.js', [], MARS_PB_VERSION, true );
}

function marsislav_pb_clean_wpautop_shortcodes( $content ) {
    // Remove <p> and <br> tags wrapping shortcodes added by wpautop
    $array = [
        '<p>[' => '[', ']</p>' => ']',
        ']<br />' => ']', ']<br>' => ']',
        '<p>[mars_' => '[mars_', '[/mars_</p>' => '[/mars_',
    ];
    $content = strtr( $content, $array );
    // Also strip empty <p></p> that wpautop inserts between shortcode blocks
    $content = preg_replace( '/<p>\s*<\/p>/', '', $content );
    return $content;
}

function marsislav_pb_get_wrapper_classes( $atts, $base_class ) {
    $classes = [ $base_class ];
    if ( !empty( $atts['css_animation'] ) && $atts['css_animation'] !== 'none' ) {
        $classes[] = 'mars-animate';
        $classes[] = 'mars-anim-' . esc_attr( $atts['css_animation'] );
    }
    if ( !empty( $atts['el_class'] ) ) {
        $classes[] = esc_attr( $atts['el_class'] );
    }
    return implode( ' ', $classes );
}

function marsislav_pb_decode_content( $content ) {
    $clean = trim( strip_tags( $content ) );
    if ( empty( $clean ) ) return '';
    // Only attempt base64 decode if string looks like valid base64
    // (contains only base64 chars and is properly padded)
    if ( preg_match( '/^[A-Za-z0-9+\/=]+$/', $clean ) && strlen( $clean ) % 4 === 0 ) {
        $decoded = base64_decode( $clean, true ); // strict mode
        if ( $decoded !== false && mb_check_encoding( $decoded, 'UTF-8' ) ) {
            return $decoded;
        }
    }
    return $clean;
}

/* ===================== ROW ===================== */
function marsislav_pb_shortcode_row( $atts, $content = null ) {
    $atts = shortcode_atts([
        'padding'           => '40px 0',
        'margin'            => '',
        'bg_color'          => '',
        'bg_image'          => '',
        'bg_overlay'        => '',
        'bg_overlay_opacity'=> '0.5',
        'layout'            => 'contained',
        'content_placement' => 'top',
        'min_height'        => '',
        'border_top'        => '',
        'border_bottom'     => '',
        'css_animation'     => 'none',
        'el_class'          => '',
    ], $atts);

    $style = '';
    if ( !empty($atts['padding']) )   $style .= 'padding:' . esc_attr($atts['padding']) . ';';
    if ( !empty($atts['margin']) )    $style .= 'margin:' . esc_attr($atts['margin']) . ';';
    if ( !empty($atts['bg_color']) )  $style .= 'background-color:' . esc_attr($atts['bg_color']) . ';';
    if ( !empty($atts['min_height']) ) $style .= 'min-height:' . esc_attr($atts['min_height']) . ';';
    if ( !empty($atts['border_top']) ) $style .= 'border-top:' . esc_attr($atts['border_top']) . ';';
    if ( !empty($atts['border_bottom']) ) $style .= 'border-bottom:' . esc_attr($atts['border_bottom']) . ';';

    // FIX: bg_image се добавя към основния $style, не като отделна променлива
    // Иначе background-color от $style може да презапише background-image
    if ( !empty($atts['bg_image']) ) {
        $style .= 'background-image:url(\'' . esc_url($atts['bg_image']) . '\');background-size:cover;background-position:center;background-repeat:no-repeat;position:relative;';
    }

    $overlay_html = '';
    if ( !empty($atts['bg_overlay']) && !empty($atts['bg_image']) ) {
        $overlay_html = '<div class="mars-row-overlay" style="background:' . esc_attr($atts['bg_overlay']) . ';opacity:' . esc_attr($atts['bg_overlay_opacity']) . ';"></div>';
    }

    $align_class = 'mars-align-' . esc_attr($atts['content_placement']);
    $container_class = ($atts['layout'] === 'full') ? 'mars-container-fluid' : 'mars-container';
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-section');

    return "<div class='{$wrapper_class}' style='{$style}'>{$overlay_html}<div class='{$container_class}'><div class='mars-row {$align_class}'>" . do_shortcode($content) . "</div></div></div>";
}

/* ===================== COLUMN ===================== */
function marsislav_pb_shortcode_column( $atts, $content = null ) {
    $atts = shortcode_atts([
        'width'          => '1/1',
        'tablet_width'   => '1/1',
        'mobile_width'   => '1/1',
        'bg_color'       => '',
        'bg_image'       => '',
        'padding'        => '',
        'margin'         => '',
        'border'         => '',
        'border_radius'  => '',
        'box_shadow'     => 'none',
        'text_align'     => 'left',
        'vertical_align' => 'top',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $style = 'text-align:' . esc_attr($atts['text_align']) . ';';
    if ( !empty($atts['bg_color']) )    $style .= 'background-color:' . esc_attr($atts['bg_color']) . ';';
    if ( !empty($atts['bg_image']) )    $style .= 'background-image:url(\'' . esc_url($atts['bg_image']) . '\');background-size:cover;background-position:center;';
    if ( !empty($atts['padding']) )     $style .= 'padding:' . esc_attr($atts['padding']) . ';';
    if ( !empty($atts['margin']) )      $style .= 'margin:' . esc_attr($atts['margin']) . ';';
    if ( !empty($atts['border']) )      $style .= 'border:' . esc_attr($atts['border']) . ';';
    if ( !empty($atts['border_radius']) ) $style .= 'border-radius:' . esc_attr($atts['border_radius']) . ';';

    $shadows = [
        'none'   => '',
        'small'  => '0 2px 8px rgba(0,0,0,0.08)',
        'medium' => '0 5px 20px rgba(0,0,0,0.12)',
        'large'  => '0 10px 40px rgba(0,0,0,0.18)',
    ];
    if ( isset($shadows[$atts['box_shadow']]) && $shadows[$atts['box_shadow']] ) {
        $style .= 'box-shadow:' . $shadows[$atts['box_shadow']] . ';';
    }

    // FIX: box-shadow се слага на .mars-column (outer wrapper),
    // защото shadow на .mars-col-inner се реже от overflow на column padding.
    $shadow_style = '';
    if ( isset($shadows[$atts['box_shadow']]) && $shadows[$atts['box_shadow']] ) {
        $shadow_style = 'box-shadow:' . $shadows[$atts['box_shadow']] . ';';
    }

    $width_class  = 'mars-col-' . str_replace('/', '-', $atts['width']);
    $tablet_class = 'mars-col-tab-' . str_replace('/', '-', $atts['tablet_width']);
    $mobile_class = 'mars-col-mob-' . str_replace('/', '-', $atts['mobile_width']);
    $valign_class = 'mars-valign-' . esc_attr($atts['vertical_align']);
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, "mars-column {$width_class} {$tablet_class} {$mobile_class} {$valign_class}");

    // Ако има сянка, добавяме малко padding на wrapper-а за да не се отрязва
    $wrapper_style = $shadow_style ? $shadow_style . 'overflow:visible;' : '';

    return "<div class='{$wrapper_class}' style='{$wrapper_style}'><div class='mars-col-inner' style='{$style}'>" . do_shortcode($content) . "</div></div>";
}

/* ===================== TEXT ===================== */
function marsislav_pb_shortcode_text( $atts, $content = null ) {
    $atts = shortcode_atts(['css_animation' => 'none', 'el_class' => ''], $atts);
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-text-block');
    return "<div class='{$wrapper_class}'>" . wpautop( do_shortcode( marsislav_pb_decode_content($content) ) ) . "</div>";
}

/* ===================== BUTTON ===================== */
function marsislav_pb_shortcode_button( $atts ) {
    $atts = shortcode_atts([
        'text'       => 'Кликни тук',
        'url'        => '#',
        'target'     => '_self',
        'color'      => '#0073aa',
        'text_color' => '#ffffff',
        'size'       => 'medium',
        'style'      => 'filled',
        'icon'       => '',
        'align'      => 'left',
        'css_animation' => 'none',
        'el_class'   => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-btn-wrapper');
    $sizes = [ 'small' => '8px 16px', 'medium' => '12px 28px', 'large' => '16px 40px', 'xlarge' => '20px 55px' ];
    $padding = $sizes[$atts['size']] ?? '12px 28px';

    if ( $atts['style'] === 'outline' ) {
        $btn_style = "border:2px solid {$atts['color']}; color:{$atts['color']}; background:transparent; padding:{$padding};";
    } elseif ( $atts['style'] === 'ghost' ) {
        $btn_style = "border:2px solid rgba(255,255,255,0.7); color:#fff; background:transparent; padding:{$padding};";
    } else {
        $btn_style = "background-color:{$atts['color']}; color:{$atts['text_color']}; padding:{$padding};";
    }

    $icon_html = !empty($atts['icon']) ? '<span class="dashicons ' . esc_attr($atts['icon']) . '" style="margin-right:6px;vertical-align:middle;"></span>' : '';
    $rel = ( $atts['target'] === '_blank' ) ? ' rel="noopener"' : '';

    return "<div class='{$wrapper_class}' style='text-align:{$atts['align']};margin:10px 0;'><a href='" . esc_url($atts['url']) . "' target='" . esc_attr($atts['target']) . "'{$rel} class='mars-btn mars-btn-{$atts['style']}' style='{$btn_style}'>{$icon_html}" . esc_html($atts['text']) . "</a></div>";
}

/* ===================== IMAGE ===================== */
function marsislav_pb_shortcode_image( $atts ) {
    $atts = shortcode_atts([
        'url'        => '',
        'link'       => '',
        'link_target'=> '_self',
        'alt'        => '',
        'align'      => 'center',
        'img_style'  => 'default',
        'width'      => '',
        'css_animation' => 'none',
        'el_class'   => '',
    ], $atts);

    if ( empty($atts['url']) ) return '';

    $img_class = 'mars-img mars-img-style-' . esc_attr($atts['img_style']);
    $width_style = !empty($atts['width']) ? 'width:' . esc_attr($atts['width']) . ';' : 'max-width:100%;';
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-image-wrapper');
    $img = "<img src='" . esc_url($atts['url']) . "' class='{$img_class}' style='{$width_style}height:auto;' alt='" . esc_attr($atts['alt']) . "' />";

    if ( !empty($atts['link']) ) {
        $img = "<a href='" . esc_url($atts['link']) . "' target='" . esc_attr($atts['link_target']) . "'>{$img}</a>";
    }

    // FIX: text-align не работи на display:block елементи (каквото е <img class="mars-img">).
    // Използваме flexbox за правилно подравняване ляво/дясно/център.
    $align_map = [
        'left'   => 'flex-start',
        'center' => 'center',
        'right'  => 'flex-end',
    ];
    $justify = $align_map[ $atts['align'] ] ?? 'center';

    return "<div class='{$wrapper_class}' style='margin:15px 0;display:flex;justify-content:{$justify};'>{$img}</div>";
}

/* ===================== SPACER ===================== */
function marsislav_pb_shortcode_spacer( $atts ) {
    $atts = shortcode_atts(['height' => '30px', 'el_class' => ''], $atts);
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-spacer');
    return "<div class='{$wrapper_class}' style='height:" . esc_attr($atts['height']) . ";width:100%;clear:both;'></div>";
}

/* ===================== DIVIDER ===================== */
function marsislav_pb_shortcode_divider( $atts ) {
    $atts = shortcode_atts([
        'color'     => '#dddddd',
        'thickness' => '1px',
        'style'     => 'solid',
        'width'     => '100%',
        'align'     => 'center',
        'css_animation' => 'none',
        'el_class'  => '',
    ], $atts);
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-divider');
    return "<hr class='{$wrapper_class}' style='border:none;border-top:" . esc_attr($atts['thickness']) . " " . esc_attr($atts['style']) . " " . esc_attr($atts['color']) . ";margin:20px auto;width:" . esc_attr($atts['width']) . ";clear:both;' />";
}

/* ===================== INFOBOX ===================== */
function marsislav_pb_shortcode_infobox( $atts, $content = null ) {
    $atts = shortcode_atts([
        'icon'       => 'dashicons-star-filled',
        'title'      => 'Заглавие',
        'icon_color' => '#0073aa',
        'icon_bg'    => '',
        'icon_size'  => '45',
        'style'      => 'default',
        'css_animation' => 'none',
        'el_class'   => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-infobox mars-infobox-style-' . esc_attr($atts['style']));
    $icon_bg_style = !empty($atts['icon_bg']) ? "background:" . esc_attr($atts['icon_bg']) . ";border-radius:50%;padding:15px;display:inline-flex;" : '';
    $icon_size = (int)$atts['icon_size'];

    return "<div class='{$wrapper_class}'>" .
        "<div class='mars-infobox-icon' style='color:" . esc_attr($atts['icon_color']) . ";'>" .
        "<span style='{$icon_bg_style}'><span class='dashicons " . esc_attr($atts['icon']) . "' style='font-size:{$icon_size}px;width:{$icon_size}px;height:{$icon_size}px;'></span></span>" .
        "</div>" .
        "<h3 class='mars-infobox-title'>" . esc_html($atts['title']) . "</h3>" .
        "<div class='mars-infobox-text'>" . wpautop( do_shortcode( marsislav_pb_decode_content($content) ) ) . "</div>" .
        "</div>";
}

/* ===================== GMAP ===================== */
function marsislav_pb_shortcode_gmap( $atts ) {
    $atts = shortcode_atts(['iframe_url' => '', 'height' => '300px', 'css_animation' => 'none', 'el_class' => ''], $atts);
    if ( empty($atts['iframe_url']) ) return '';
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-gmap-wrapper');
    $url = $atts['iframe_url'];
    if ( preg_match('/src="([^"]+)"/', $url, $match) ) { $url = $match[1]; }
    return "<div class='{$wrapper_class}' style='margin:15px 0;'><iframe src='" . esc_url($url) . "' width='100%' height='" . esc_attr($atts['height']) . "' style='border:0;' allowfullscreen='' loading='lazy'></iframe></div>";
}

/* ===================== ACCORDION ===================== */
function marsislav_pb_shortcode_accordion( $atts, $content = null ) {
    $atts = shortcode_atts(['style' => 'default', 'css_animation' => 'none', 'el_class' => ''], $atts);
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-accordion mars-accordion-style-' . esc_attr($atts['style']));
    $items = json_decode( marsislav_pb_decode_content($content), true );
    if ( !$items || !is_array($items) ) return '';
    $out = "<div class='{$wrapper_class}'>";
    foreach ( $items as $index => $item ) {
        $active = ($index === 0) ? 'active' : '';
        $display = ($index === 0) ? 'display:block;' : 'display:none;';
        $out .= "<div class='mars-acc-item {$active}'>" .
            "<div class='mars-acc-header'>" . esc_html($item['title']) . " <span class='dashicons dashicons-arrow-down-alt2'></span></div>" .
            "<div class='mars-acc-content' style='{$display}'>" . wpautop(do_shortcode($item['content'])) . "</div>" .
            "</div>";
    }
    return $out . "</div>";
}

/* ===================== TABS ===================== */
function marsislav_pb_shortcode_tabs( $atts, $content = null ) {
    $atts = shortcode_atts(['style' => 'default', 'css_animation' => 'none', 'el_class' => ''], $atts);
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-tabs mars-tabs-style-' . esc_attr($atts['style']));
    $items = json_decode( marsislav_pb_decode_content($content), true );
    if ( !$items || !is_array($items) ) return '';
    $nav = "<ul class='mars-tabs-nav'>"; $panels = "<div class='mars-tabs-panels'>";
    foreach ( $items as $index => $item ) {
        $active = ($index === 0) ? 'active' : '';
        $display = ($index === 0) ? 'display:block;' : 'display:none;';
        $nav .= "<li class='mars-tab-btn {$active}' data-index='{$index}'>" . esc_html($item['title']) . "</li>";
        $panels .= "<div class='mars-tab-panel {$active}' data-index='{$index}' style='{$display}'>" . wpautop(do_shortcode($item['content'])) . "</div>";
    }
    return "<div class='{$wrapper_class}'>{$nav}</ul>{$panels}</div></div>";
}

/* ===================== SLIDER ===================== */
function marsislav_pb_shortcode_slider( $atts ) {
    $atts = shortcode_atts([
        'images'        => '',
        'height'        => '400px',
        'autoplay'      => 'false',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    if ( empty($atts['images']) ) return '';
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-slider');
    $images = explode(',', $atts['images']);
    $autoplay = ($atts['autoplay'] === 'true') ? 'data-autoplay="true"' : '';

    $out = "<div class='{$wrapper_class}' style='height:" . esc_attr($atts['height']) . ";' {$autoplay}><div class='mars-slider-track'>";
    foreach ( $images as $img_url ) {
        $out .= "<div class='mars-slide' style='background-image:url(" . esc_url(trim($img_url)) . ");'></div>";
    }
    $out .= "</div>";
    if ( count($images) > 1 ) {
        $out .= "<button class='mars-slider-prev'>&#10094;</button><button class='mars-slider-next'>&#10095;</button>";
        $out .= "<div class='mars-slider-dots'>";
        foreach ( $images as $i => $img ) {
            $out .= "<span class='mars-dot" . ($i === 0 ? ' active' : '') . "' data-index='{$i}'></span>";
        }
        $out .= "</div>";
    }
    return $out . "</div>";
}

/* ===================== COUNTER ===================== */
function marsislav_pb_shortcode_counter( $atts ) {
    $atts = shortcode_atts([
        'number'        => '100',
        'suffix'        => '',
        'prefix'        => '',
        'title'         => 'Заглавие',
        'color'         => '#0073aa',
        'icon'          => '',
        'duration'      => '2000',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-counter');
    $icon_html = !empty($atts['icon']) ? "<span class='dashicons " . esc_attr($atts['icon']) . " mars-counter-icon' style='color:" . esc_attr($atts['color']) . ";'></span>" : '';

    return "<div class='{$wrapper_class}'>" .
        $icon_html .
        "<div class='mars-counter-number' style='color:" . esc_attr($atts['color']) . ";' data-target='" . esc_attr($atts['number']) . "' data-duration='" . esc_attr($atts['duration']) . "'>" .
        "<span class='mars-counter-prefix'>" . esc_html($atts['prefix']) . "</span>" .
        "<span class='mars-counter-value'>0</span>" .
        "<span class='mars-counter-suffix'>" . esc_html($atts['suffix']) . "</span>" .
        "</div>" .
        "<p class='mars-counter-title'>" . esc_html($atts['title']) . "</p>" .
        "</div>";
}

/* ===================== TESTIMONIAL ===================== */
function marsislav_pb_shortcode_testimonial( $atts, $content = null ) {
    $atts = shortcode_atts([
        'name'          => 'Клиент',
        'role'          => '',
        'avatar'        => '',
        'rating'        => '5',
        'style'         => 'card',
        'accent_color'  => '#0073aa',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-testimonial mars-testimonial-style-' . esc_attr($atts['style']));
    $text = wpautop( do_shortcode( marsislav_pb_decode_content($content) ) );

    $stars = '';
    for ( $i = 1; $i <= 5; $i++ ) {
        $stars .= '<span class="mars-star' . ($i <= (int)$atts['rating'] ? ' active' : '') . '">★</span>';
    }

    $avatar_html = !empty($atts['avatar'])
        ? "<img src='" . esc_url($atts['avatar']) . "' class='mars-testimonial-avatar' alt='" . esc_attr($atts['name']) . "' />"
        : "<div class='mars-testimonial-avatar mars-avatar-placeholder' style='background:" . esc_attr($atts['accent_color']) . ";'>" . esc_html(mb_substr($atts['name'], 0, 1)) . "</div>";

    return "<div class='{$wrapper_class}' style='--mars-accent:" . esc_attr($atts['accent_color']) . ";'>" .
        "<div class='mars-testimonial-stars'>{$stars}</div>" .
        "<div class='mars-testimonial-text'>{$text}</div>" .
        "<div class='mars-testimonial-author'>" .
        $avatar_html .
        "<div class='mars-testimonial-info'><strong class='mars-testimonial-name'>" . esc_html($atts['name']) . "</strong>" .
        ( !empty($atts['role']) ? "<span class='mars-testimonial-role'>" . esc_html($atts['role']) . "</span>" : '' ) .
        "</div></div></div>";
}

/* ===================== CTA (Call to Action) ===================== */
function marsislav_pb_shortcode_cta( $atts, $content = null ) {
    $atts = shortcode_atts([
        'title'         => 'Готов ли си да започнеш?',
        'btn_text'      => 'Свържи се с нас',
        'btn_url'       => '#',
        'btn_color'     => '#ffffff',
        'btn_text_color'=> '#0073aa',
        'bg_color'      => '#0073aa',
        'text_color'    => '#ffffff',
        'style'         => 'inline',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-cta mars-cta-style-' . esc_attr($atts['style']));
    $text = marsislav_pb_decode_content($content);

    return "<div class='{$wrapper_class}' style='background:" . esc_attr($atts['bg_color']) . ";color:" . esc_attr($atts['text_color']) . ";'>" .
        "<div class='mars-cta-content'>" .
        "<h3 class='mars-cta-title'>" . esc_html($atts['title']) . "</h3>" .
        ( !empty($text) ? "<div class='mars-cta-text'>" . wp_kses_post(wpautop($text)) . "</div>" : '' ) .
        "</div>" .
        "<div class='mars-cta-action'>" .
        "<a href='" . esc_url($atts['btn_url']) . "' class='mars-btn mars-cta-btn' style='background:" . esc_attr($atts['btn_color']) . ";color:" . esc_attr($atts['btn_text_color']) . ";'>" . esc_html($atts['btn_text']) . "</a>" .
        "</div></div>";
}

/* ===================== VIDEO ===================== */
function marsislav_pb_shortcode_video( $atts ) {
    $atts = shortcode_atts([
        'url'           => '',
        'type'          => 'youtube',
        'ratio'         => '16:9',
        'autoplay'      => 'false',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    if ( empty($atts['url']) ) return '';

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-video-wrapper');
    $ratios = [ '16:9' => '56.25%', '4:3' => '75%', '1:1' => '100%', '21:9' => '42.85%' ];
    $padding = $ratios[$atts['ratio']] ?? '56.25%';

    $autoplay_param = ($atts['autoplay'] === 'true') ? '?autoplay=1&mute=1' : '';
    $embed_url = '';

    if ( $atts['type'] === 'youtube' ) {
        preg_match('/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/', $atts['url'], $m);
        if ( !empty($m[1]) ) $embed_url = 'https://www.youtube.com/embed/' . $m[1] . $autoplay_param;
    } elseif ( $atts['type'] === 'vimeo' ) {
        preg_match('/vimeo\.com\/(\d+)/', $atts['url'], $m);
        if ( !empty($m[1]) ) $embed_url = 'https://player.vimeo.com/video/' . $m[1] . ($autoplay_param ? '?autoplay=1&muted=1' : '');
    } else {
        // self-hosted
        return "<div class='{$wrapper_class}' style='margin:15px 0;'><video controls style='width:100%;max-width:100%;border-radius:6px;'><source src='" . esc_url($atts['url']) . "'></video></div>";
    }

    if ( empty($embed_url) ) return '';

    return "<div class='{$wrapper_class}' style='margin:15px 0;'>" .
        "<div class='mars-video-responsive' style='padding-bottom:{$padding};'>" .
        "<iframe src='" . esc_url($embed_url) . "' frameborder='0' allow='accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture' allowfullscreen></iframe>" .
        "</div></div>";
}
/* ===================== PROGRESS BAR ===================== */
function marsislav_pb_shortcode_progress_bar( $atts ) {
    $atts = shortcode_atts([
        'title'         => '',
        'value'         => '50',
        'color'         => '#0073aa',
        'bg_color'      => '#e5e7eb',
        'height'        => '20',
        'striped'       => 'false',
        'animated'      => 'true',
        'show_value'    => 'true',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-progress-bar-wrap');
    $value = min(100, max(0, (int)$atts['value']));
    $height = (int)$atts['height'];
    $striped_class = ($atts['striped'] === 'true') ? ' mars-progress-striped' : '';
    $animated_class = ($atts['animated'] === 'true') ? ' mars-progress-animated' : '';
    $title_html = !empty($atts['title']) ? "<div class='mars-progress-title'>" . esc_html($atts['title']) . "</div>" : '';
    $value_html = ($atts['show_value'] === 'true') ? "<span class='mars-progress-value'>{$value}%</span>" : '';

    return "<div class='{$wrapper_class}'>{$title_html}<div class='mars-progress-track' style='background:" . esc_attr($atts['bg_color']) . ";height:{$height}px;border-radius:{$height}px;overflow:hidden;'><div class='mars-progress-fill{$striped_class}{$animated_class}' data-value='{$value}' style='width:0%;height:100%;background:" . esc_attr($atts['color']) . ";border-radius:{$height}px;transition:width 1.5s ease;display:flex;align-items:center;justify-content:flex-end;padding-right:8px;'>{$value_html}</div></div></div>";
}

/* ===================== PRICING TABLE ===================== */
function marsislav_pb_shortcode_pricing_table( $atts, $content = null ) {
    $atts = shortcode_atts([
        'title'          => 'Basic',
        'price'          => '29',
        'currency'       => '$',
        'period'         => '/мес.',
        'featured'       => 'false',
        'featured_label' => 'Популярен',
        'btn_text'       => 'Избери План',
        'btn_url'        => '#',
        'btn_color'      => '#0073aa',
        'header_bg'      => '#0073aa',
        'header_color'   => '#ffffff',
        'style'          => 'default',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-pricing-table mars-pricing-' . esc_attr($atts['style']));
    $featured_class = ($atts['featured'] === 'true') ? ' mars-pricing-featured' : '';
    $featured_badge = ($atts['featured'] === 'true') ? "<div class='mars-pricing-badge'>" . esc_html($atts['featured_label']) . "</div>" : '';
    $decoded = marsislav_pb_decode_content($content);
    $features = array_filter(array_map('trim', explode("\n", strip_tags($decoded))));

    $features_html = "<ul class='mars-pricing-features'>";
    foreach ($features as $f) {
        if (empty($f)) continue;
        $icon = (strpos($f, '✗') === 0 || strpos($f, '✘') === 0) ? '✗' : '✓';
        $class = ($icon === '✗') ? 'mars-feature-disabled' : '';
        $text = ltrim($f, '✓✗✘ ');
        $features_html .= "<li class='{$class}'><span class='mars-feature-icon'>{$icon}</span> " . esc_html($text) . "</li>";
    }
    $features_html .= "</ul>";

    return "<div class='{$wrapper_class}{$featured_class}'>{$featured_badge}<div class='mars-pricing-header' style='background:" . esc_attr($atts['header_bg']) . ";color:" . esc_attr($atts['header_color']) . ";'><h3 class='mars-pricing-plan'>" . esc_html($atts['title']) . "</h3><div class='mars-pricing-price'><span class='mars-pricing-currency'>" . esc_html($atts['currency']) . "</span><span class='mars-pricing-amount'>" . esc_html($atts['price']) . "</span><span class='mars-pricing-period'>" . esc_html($atts['period']) . "</span></div></div>{$features_html}<div class='mars-pricing-footer'><a href='" . esc_url($atts['btn_url']) . "' class='mars-btn' style='background:" . esc_attr($atts['btn_color']) . ";color:#fff;padding:12px 30px;width:80%;text-align:center;'>" . esc_html($atts['btn_text']) . "</a></div></div>";
}

/* ===================== TEAM MEMBER ===================== */
function marsislav_pb_shortcode_team_member( $atts, $content = null ) {
    $atts = shortcode_atts([
        'name'           => 'Име',
        'role'           => 'Позиция',
        'image'          => '',
        'style'          => 'card',
        'facebook'       => '',
        'twitter'        => '',
        'linkedin'       => '',
        'instagram'      => '',
        'email'          => '',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-team-member mars-team-' . esc_attr($atts['style']));
    $img_html = !empty($atts['image']) ? "<img src='" . esc_url($atts['image']) . "' alt='" . esc_attr($atts['name']) . "' class='mars-team-photo' />" : "<div class='mars-team-photo-placeholder'>" . mb_substr($atts['name'], 0, 1) . "</div>";
    $bio = !empty($content) ? "<p class='mars-team-bio'>" . wp_kses_post(marsislav_pb_decode_content($content)) . "</p>" : '';

    $social = '';
    $links = ['facebook' => '🔵', 'twitter' => '🐦', 'linkedin' => '🔗', 'instagram' => '📷'];
    foreach ($links as $key => $icon) {
        if (!empty($atts[$key])) {
            $social .= "<a href='" . esc_url($atts[$key]) . "' target='_blank' rel='noopener' class='mars-social-link mars-social-{$key}'>{$icon}</a>";
        }
    }
    if (!empty($atts['email'])) {
        $social .= "<a href='mailto:" . esc_attr($atts['email']) . "' class='mars-social-link mars-social-email'>✉</a>";
    }
    $social_html = !empty($social) ? "<div class='mars-team-social'>{$social}</div>" : '';

    return "<div class='{$wrapper_class}'><div class='mars-team-image-wrap'>{$img_html}</div><div class='mars-team-info'><h4 class='mars-team-name'>" . esc_html($atts['name']) . "</h4><span class='mars-team-role'>" . esc_html($atts['role']) . "</span>{$bio}{$social_html}</div></div>";
}

/* ===================== ICON LIST ===================== */
function marsislav_pb_shortcode_icon_list( $atts, $content = null ) {
    $atts = shortcode_atts([
        'icon_color'     => '#0073aa',
        'icon_size'      => '18',
        'spacing'        => '12',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-icon-list');
    $items = json_decode(marsislav_pb_decode_content($content), true);
    if (!$items || !is_array($items)) return '';

    $size = (int)$atts['icon_size'];
    $out = "<ul class='{$wrapper_class}' style='list-style:none;padding:0;margin:0;'>";
    foreach ($items as $item) {
        $icon = !empty($item['icon']) ? $item['icon'] : 'dashicons-yes';
        $text = !empty($item['text']) ? $item['text'] : '';
        $link = !empty($item['link']) ? $item['link'] : '';
        $text_html = !empty($link) ? "<a href='" . esc_url($link) . "'>" . esc_html($text) . "</a>" : esc_html($text);
        $out .= "<li style='display:flex;align-items:center;gap:10px;margin-bottom:" . esc_attr($atts['spacing']) . "px;'><span class='dashicons " . esc_attr($icon) . "' style='color:" . esc_attr($atts['icon_color']) . ";font-size:{$size}px;width:{$size}px;height:{$size}px;flex-shrink:0;'></span><span>{$text_html}</span></li>";
    }
    return $out . "</ul>";
}

/* ===================== ALERT / MESSAGE BOX ===================== */
function marsislav_pb_shortcode_alert( $atts, $content = null ) {
    $atts = shortcode_atts([
        'type'           => 'info',
        'title'          => '',
        'dismissible'    => 'false',
        'icon'           => 'auto',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $type_config = [
        'info'    => ['bg' => '#eff6ff', 'border' => '#3b82f6', 'color' => '#1e40af', 'icon' => 'dashicons-info'],
        'success' => ['bg' => '#f0fdf4', 'border' => '#22c55e', 'color' => '#166534', 'icon' => 'dashicons-yes-alt'],
        'warning' => ['bg' => '#fffbeb', 'border' => '#f59e0b', 'color' => '#92400e', 'icon' => 'dashicons-warning'],
        'error'   => ['bg' => '#fef2f2', 'border' => '#ef4444', 'color' => '#991b1b', 'icon' => 'dashicons-dismiss'],
    ];
    $cfg = $type_config[$atts['type']] ?? $type_config['info'];
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-alert mars-alert-' . esc_attr($atts['type']));
    $icon = ($atts['icon'] === 'auto') ? $cfg['icon'] : $atts['icon'];
    $icon_html = !empty($icon) ? "<span class='dashicons " . esc_attr($icon) . "' style='font-size:20px;width:20px;height:20px;flex-shrink:0;'></span>" : '';
    $title_html = !empty($atts['title']) ? "<strong>" . esc_html($atts['title']) . "</strong> " : '';
    $close_html = ($atts['dismissible'] === 'true') ? "<button class='mars-alert-close' onclick='this.parentElement.style.display=\"none\"' style='background:none;border:none;font-size:18px;cursor:pointer;color:inherit;opacity:0.6;padding:0 4px;'>×</button>" : '';

    return "<div class='{$wrapper_class}' style='display:flex;align-items:flex-start;gap:12px;padding:16px 20px;border-left:4px solid " . esc_attr($cfg['border']) . ";background:" . esc_attr($cfg['bg']) . ";color:" . esc_attr($cfg['color']) . ";border-radius:6px;margin:15px 0;font-size:14px;line-height:1.6;'>{$icon_html}<div style='flex:1;'>{$title_html}" . wp_kses_post(marsislav_pb_decode_content($content)) . "</div>{$close_html}</div>";
}

/* ===================== SOCIAL ICONS ===================== */
function marsislav_pb_shortcode_social_icons( $atts ) {
    $atts = shortcode_atts([
        'facebook'       => '',
        'twitter'        => '',
        'instagram'      => '',
        'linkedin'       => '',
        'youtube'        => '',
        'tiktok'         => '',
        'github'         => '',
        'website'        => '',
        'size'           => '36',
        'style'          => 'colored',
        'align'          => 'center',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-social-icons');
    $size = (int)$atts['size'];
    $networks = [
        'facebook'  => ['label' => 'Facebook',  'color' => '#1877f2', 'icon' => '📘'],
        'twitter'   => ['label' => 'Twitter/X', 'color' => '#000000', 'icon' => '𝕏'],
        'instagram' => ['label' => 'Instagram', 'color' => '#e4405f', 'icon' => '📷'],
        'linkedin'  => ['label' => 'LinkedIn',  'color' => '#0a66c2', 'icon' => '💼'],
        'youtube'   => ['label' => 'YouTube',   'color' => '#ff0000', 'icon' => '▶️'],
        'tiktok'    => ['label' => 'TikTok',    'color' => '#000000', 'icon' => '🎵'],
        'github'    => ['label' => 'GitHub',    'color' => '#333333', 'icon' => '🐙'],
        'website'   => ['label' => 'Website',   'color' => '#0073aa', 'icon' => '🌐'],
    ];

    $icons_html = '';
    foreach ($networks as $key => $net) {
        if (empty($atts[$key])) continue;
        $bg = ($atts['style'] === 'colored') ? "background:{$net['color']};color:#fff;" : "background:#f3f4f6;color:#333;";
        $icons_html .= "<a href='" . esc_url($atts[$key]) . "' target='_blank' rel='noopener' title='" . esc_attr($net['label']) . "' style='{$bg}display:inline-flex;align-items:center;justify-content:center;width:{$size}px;height:{$size}px;border-radius:50%;text-decoration:none;font-size:" . ($size * 0.45) . "px;transition:all 0.25s;'>{$net['icon']}</a>";
    }

    return "<div class='{$wrapper_class}' style='display:flex;gap:10px;justify-content:" . esc_attr($atts['align']) . ";flex-wrap:wrap;margin:15px 0;'>{$icons_html}</div>";
}

/* ===================== CUSTOM HEADING ===================== */
function marsislav_pb_shortcode_heading( $atts ) {
    $atts = shortcode_atts([
        'text'           => 'Заглавие',
        'subtitle'       => '',
        'tag'            => 'h2',
        'align'          => 'center',
        'color'          => '',
        'font_size'      => '',
        'font_weight'    => '700',
        'letter_spacing' => '',
        'text_transform' => '',
        'line'           => 'none',
        'line_color'     => '#0073aa',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-heading');
    $allowed_tags = ['h1','h2','h3','h4','h5','h6','p','div'];
    $tag = in_array($atts['tag'], $allowed_tags) ? $atts['tag'] : 'h2';

    $style = "text-align:" . esc_attr($atts['align']) . ";";
    if (!empty($atts['color'])) $style .= "color:" . esc_attr($atts['color']) . ";";
    if (!empty($atts['font_size'])) $style .= "font-size:" . esc_attr($atts['font_size']) . ";";
    if (!empty($atts['font_weight'])) $style .= "font-weight:" . esc_attr($atts['font_weight']) . ";";
    if (!empty($atts['letter_spacing'])) $style .= "letter-spacing:" . esc_attr($atts['letter_spacing']) . ";";
    if (!empty($atts['text_transform'])) $style .= "text-transform:" . esc_attr($atts['text_transform']) . ";";

    $subtitle_html = !empty($atts['subtitle']) ? "<p class='mars-heading-subtitle' style='text-align:" . esc_attr($atts['align']) . ";color:#6b7280;font-size:16px;margin-top:8px;'>" . esc_html($atts['subtitle']) . "</p>" : '';

    $line_html = '';
    if ($atts['line'] !== 'none') {
        $line_style = "display:block;width:60px;height:3px;background:" . esc_attr($atts['line_color']) . ";border-radius:3px;margin:12px " . ($atts['align'] === 'center' ? 'auto' : ($atts['align'] === 'right' ? '0 0 auto' : 'auto 0')) . ";";
        if ($atts['line'] === 'double') $line_style = "display:block;width:60px;height:3px;background:" . esc_attr($atts['line_color']) . ";border-radius:3px;margin:12px " . ($atts['align'] === 'center' ? 'auto' : '0') . ";box-shadow:0 6px 0 " . esc_attr($atts['line_color']) . ";";
        $line_html = "<span style='{$line_style}'></span>";
    }

    // Add id attribute so TOC can link to this heading
    $heading_id = 'mars-heading-' . sanitize_title( $atts['text'] );
    return "<div class='{$wrapper_class}' style='margin:20px 0;'><{$tag} id='{$heading_id}' style='{$style}margin:0;'>" . esc_html($atts['text']) . "</{$tag}>{$line_html}{$subtitle_html}</div>";
}

/* ===================== FLIP BOX ===================== */
function marsislav_pb_shortcode_flipbox( $atts, $content = null ) {
    $atts = shortcode_atts([
        'front_title'    => 'Предна страна',
        'front_icon'     => 'dashicons-star-filled',
        'front_bg'       => '#0073aa',
        'front_color'    => '#ffffff',
        'back_title'     => 'Задна страна',
        'back_bg'        => '#1d2327',
        'back_color'     => '#ffffff',
        'back_btn_text'  => 'Научи повече',
        'back_btn_url'   => '#',
        'height'         => '280',
        'direction'       => 'horizontal',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-flipbox');
    $h = (int)$atts['height'];
    $back_content = !empty($content) ? wp_kses_post(marsislav_pb_decode_content($content)) : '';
    $btn_html = !empty($atts['back_btn_text']) ? "<a href='" . esc_url($atts['back_btn_url']) . "' class='mars-btn' style='background:rgba(255,255,255,0.2);color:#fff;padding:10px 24px;margin-top:15px;display:inline-block;border:1px solid rgba(255,255,255,0.4);'>" . esc_html($atts['back_btn_text']) . "</a>" : '';
    $rotate = ($atts['direction'] === 'vertical') ? 'rotateX(180deg)' : 'rotateY(180deg)';

    return "<div class='{$wrapper_class}' style='perspective:1000px;height:{$h}px;margin:15px 0;'>" .
        "<div class='mars-flipbox-inner' style='position:relative;width:100%;height:100%;transition:transform 0.6s;transform-style:preserve-3d;' data-rotate='{$rotate}'>" .
        "<div class='mars-flipbox-front' style='position:absolute;width:100%;height:100%;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px;background:" . esc_attr($atts['front_bg']) . ";color:" . esc_attr($atts['front_color']) . ";border-radius:8px;text-align:center;'><span class='dashicons " . esc_attr($atts['front_icon']) . "' style='font-size:40px;width:40px;height:40px;margin-bottom:15px;'></span><h3 style='margin:0;font-size:20px;color:inherit;'>" . esc_html($atts['front_title']) . "</h3></div>" .
        "<div class='mars-flipbox-back' style='position:absolute;width:100%;height:100%;backface-visibility:hidden;transform:{$rotate};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px;background:" . esc_attr($atts['back_bg']) . ";color:" . esc_attr($atts['back_color']) . ";border-radius:8px;text-align:center;'><h3 style='margin:0 0 10px;font-size:20px;color:inherit;'>" . esc_html($atts['back_title']) . "</h3><p style='margin:0;opacity:0.85;font-size:14px;line-height:1.6;'>{$back_content}</p>{$btn_html}</div>" .
        "</div></div>";
}

/* ===================== BEFORE/AFTER IMAGE ===================== */
function marsislav_pb_shortcode_before_after( $atts ) {
    $atts = shortcode_atts([
        'before_image'   => '',
        'after_image'    => '',
        'before_label'   => 'Преди',
        'after_label'    => 'След',
        'height'         => '400',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    if (empty($atts['before_image']) || empty($atts['after_image'])) return '';

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-before-after');
    $h = (int)$atts['height'];
    $id = 'mars-ba-' . wp_unique_id();

    return "<div class='{$wrapper_class}' id='{$id}' style='position:relative;overflow:hidden;height:{$h}px;border-radius:8px;margin:15px 0;cursor:ew-resize;user-select:none;'>" .
        "<div style='position:absolute;top:0;left:0;width:100%;height:100%;'><img src='" . esc_url($atts['after_image']) . "' style='width:100%;height:100%;object-fit:cover;display:block;' alt='" . esc_attr($atts['after_label']) . "' /></div>" .
        "<div class='mars-ba-before' style='position:absolute;top:0;left:0;width:50%;height:100%;overflow:hidden;'><img src='" . esc_url($atts['before_image']) . "' style='width:100%;max-width:none;height:100%;object-fit:cover;display:block;' alt='" . esc_attr($atts['before_label']) . "' /></div>" .
        "<div class='mars-ba-slider' style='position:absolute;top:0;left:50%;width:4px;height:100%;background:#fff;cursor:ew-resize;z-index:2;transform:translateX(-50%);'><div style='position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:40px;height:40px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,0.3);font-size:14px;'>⇔</div></div>" .
        "<span style='position:absolute;top:12px;left:12px;background:rgba(0,0,0,0.6);color:#fff;padding:4px 12px;border-radius:4px;font-size:12px;font-weight:600;z-index:1;'>" . esc_html($atts['before_label']) . "</span>" .
        "<span style='position:absolute;top:12px;right:12px;background:rgba(0,0,0,0.6);color:#fff;padding:4px 12px;border-radius:4px;font-size:12px;font-weight:600;z-index:1;'>" . esc_html($atts['after_label']) . "</span>" .
        "</div>";
}

/* ===================== SEPARATOR WITH TEXT ===================== */
function marsislav_pb_shortcode_separator_text( $atts ) {
    $atts = shortcode_atts([
        'text'           => '',
        'icon'           => '',
        'color'          => '#e5e7eb',
        'text_color'     => '#6b7280',
        'thickness'      => '1',
        'style'          => 'solid',
        'align'          => 'center',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-separator-text');
    $line_style = "flex:1;height:0;border-top:" . (int)$atts['thickness'] . "px " . esc_attr($atts['style']) . " " . esc_attr($atts['color']) . ";";
    $center_html = '';
    if (!empty($atts['text'])) {
        $center_html = "<span style='padding:0 20px;color:" . esc_attr($atts['text_color']) . ";font-size:14px;font-weight:500;white-space:nowrap;'>" . esc_html($atts['text']) . "</span>";
    } elseif (!empty($atts['icon'])) {
        $center_html = "<span class='dashicons " . esc_attr($atts['icon']) . "' style='padding:0 15px;color:" . esc_attr($atts['text_color']) . ";font-size:20px;width:20px;height:20px;'></span>";
    }

    return "<div class='{$wrapper_class}' style='display:flex;align-items:center;margin:25px 0;'><span style='{$line_style}'></span>{$center_html}<span style='{$line_style}'></span></div>";
}


/* ===================== COUNTDOWN TIMER ===================== */
function marsislav_pb_shortcode_countdown( $atts ) {
    $atts = shortcode_atts([
        'date'           => '',
        'title'          => '',
        'bg_color'       => '#1f2937',
        'text_color'     => '#ffffff',
        'label_color'    => '#9ca3af',
        'accent_color'   => '#3b82f6',
        'size'           => 'medium',
        'expired_text'   => 'Времето изтече!',
        'css_animation'  => 'none',
        'el_class'       => '',
    ], $atts);

    if (empty($atts['date'])) return '<p style="color:red;">Задай целева дата за обратното броене.</p>';

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-countdown');
    $id = 'mars-cd-' . wp_unique_id();
    $sizes = ['small'=>['num'=>'28px','label'=>'11px','pad'=>'12px 16px','gap'=>'8px'],
              'medium'=>['num'=>'42px','label'=>'13px','pad'=>'16px 24px','gap'=>'12px'],
              'large'=>['num'=>'56px','label'=>'15px','pad'=>'20px 32px','gap'=>'16px']];
    $s = $sizes[$atts['size']] ?? $sizes['medium'];

    $title_html = !empty($atts['title']) ? "<div style='text-align:center;margin-bottom:16px;font-size:22px;font-weight:700;color:" . esc_attr($atts['text_color']) . ";'>" . esc_html($atts['title']) . "</div>" : '';

    $labels = ['Дни','Часа','Минути','Секунди'];
    $fields = ['days','hours','minutes','seconds'];
    $boxes = '';
    foreach ($fields as $i => $f) {
        $boxes .= "<div style='background:" . esc_attr($atts['bg_color']) . ";padding:{$s['pad']};border-radius:12px;text-align:center;min-width:70px;border:1px solid " . esc_attr($atts['accent_color']) . "33;'>" .
            "<div class='mars-cd-{$f}' style='font-size:{$s['num']};font-weight:800;color:" . esc_attr($atts['text_color']) . ";line-height:1.1;font-variant-numeric:tabular-nums;'>00</div>" .
            "<div style='font-size:{$s['label']};color:" . esc_attr($atts['label_color']) . ";margin-top:4px;text-transform:uppercase;letter-spacing:1px;'>{$labels[$i]}</div>" .
            "</div>";
    }

    return "<div class='{$wrapper_class}' id='{$id}' data-date='" . esc_attr($atts['date']) . "' data-expired='" . esc_attr($atts['expired_text']) . "' style='margin:20px 0;'>" .
        $title_html .
        "<div style='display:flex;justify-content:center;gap:{$s['gap']};flex-wrap:wrap;'>{$boxes}</div></div>";
}

/* ===================== STATS COUNTER ===================== */
function marsislav_pb_shortcode_stats_counter( $atts ) {
    $atts = shortcode_atts([
        'number1' => '', 'label1' => '', 'suffix1' => '', 'prefix1' => '',
        'number2' => '', 'label2' => '', 'number3' => '', 'label3' => '',
        'number4' => '', 'label4' => '',
        'color'    => '#0073aa',
        'duration' => '2000',
        'columns'  => '4',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-stats-counter');
    $cols = (int)$atts['columns'];
    $items = '';
    for ($i = 1; $i <= 4; $i++) {
        $num = $atts["number{$i}"];
        if (empty($num)) continue;
        $label = $atts["label{$i}"];
        $prefix = ($i === 1) ? $atts['prefix1'] : '';
        $suffix = ($i === 1) ? $atts['suffix1'] : '';
        $items .= "<div style='flex:1;min-width:120px;text-align:center;padding:20px;'>" .
            "<div class='mars-stat-num' data-target='" . esc_attr($num) . "' data-duration='" . esc_attr($atts['duration']) . "' style='font-size:42px;font-weight:800;color:" . esc_attr($atts['color']) . ";line-height:1.1;font-variant-numeric:tabular-nums;'>" .
            esc_html($prefix) . "0" . esc_html($suffix) . "</div>" .
            "<div style='font-size:15px;color:#6b7280;margin-top:8px;font-weight:500;'>" . esc_html($label) . "</div></div>";
    }

    return "<div class='{$wrapper_class}' data-prefix='" . esc_attr($atts['prefix1']) . "' data-suffix='" . esc_attr($atts['suffix1']) . "' style='display:flex;flex-wrap:wrap;justify-content:center;margin:30px 0;gap:10px;'>{$items}</div>";
}

/* ===================== TESTIMONIAL CAROUSEL ===================== */
function marsislav_pb_shortcode_testimonial_carousel( $atts, $content = null ) {
    $atts = shortcode_atts([
        'autoplay'     => '5000',
        'style'        => 'cards',
        'bg_color'     => '#f8f9fa',
        'accent_color' => '#f59e0b',
        'css_animation'=> 'none',
        'el_class'     => '',
    ], $atts);

    $decoded = marsislav_pb_decode_content($content);
    $items = json_decode($decoded, true);
    if (empty($items)) return '';

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-testimonial-carousel');
    $id = 'mars-tc-' . wp_unique_id();
    $accent = esc_attr($atts['accent_color']);

    $slides_html = '';
    foreach ($items as $idx => $item) {
        $stars = '';
        $rating = (int)($item['rating'] ?? 5);
        for ($s = 0; $s < 5; $s++) $stars .= $s < $rating ? "<span style='color:{$accent};'>★</span>" : "<span style='color:#d1d5db;'>★</span>";

        $img_html = !empty($item['image']) ?
            "<img src='" . esc_url($item['image']) . "' style='width:60px;height:60px;border-radius:50%;object-fit:cover;margin:0 auto 10px;display:block;' alt='" . esc_attr($item['name'] ?? '') . "'>" :
            "<div style='width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,{$accent}," . esc_attr($atts['bg_color']) . ");margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#fff;'>" . mb_substr($item['name'] ?? 'К', 0, 1) . "</div>";

        $display = $idx === 0 ? 'block' : 'none';
        $slides_html .= "<div class='mars-tc-slide' style='display:{$display};text-align:center;padding:30px;'>" .
            $img_html .
            "<div style='font-size:16px;line-height:1.6;color:#374151;font-style:italic;margin:15px 0;'>&ldquo;" . esc_html($item['text'] ?? '') . "&rdquo;</div>" .
            "<div style='font-size:14px;'>{$stars}</div>" .
            "<div style='font-weight:700;color:#1f2937;margin-top:10px;'>" . esc_html($item['name'] ?? '') . "</div>" .
            (!empty($item['role']) ? "<div style='font-size:13px;color:#6b7280;'>" . esc_html($item['role']) . "</div>" : '') .
            "</div>";
    }

    $dots_html = '';
    if (count($items) > 1) {
        $dots_html = "<div style='display:flex;justify-content:center;gap:8px;padding:15px;'>";
        foreach ($items as $i => $it) {
            $active = $i === 0 ? "background:{$accent};" : "background:#d1d5db;";
            $dots_html .= "<button class='mars-tc-dot' data-idx='{$i}' style='width:10px;height:10px;border-radius:50%;border:none;cursor:pointer;{$active}transition:all 0.3s;'></button>";
        }
        $dots_html .= "</div>";
    }

    return "<div class='{$wrapper_class}' id='{$id}' data-autoplay='" . esc_attr($atts['autoplay']) . "' data-accent='{$accent}' style='background:" . esc_attr($atts['bg_color']) . ";border-radius:12px;overflow:hidden;margin:25px 0;'>{$slides_html}{$dots_html}</div>";
}

/* ===================== GALLERY GRID ===================== */
function marsislav_pb_shortcode_gallery_grid( $atts ) {
    $atts = shortcode_atts([
        'images'       => '',
        'columns'      => '3',
        'gap'          => '10',
        'lightbox'     => 'true',
        'hover_effect' => 'zoom',
        'ratio'        => 'square',
        'css_animation'=> 'none',
        'el_class'     => '',
    ], $atts);

    if (empty($atts['images'])) return '<p style="color:#999;text-align:center;">Добави изображения за галерията.</p>';

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-gallery-grid');
    $id = 'mars-gg-' . wp_unique_id();
    $images = explode(',', $atts['images']);
    $cols = (int)$atts['columns'];
    $gap = (int)$atts['gap'];
    $ratios = ['square'=>'1/1','landscape'=>'4/3','portrait'=>'3/4','auto'=>'auto'];
    $ratio = $ratios[$atts['ratio']] ?? '1/1';
    $hover = esc_attr($atts['hover_effect']);

    // Use data-hover attribute so JS can add/remove class safely (avoids inline style injection issues)
    $hover_class = 'mars-hover-' . $hover;
    $items_html = '';
    foreach ($images as $img) {
        $url = esc_url(trim($img));
        if (empty($url)) continue;
        $lightbox_atts = ($atts['lightbox'] === 'true') ? ' data-lightbox="true" data-full="' . $url . '"' : '';
        $cursor = ($atts['lightbox'] === 'true') ? 'cursor:zoom-in;' : '';
        $items_html .= "<div{$lightbox_atts} class='mars-gg-item {$hover_class}' style='overflow:hidden;border-radius:8px;aspect-ratio:{$ratio};{$cursor}'>" .
            "<img src='{$url}' style='width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.4s ease,opacity 0.4s ease;' loading='lazy' alt=''>" .
            "</div>";
    }

    return "<div class='{$wrapper_class}' id='{$id}' style='display:grid;grid-template-columns:repeat({$cols},1fr);gap:{$gap}px;margin:20px 0;'>{$items_html}</div>";
}

/* ===================== FAQ WITH SEO SCHEMA ===================== */
function marsislav_pb_shortcode_faq( $atts, $content = null ) {
    $atts = shortcode_atts([
        'style'        => 'default',
        'accent_color' => '#0073aa',
        'schema'       => 'true',
        'css_animation'=> 'none',
        'el_class'     => '',
    ], $atts);

    $decoded = marsislav_pb_decode_content($content);
    $items = json_decode($decoded, true);
    if (empty($items)) return '';

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-faq');
    $id = 'mars-faq-' . wp_unique_id();
    $accent = esc_attr($atts['accent_color']);

    $style_map = [
        'default'   => 'border:1px solid #e5e7eb;border-radius:8px;margin-bottom:8px;overflow:hidden;',
        'bordered'  => 'border:2px solid ' . $accent . '22;border-radius:10px;margin-bottom:10px;overflow:hidden;',
        'separated' => 'border-bottom:1px solid #e5e7eb;padding-bottom:8px;margin-bottom:12px;',
    ];
    $item_style = $style_map[$atts['style']] ?? $style_map['default'];

    $faq_html = '';
    foreach ($items as $idx => $item) {
        $q = esc_html($item['q'] ?? '');
        $a = esc_html($item['a'] ?? '');
        $faq_html .= "<div class='mars-faq-item-wrap' style='{$item_style}'>" .
            "<div class='mars-faq-question' style='padding:14px 18px;cursor:pointer;font-weight:600;font-size:15px;display:flex;justify-content:space-between;align-items:center;color:#1f2937;transition:background 0.2s;' " .
            "onclick=\"var a=this.nextElementSibling;var ic=this.querySelector('.mars-faq-icon');if(a.style.maxHeight&&a.style.maxHeight!=='0px'){a.style.maxHeight='0px';a.style.paddingTop='0';a.style.paddingBottom='0';ic.textContent='+';}else{a.style.maxHeight=a.scrollHeight+'px';a.style.paddingTop='14px';a.style.paddingBottom='14px';ic.textContent='−';}\">" .
            "<span>{$q}</span><span class='mars-faq-icon' style='font-size:20px;font-weight:700;color:{$accent};min-width:24px;text-align:center;transition:transform 0.3s;'>+</span></div>" .
            "<div class='mars-faq-answer' style='max-height:0;overflow:hidden;padding:0 18px;font-size:14px;line-height:1.7;color:#4b5563;transition:all 0.35s ease;'>{$a}</div></div>";
    }

    $schema_html = '';
    if ($atts['schema'] === 'true') {
        $schema_items = [];
        foreach ($items as $item) {
            $schema_items[] = [
                '@type' => 'Question',
                'name' => $item['q'] ?? '',
                'acceptedAnswer' => [
                    '@type' => 'Answer',
                    'text' => $item['a'] ?? '',
                ],
            ];
        }
        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'FAQPage',
            'mainEntity' => $schema_items,
        ];
        $schema_html = "<script type='application/ld+json'>" . wp_json_encode($schema, JSON_UNESCAPED_UNICODE) . "</script>";
    }

    return "<div class='{$wrapper_class}' id='{$id}' style='margin:25px 0;'>{$faq_html}</div>{$schema_html}";
}

/* ===================== ANIMATED TEXT (TYPING) ===================== */
function marsislav_pb_shortcode_animated_text( $atts ) {
    $atts = shortcode_atts([
        'prefix'        => '',
        'words'         => 'Иновативни,Креативни,Мощни',
        'suffix'        => '',
        'color'         => '#0073aa',
        'font_size'     => '42px',
        'speed'         => '100',
        'pause'         => '2000',
        'align'         => 'center',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-animated-text');
    $words_array = array_map('trim', explode(',', $atts['words']));
    $words_json = wp_json_encode($words_array);

    return "<div class='{$wrapper_class}' data-words='" . esc_attr($words_json) . "' data-speed='" . esc_attr($atts['speed']) . "' data-pause='" . esc_attr($atts['pause']) . "' style='text-align:" . esc_attr($atts['align']) . ";font-size:" . esc_attr($atts['font_size']) . ";font-weight:700;margin:20px 0;'>" .
        ( !empty($atts['prefix']) ? "<span class='mars-typing-prefix'>" . esc_html($atts['prefix']) . " </span>" : '' ) .
        "<span class='mars-typing-text' style='color:" . esc_attr($atts['color']) . ";border-right:3px solid " . esc_attr($atts['color']) . ";padding-right:4px;'>" . esc_html($words_array[0]) . "</span>" .
        ( !empty($atts['suffix']) ? "<span class='mars-typing-suffix'> " . esc_html($atts['suffix']) . "</span>" : '' ) .
        "</div>";
}

/* ===================== LOGO CAROUSEL ===================== */
function marsislav_pb_shortcode_logo_carousel( $atts ) {
    $atts = shortcode_atts([
        'images'        => '',
        'height'        => '80px',
        'speed'         => '30',
        'grayscale'     => 'true',
        'bg_color'      => '',
        'padding'       => '30px 0',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    if ( empty($atts['images']) ) return '';
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-logo-carousel');
    $images = array_map('trim', explode(',', $atts['images']));
    $grayscale_class = ($atts['grayscale'] === 'true') ? ' mars-logo-grayscale' : '';
    $bg_style = !empty($atts['bg_color']) ? 'background:' . esc_attr($atts['bg_color']) . ';' : '';

    $out = "<div class='{$wrapper_class}{$grayscale_class}' data-scroll-speed='" . esc_attr($atts['speed']) . "' style='{$bg_style}padding:" . esc_attr($atts['padding']) . ";overflow:hidden;'>";
    $out .= "<div class='mars-logo-track' style='display:flex;align-items:center;gap:60px;white-space:nowrap;'>";
    foreach ($images as $img) {
        $out .= "<img src='" . esc_url($img) . "' style='height:" . esc_attr($atts['height']) . ";width:auto;object-fit:contain;flex-shrink:0;' alt='Logo' />";
    }
    $out .= "</div></div>";
    return $out;
}

/* ===================== STAR RATING ===================== */
function marsislav_pb_shortcode_star_rating( $atts ) {
    $atts = shortcode_atts([
        'rating'        => '5',
        'max'           => '5',
        'size'          => '24',
        'color'         => '#fbbf24',
        'inactive_color'=> '#d1d5db',
        'label'         => '',
        'align'         => 'center',
        'interactive'   => 'false',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-star-rating');
    $rating = (float)$atts['rating'];
    $max = (int)$atts['max'];
    $size = (int)$atts['size'];

    $stars_html = '';
    for ($i = 1; $i <= $max; $i++) {
        $active = ($i <= $rating) ? ' active' : '';
        $color = ($i <= $rating) ? $atts['color'] : $atts['inactive_color'];
        $stars_html .= "<span class='mars-rate-star{$active}' style='font-size:{$size}px;color:{$color};cursor:" . ($atts['interactive'] === 'true' ? 'pointer' : 'default') . ";transition:color 0.2s;'>★</span>";
    }

    $label_html = !empty($atts['label']) ? "<span class='mars-rating-label' style='margin-left:10px;font-size:14px;color:#6b7280;'>" . esc_html($atts['label']) . "</span>" : '';
    $interactive = ($atts['interactive'] === 'true') ? ' data-interactive="true"' : '';

    return "<div class='{$wrapper_class}'{$interactive} style='text-align:" . esc_attr($atts['align']) . ";margin:15px 0;display:flex;align-items:center;justify-content:" . esc_attr($atts['align']) . ";gap:2px;'>{$stars_html}{$label_html}" .
        ($atts['interactive'] === 'true' ? "<input type='hidden' class='mars-rating-value' value='" . esc_attr($atts['rating']) . "'>" : '') .
        "</div>";
}

/* ===================== IMAGE HOTSPOT ===================== */
function marsislav_pb_shortcode_image_hotspot( $atts, $content = null ) {
    $atts = shortcode_atts([
        'image'         => '',
        'hotspots'      => '[]',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    if ( empty($atts['image']) ) return '';
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-image-hotspot');
    $spots = json_decode($atts['hotspots'], true);
    if (!$spots || !is_array($spots)) {
        $spots = json_decode(marsislav_pb_decode_content($content), true);
    }
    if (!$spots || !is_array($spots)) $spots = [];

    $out = "<div class='{$wrapper_class}' style='position:relative;display:inline-block;max-width:100%;'>";
    $out .= "<img src='" . esc_url($atts['image']) . "' style='width:100%;display:block;border-radius:8px;' alt='Hotspot image' />";

    foreach ($spots as $spot) {
        $x = isset($spot['x']) ? floatval($spot['x']) : 50;
        $y = isset($spot['y']) ? floatval($spot['y']) : 50;
        $title = isset($spot['title']) ? $spot['title'] : '';
        $text = isset($spot['text']) ? $spot['text'] : '';
        $color = isset($spot['color']) ? $spot['color'] : '#0073aa';

        $out .= "<div class='mars-hotspot-point' style='position:absolute;left:{$x}%;top:{$y}%;transform:translate(-50%,-50%);z-index:2;'>";
        $out .= "<span class='mars-hotspot-dot' style='display:block;width:20px;height:20px;border-radius:50%;background:" . esc_attr($color) . ";cursor:pointer;position:relative;box-shadow:0 0 0 4px rgba(255,255,255,0.6),0 2px 10px rgba(0,0,0,0.2);'>";
        $out .= "<span class='mars-hotspot-pulse' style='position:absolute;width:100%;height:100%;border-radius:50%;background:" . esc_attr($color) . ";opacity:0.4;animation:marsHotspotPulse 2s infinite;'></span>";
        $out .= "</span>";
        $out .= "<div class='mars-hotspot-tooltip' style='display:none;position:absolute;bottom:calc(100% + 12px);left:50%;transform:translateX(-50%);background:#1f2937;color:#fff;padding:12px 16px;border-radius:8px;min-width:180px;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,0.2);z-index:10;'>";
        if (!empty($title)) $out .= "<strong style='display:block;margin-bottom:4px;font-size:14px;'>" . esc_html($title) . "</strong>";
        if (!empty($text)) $out .= "<span style='opacity:0.85;line-height:1.4;'>" . esc_html($text) . "</span>";
        $out .= "<span style='position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);width:12px;height:12px;background:#1f2937;transform:translateX(-50%) rotate(45deg);'></span>";
        $out .= "</div></div>";
    }

    $out .= "</div>";
    return $out;
}

/* ===================== TABLE OF CONTENTS ===================== */
function marsislav_pb_shortcode_toc( $atts ) {
    $atts = shortcode_atts([
        'title'         => 'Съдържание',
        'style'         => 'boxed',
        'bg_color'      => '#f8f9fa',
        'border_color'  => '#e5e7eb',
        'accent_color'  => '#0073aa',
        'collapsible'   => 'true',
        'css_animation' => 'none',
        'el_class'      => '',
    ], $atts);

    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-toc mars-toc-' . esc_attr($atts['style']));
    $toc_id        = 'mars-toc-' . wp_unique_id();
    $accent        = esc_attr($atts['accent_color']);
    $border        = esc_attr($atts['border_color']);

    // Build TOC by scanning post content for H2-H4 headings
    $toc_links = '';
    global $post;
    if ( $post ) {
        $raw      = $post->post_content;
        $headings = [];

        // Extract headings from [mars_heading] shortcodes
        // Shortcode looks like: [mars_heading text="My Title" tag="h3" ...]
        preg_match_all( '/\[mars_heading\s([^\]]+)\]/', $raw, $sc_all );
        if ( ! empty( $sc_all[1] ) ) {
            foreach ( $sc_all[1] as $atts_str ) {
                $text      = '';
                $tag_level = 2;
                // Extract text="..." or text='...'
                if ( preg_match( '/\btext=\"([^\"]+)\"/', $atts_str, $m ) ) {
                    $text = $m[1];
                } elseif ( preg_match( "/\btext='([^']+)'/", $atts_str, $m ) ) {
                    $text = $m[1];
                }
                // Extract tag="h2" or tag='h3' etc.
                if ( preg_match( '/\btag=\"h([2-6])\"/', $atts_str, $m ) ) {
                    $tag_level = (int) $m[1];
                } elseif ( preg_match( "/\btag='h([2-6])'/", $atts_str, $m ) ) {
                    $tag_level = (int) $m[1];
                }
                if ( empty( trim( $text ) ) ) {
                    continue;
                }
                $headings[] = [
                    'level' => $tag_level,
                    'text'  => $text,
                    'id'    => 'mars-heading-' . sanitize_title( $text ),
                ];
            }
        }

        // Also catch raw <h2>-<h4> HTML (Classic Editor / other plugins)
        preg_match_all( '/<h([2-4])([^>]*)>(.*?)<\/h[2-4]>/is', $raw, $html_m );
        if ( ! empty( $html_m[0] ) ) {
            foreach ( $html_m[0] as $i => $full_tag ) {
                $level = (int) $html_m[1][$i];
                $text  = wp_strip_all_tags( $html_m[3][$i] );
                if ( empty( trim( $text ) ) ) {
                    continue;
                }
                $id = 'mars-heading-' . sanitize_title( $text );
                // Skip if already found via mars_heading shortcode
                $duplicate = false;
                foreach ( $headings as $existing ) {
                    if ( $existing['id'] === $id ) {
                        $duplicate = true;
                        break;
                    }
                }
                if ( ! $duplicate ) {
                    // Try to get explicit id from tag attributes
                    if ( preg_match( '/\bid=\"([^\"]+)\"/', $html_m[2][$i], $id_m ) ) {
                        $id = $id_m[1];
                    } elseif ( preg_match( "/\bid='([^']+)'/", $html_m[2][$i], $id_m ) ) {
                        $id = $id_m[1];
                    }
                    $headings[] = [ 'level' => $level, 'text' => $text, 'id' => $id ];
                }
            }
        }

        if ( ! empty( $headings ) ) {
            $min_level = min( array_column( $headings, 'level' ) );
            foreach ( $headings as $h ) {
                $indent     = ( $h['level'] - $min_level ) * 16;
                $pad_left   = $indent . 'px';
                $pad_hover  = ( $indent + 8 ) . 'px';
                $link_style = 'display:block;padding:6px 0 6px ' . $pad_left . ';color:#374151;text-decoration:none;font-size:14px;border-bottom:1px solid rgba(0,0,0,0.05);transition:color 0.2s,padding-left 0.2s;';
                $toc_links .= '<a href="#' . esc_attr( $h['id'] ) . '" class="mars-toc-link" data-accent="' . $accent . '" data-indent="' . esc_attr( $pad_left ) . '" data-indent-hover="' . esc_attr( $pad_hover ) . '" style="' . $link_style . '">' . esc_html( $h['text'] ) . '</a>';
            }
        } else {
            $toc_links = '<p style="color:#999;font-size:12px;font-style:italic;">Няма намерени заглавия (H2-H4) на страницата.</p>';
        }
    } else {
        $toc_links = '<p style="color:#999;font-size:12px;font-style:italic;">Съдържанието се генерира от заглавията на страницата.</p>';
    }

    // Collapsible toggle - inline JS avoided, handled via CSS + checkbox trick or frontend.js
    $collapse_attr = ( $atts['collapsible'] === 'true' ) ? ' data-collapsible="true" data-toc-id="' . esc_attr( $toc_id ) . '"' : '';

    $html  = '<div class="' . $wrapper_class . '"' . $collapse_attr . ' style="background:' . esc_attr( $atts['bg_color'] ) . ';border:1px solid ' . $border . ';border-radius:8px;padding:20px 25px;margin:25px 0;">';
    $html .= '<div class="mars-toc-header" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;margin-bottom:15px;">';
    $html .= '<h4 style="margin:0;font-size:16px;color:#1f2937;"><span style="color:' . $accent . ';margin-right:8px;">&#9776;</span>' . esc_html( $atts['title'] ) . '</h4>';
    if ( $atts['collapsible'] === 'true' ) {
        $html .= '<span class="mars-toc-toggle" style="font-size:12px;color:#6b7280;">&#9660;</span>';
    }
    $html .= '</div>';
    $html .= '<nav id="' . esc_attr( $toc_id ) . '-nav" class="mars-toc-list" style="border-top:1px solid ' . $border . ';padding-top:12px;">' . $toc_links . '</nav>';
    $html .= '</div>';

    return $html;
}
