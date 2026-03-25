<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

function marsislav_pb_frontend_assets() {
    wp_enqueue_style( 'dashicons' );
    wp_enqueue_style( 'mars-frontend-css', MARS_PB_URL . 'assets/css/frontend.css', [], MARS_PB_VERSION );
    wp_enqueue_script( 'mars-frontend-js', MARS_PB_URL . 'assets/js/frontend.js', [], MARS_PB_VERSION, true );
}

function marsislav_pb_clean_wpautop_shortcodes( $content ) {
    $array = [ '<p>[' => '[', ']</p>' => ']', ']<br />' => ']' ];
    return strtr( $content, $array );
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
    $clean = strip_tags( $content );
    $decoded = base64_decode( $clean );
    return ( $decoded !== false ) ? $decoded : $content;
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

    $bg_img_style = '';
    if ( !empty($atts['bg_image']) ) {
        $bg_img_style = 'background-image:url(\'' . esc_url($atts['bg_image']) . '\');background-size:cover;background-position:center;position:relative;';
    }

    $overlay_html = '';
    if ( !empty($atts['bg_overlay']) && !empty($atts['bg_image']) ) {
        $overlay_html = '<div class="mars-row-overlay" style="background:' . esc_attr($atts['bg_overlay']) . ';opacity:' . esc_attr($atts['bg_overlay_opacity']) . ';"></div>';
    }

    $align_class = 'mars-align-' . esc_attr($atts['content_placement']);
    $container_class = ($atts['layout'] === 'full') ? 'mars-container-fluid' : 'mars-container';
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, 'mars-section');

    return "<div class='{$wrapper_class}' style='{$style}{$bg_img_style}'>{$overlay_html}<div class='{$container_class}'><div class='mars-row {$align_class}'>" . do_shortcode($content) . "</div></div></div>";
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

    $width_class  = 'mars-col-' . str_replace('/', '-', $atts['width']);
    $tablet_class = 'mars-col-tab-' . str_replace('/', '-', $atts['tablet_width']);
    $mobile_class = 'mars-col-mob-' . str_replace('/', '-', $atts['mobile_width']);
    $valign_class = 'mars-valign-' . esc_attr($atts['vertical_align']);
    $wrapper_class = marsislav_pb_get_wrapper_classes($atts, "mars-column {$width_class} {$tablet_class} {$mobile_class} {$valign_class}");

    return "<div class='{$wrapper_class}'><div class='mars-col-inner' style='{$style}'>" . do_shortcode($content) . "</div></div>";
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

    return "<div class='{$wrapper_class}' style='margin:15px 0;text-align:{$atts['align']};'>{$img}</div>";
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
