/* MarsBuilder Pro - Admin JS v13.0 */

function utf8_to_b64(str) { return window.btoa(unescape(encodeURIComponent(str))); }
function b64_to_utf8(str) { try { return decodeURIComponent(escape(window.atob(str))); } catch(e) { return str; } }

jQuery(document).ready(function($) {
    var canvas = $('#mars-canvas');
    var editingNode = null;
    var editingType = '';
    var currentType = '';

    /* ============================
       BUILD ELEMENT HTML (PREVIEW)
       ============================ */
    function buildElementHTML(tag, atts, base64Content) {
        var decoded = b64_to_utf8(base64Content);
        var preview = '', title = '', icon = '';

        if (tag === 'mars_text') {
            title = 'Текстов Блок'; icon = 'dashicons-editor-paragraph';
            var stripped = decoded.replace(/(<([^>]+)>)/gi, ' ').trim();
            preview = stripped || '<i style="color:#aaa;">Празен текстов блок</i>';
        } else if (tag === 'mars_button') {
            title = 'Бутон'; icon = 'dashicons-button';
            var mText = atts.match(/text=["']([^"']*)/); var mColor = atts.match(/color=["']([^"']*)/);
            preview = '<span style="display:inline-block;padding:7px 16px;background:' + (mColor?mColor[1]:'#0073aa') + ';color:#fff;border-radius:4px;font-weight:bold;">' + (mText?mText[1]:'Бутон') + '</span>';
        } else if (tag === 'mars_image') {
            title = 'Изображение'; icon = 'dashicons-format-image';
            var mUrl = atts.match(/url=["']([^"']*)/);
            preview = (mUrl && mUrl[1]) ? '<img src="'+mUrl[1]+'" style="max-height:70px;max-width:100%;border-radius:3px;">' : '<i style="color:#aaa;">Без изображение</i>';
        } else if (tag === 'mars_spacer') {
            title = 'Разстояние'; icon = 'dashicons-sort';
            var mH = atts.match(/height=["']([^"']*)/);
            preview = '<div style="background:#f5f5f5;border:1px dashed #ccc;text-align:center;padding:4px;color:#999;font-size:11px;">↕ ' + (mH?mH[1]:'30px') + '</div>';
        } else if (tag === 'mars_divider') {
            title = 'Разделител'; icon = 'dashicons-minus';
            preview = '<hr style="border-top:2px dashed #ddd;margin:6px 0;">';
        } else if (tag === 'mars_infobox') {
            title = 'Инфо Кутия'; icon = 'dashicons-lightbulb';
            var mTitle = atts.match(/title=["']([^"']*)/); var mIcon = atts.match(/icon=["']([^"']*)/);
            preview = '<div style="text-align:center;"><span class="dashicons '+(mIcon?mIcon[1]:'dashicons-lightbulb')+'" style="color:#0073aa;font-size:22px;"></span><br><b>'+(mTitle?mTitle[1]:'Заглавие')+'</b></div>';
        } else if (tag === 'mars_gmap') {
            title = 'Google Карта'; icon = 'dashicons-location-alt';
            preview = '<div style="background:#e8f5e9;padding:8px;border-radius:4px;text-align:center;color:#388e3c;font-size:12px;">🗺️ Google Карта</div>';
        } else if (tag === 'mars_slider') {
            title = 'Слайдър'; icon = 'dashicons-images-alt2';
            preview = '<div style="background:#f3f4f6;padding:8px;text-align:center;color:#888;font-size:12px;">🖼️ Слайдър Галерия</div>';
        } else if (tag === 'mars_tabs') {
            title = 'Табове'; icon = 'dashicons-category';
            preview = '<div style="display:flex;gap:5px;margin-bottom:5px;"><span style="background:#0073aa;color:#fff;padding:3px 8px;border-radius:3px;font-size:11px;">Таб 1</span><span style="background:#f0f0f0;padding:3px 8px;border-radius:3px;font-size:11px;">Таб 2</span></div>';
        } else if (tag === 'mars_accordion') {
            title = 'Акордеон'; icon = 'dashicons-menu-alt3';
            preview = '<div style="border:1px solid #ddd;border-radius:4px;overflow:hidden;"><div style="background:#f9f9f9;padding:7px 10px;font-size:12px;font-weight:600;">▶ Елемент 1</div></div>';
        } else if (tag === 'mars_counter') {
            title = 'Брояч'; icon = 'dashicons-chart-bar';
            var mNum = atts.match(/number=["']([^"']*)/); var mTitle = atts.match(/title=["']([^"']*)/); var mColor = atts.match(/color=["']([^"']*)/);
            preview = '<div style="text-align:center;"><span style="font-size:32px;font-weight:800;color:'+(mColor?mColor[1]:'#0073aa')+'">'+(mNum?mNum[1]:'100')+'</span><br><span style="font-size:12px;color:#888;">'+(mTitle?mTitle[1]:'Заглавие')+'</span></div>';
        } else if (tag === 'mars_testimonial') {
            title = 'Отзив'; icon = 'dashicons-format-quote';
            var mName = atts.match(/name=["']([^"']*)/);
            preview = '<div style="font-style:italic;color:#555;font-size:12px;">"'+decoded.replace(/<[^>]+>/g,'').substring(0,80)+'..."<br><b>'+(mName?mName[1]:'Клиент')+'</b></div>';
        } else if (tag === 'mars_cta') {
            title = 'Call to Action'; icon = 'dashicons-megaphone';
            var mTitle = atts.match(/title=["']([^"']*)/); var mBg = atts.match(/bg_color=["']([^"']*)/);
            preview = '<div style="background:'+(mBg?mBg[1]:'#0073aa')+';color:#fff;padding:10px;border-radius:5px;font-weight:bold;font-size:13px;">'+(mTitle?mTitle[1]:'Call to Action')+'</div>';
        } else if (tag === 'mars_video') {
            title = 'Видео'; icon = 'dashicons-video-alt3';
            preview = '<div style="background:#1a1a2e;color:#fff;padding:12px;border-radius:5px;text-align:center;font-size:12px;">▶ Видео Елемент</div>';
        } else if (tag === 'mars_progress_bar') {
            title = 'Прогрес Бар'; icon = 'dashicons-chart-line';
            var mVal = atts.match(/value=["']([^"']*)/); var mColor = atts.match(/color=["']([^"']*)/);
            preview = '<div style="background:#e5e7eb;border-radius:10px;height:14px;overflow:hidden;"><div style="width:'+(mVal?mVal[1]:'50')+'%;background:'+(mColor?mColor[1]:'#0073aa')+';height:100%;border-radius:10px;"></div></div>';
        } else if (tag === 'mars_pricing_table') {
            title = 'Ценова Таблица'; icon = 'dashicons-money-alt';
            var mT = atts.match(/title=["']([^"']*)/); var mP = atts.match(/price=["']([^"']*)/);
            preview = '<div style="text-align:center;background:#f8f9fa;padding:8px;border-radius:5px;"><b>'+(mT?mT[1]:'Basic')+'</b><br><span style="font-size:18px;font-weight:800;color:#0073aa;">'+(mP?mP[1]:'29')+'</span></div>';
        } else if (tag === 'mars_team_member') {
            title = 'Екипен Член'; icon = 'dashicons-groups';
            var mN = atts.match(/name=["']([^"']*)/); var mR = atts.match(/role=["']([^"']*)/);
            preview = '<div style="text-align:center;"><span class="dashicons dashicons-admin-users" style="font-size:24px;color:#888;"></span><br><b style="font-size:12px;">'+(mN?mN[1]:'Име')+'</b><br><span style="color:#999;font-size:10px;">'+(mR?mR[1]:'Позиция')+'</span></div>';
        } else if (tag === 'mars_alert') {
            title = 'Съобщение'; icon = 'dashicons-bell';
            var mTy = atts.match(/type=["']([^"']*)/);
            var abg = {info:'#eff6ff',success:'#f0fdf4',warning:'#fffbeb',error:'#fef2f2'};
            preview = '<div style="background:'+(abg[mTy?mTy[1]:'info']||'#eff6ff')+';padding:6px 10px;border-radius:4px;font-size:11px;border-left:3px solid #3b82f6;">Съобщение</div>';
        } else if (tag === 'mars_heading') {
            title = 'Заглавие'; icon = 'dashicons-heading';
            var mTxt = atts.match(/text=["']([^"']*)/);
            preview = '<div style="text-align:center;font-size:15px;font-weight:700;">'+(mTxt?mTxt[1]:'Заглавие')+'</div>';
        } else if (tag === 'mars_icon_list') {
            title = 'Икон Списък'; icon = 'dashicons-editor-ul';
            preview = '<div style="font-size:11px;">✓ Елемент 1<br>✓ Елемент 2<br>✓ Елемент 3</div>';
        } else if (tag === 'mars_social_icons') {
            title = 'Соц. Икони'; icon = 'dashicons-share';
            preview = '<div style="display:flex;gap:4px;justify-content:center;font-size:14px;">📘 𝕏 📷 💼</div>';
        } else if (tag === 'mars_flipbox') {
            title = 'Флип Кутия'; icon = 'dashicons-image-flip-horizontal';
            preview = '<div style="display:flex;gap:4px;"><div style="flex:1;background:#0073aa;color:#fff;padding:5px;border-radius:4px;text-align:center;font-size:10px;">Предна</div><div style="flex:1;background:#1d2327;color:#fff;padding:5px;border-radius:4px;text-align:center;font-size:10px;">Задна</div></div>';
        } else if (tag === 'mars_before_after') {
            title = 'Преди/След'; icon = 'dashicons-image-crop';
            preview = '<div style="display:flex;"><div style="flex:1;background:#e5e7eb;padding:6px;text-align:center;font-size:10px;border-right:2px solid #0073aa;">Преди</div><div style="flex:1;background:#f3f4f6;padding:6px;text-align:center;font-size:10px;">След</div></div>';
        } else if (tag === 'mars_separator_text') {
            title = 'Разделител+'; icon = 'dashicons-minus';
            var mSt = atts.match(/text=["']([^"']*)/);
            preview = '<div style="display:flex;align-items:center;gap:6px;"><hr style="flex:1;border:none;border-top:1px solid #ddd;"><span style="font-size:10px;color:#999;">'+(mSt?mSt[1]:'✦')+'</span><hr style="flex:1;border:none;border-top:1px solid #ddd;"></div>';

        } else if (tag === 'mars_countdown') {
            title = 'Обратно Броене'; icon = 'dashicons-clock';
            var mD = atts.match(/date=["']([^"']*)/);
            preview = '<div style="display:flex;gap:6px;justify-content:center;"><div style="background:#1f2937;color:#fff;padding:6px 10px;border-radius:6px;text-align:center;font-size:10px;line-height:1.3;"><b style="font-size:16px;">00</b><br>Дни</div><div style="background:#1f2937;color:#fff;padding:6px 10px;border-radius:6px;text-align:center;font-size:10px;line-height:1.3;"><b style="font-size:16px;">00</b><br>Часа</div><div style="background:#1f2937;color:#fff;padding:6px 10px;border-radius:6px;text-align:center;font-size:10px;line-height:1.3;"><b style="font-size:16px;">00</b><br>Мин</div><div style="background:#1f2937;color:#fff;padding:6px 10px;border-radius:6px;text-align:center;font-size:10px;line-height:1.3;"><b style="font-size:16px;">00</b><br>Сек</div></div>';
        } else if (tag === 'mars_stats_counter') {
            title = 'Статистика'; icon = 'dashicons-chart-area';
            preview = '<div style="display:flex;gap:8px;justify-content:center;"><div style="text-align:center;"><b style="font-size:18px;color:#0073aa;">1500+</b><br><span style="font-size:10px;color:#888;">Клиенти</span></div><div style="text-align:center;"><b style="font-size:18px;color:#0073aa;">99%</b><br><span style="font-size:10px;color:#888;">Доволни</span></div></div>';
        } else if (tag === 'mars_testimonial_carousel') {
            title = 'Отзиви Карусел'; icon = 'dashicons-slides';
            preview = '<div style="background:#f8f9fa;padding:8px;border-radius:6px;text-align:center;font-size:11px;"><span style="font-size:20px;">💬</span><br><i>"Страхотно обслужване..."</i><br><b style="font-size:10px;">— Клиент</b><br><span style="color:#f59e0b;">★★★★★</span></div>';
        } else if (tag === 'mars_gallery_grid') {
            title = 'Галерия Грид'; icon = 'dashicons-format-gallery';
            preview = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px;"><div style="background:#e5e7eb;height:25px;border-radius:3px;"></div><div style="background:#d1d5db;height:25px;border-radius:3px;"></div><div style="background:#e5e7eb;height:25px;border-radius:3px;"></div><div style="background:#d1d5db;height:25px;border-radius:3px;"></div><div style="background:#e5e7eb;height:25px;border-radius:3px;"></div><div style="background:#d1d5db;height:25px;border-radius:3px;"></div></div>';
        } else if (tag === 'mars_faq') {
            title = 'FAQ (SEO)'; icon = 'dashicons-editor-help';
            preview = '<div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;"><div style="background:#f0f9ff;padding:6px 8px;font-size:11px;font-weight:600;border-bottom:1px solid #e5e7eb;">❓ Въпрос 1</div><div style="padding:6px 8px;font-size:10px;color:#666;">Отговор...</div></div>';
        }

        var animBadge = (atts.indexOf('css_animation="none"') === -1 && atts.indexOf('css_animation') !== -1) ? '<span class="mars-anim-badge">✨ Анимиран</span>' : '';

        return '<div class="mars-admin-element" data-shortcode="'+tag+'" data-atts="'+atts.replace(/"/g,'&quot;').replace(/'/g,'&#39;')+'" data-content="'+base64Content+'">' +
            '<div class="mars-element-header">' +
            '<div><span class="dashicons '+icon+'"></span> '+title+' '+animBadge+'</div>' +
            '<div class="mars-actions">' +
            '<button type="button" class="mars-edit-btn" title="Редактирай"><span class="dashicons dashicons-edit"></span></button>' +
            '<button type="button" class="mars-clone-btn" title="Дублирай"><span class="dashicons dashicons-admin-page"></span></button>' +
            '<button type="button" class="mars-delete-btn" title="Изтрий"><span class="dashicons dashicons-trash"></span></button>' +
            '</div></div>' +
            '<div class="mars-element-preview">'+preview+'</div>' +
            '</div>';
    }

    /* ============================
       PARSE SHORTCODES → BUILDER
       ============================ */
    function parseContentToBuilder() {
        canvas.empty();
        var raw = window.mars_initial_content || '';
        var rowRegex = /\[mars_row([^\]]*)\]([\s\S]*?)\[\/mars_row\]/g;
        var rowMatch;
        while ((rowMatch = rowRegex.exec(raw)) !== null) {
            var rowAtts = rowMatch[1].trim();
            var rowInner = rowMatch[2];
            var rowHtml = $('<div class="mars-admin-row" data-shortcode="mars_row" data-atts="'+rowAtts.replace(/"/g,'&quot;').replace(/'/g,'&#39;')+'">'+
                '<div class="mars-row-header"><span><span class="dashicons dashicons-move"></span> Ред (Row)</span><div class="mars-actions">'+
                '<button type="button" class="mars-edit-row" title="Настройки"><span class="dashicons dashicons-admin-generic"></span></button>'+
                '<button type="button" class="mars-clone-btn" title="Дублирай"><span class="dashicons dashicons-admin-page"></span></button>'+
                '<button type="button" class="mars-delete-btn" title="Изтрий"><span class="dashicons dashicons-trash"></span></button>'+
                '</div></div><div class="mars-admin-columns-container"></div></div>');

            var colRegex = /\[mars_column([^\]]*)\]([\s\S]*?)\[\/mars_column\]/g;
            var colMatch;
            while ((colMatch = colRegex.exec(rowInner)) !== null) {
                var colAtts = colMatch[1].trim(); var colInner = colMatch[2];
                var wM = colAtts.match(/width=["']([^"']+)/);
                var colW = wM ? wM[1] : '1/1';
                var colHtml = $('<div class="mars-admin-column" data-shortcode="mars_column" data-atts="'+colAtts.replace(/"/g,'&quot;').replace(/'/g,'&#39;')+'">'+
                    '<div class="mars-col-header"><span>'+colW+'</span><div>'+
                    '<button type="button" class="mars-edit-col" title="Настройки" style="background:none;border:none;cursor:pointer;"><span class="dashicons dashicons-admin-generic"></span></button>'+
                    '<button type="button" class="button button-small add-element">+ Елемент</button>'+
                    '</div></div><div class="mars-elements-dropzone"></div></div>');

                var elRegex = /\[(mars_text|mars_button|mars_image|mars_spacer|mars_divider|mars_infobox|mars_gmap|mars_accordion|mars_tabs|mars_slider|mars_counter|mars_testimonial|mars_cta|mars_video|mars_progress_bar|mars_pricing_table|mars_team_member|mars_alert|mars_heading|mars_icon_list|mars_social_icons|mars_flipbox|mars_before_after|mars_separator_text|mars_countdown|mars_stats_counter|mars_testimonial_carousel|mars_gallery_grid|mars_faq|mars_animated_text|mars_logo_carousel|mars_star_rating|mars_image_hotspot|mars_toc)([^\]]*?)\](?:([\s\S]*?)\[\/\1\])?/g;
                var elMatch;
                while ((elMatch = elRegex.exec(colInner)) !== null) {
                    var tag = elMatch[1]; var atts = elMatch[2].trim(); var cnt = elMatch[3] ? elMatch[3].trim() : '';
                    colHtml.find('.mars-elements-dropzone').append(buildElementHTML(tag, atts, cnt));
                }
                rowHtml.find('.mars-admin-columns-container').append(colHtml);
            }
            canvas.append(rowHtml);
        }
        initSortables();
    }

    /* ============================
       SYNC BUILDER → CONTENT
       ============================ */
    function autoSyncBuilder() {
        var out = '';
        $('.mars-admin-row').each(function() {
            out += '[mars_row ' + ($(this).attr('data-atts') || '') + ']\n';
            $(this).find('.mars-admin-column').each(function() {
                out += '[mars_column ' + ($(this).attr('data-atts') || '') + ']\n';
                $(this).find('.mars-admin-element').each(function() {
                    var tag = $(this).data('shortcode');
                    var atts = $(this).attr('data-atts') || '';
                    var content = $(this).attr('data-content') || '';
                    out += '[' + tag + ' ' + atts + ']' + content + '[/' + tag + ']\n';
                });
                out += '[/mars_column]\n';
            });
            out += '[/mars_row]\n\n';
        });
        if (typeof wp !== 'undefined' && wp.data && wp.data.dispatch('core/editor')) {
            wp.data.dispatch('core/editor').editPost({ content: out });
        } else if (typeof tinymce !== 'undefined' && tinymce.get('content')) {
            tinymce.get('content').setContent(out);
        } else { $('#content').val(out); }
        $('#mars-save-status').fadeIn().delay(1200).fadeOut();
        window.mars_initial_content = out;
    }

    /* ============================
       TOGGLE MODES
       ============================ */
    var builderActive = window.location.search.indexOf('mars_active=1') > -1 || localStorage.getItem('mars_active') === 'true';
    function toggleModes() {
        if (builderActive) {
            $('#mars-admin-wrapper').show();
            $('#postdivrich, .block-editor-block-list__layout, .edit-post-visual-editor').hide();
            $('#mars-btn-backend').addClass('button-primary').removeClass('button-secondary');
            $('#mars-btn-classic').addClass('button-secondary').removeClass('button-primary');
        } else {
            $('#mars-admin-wrapper').hide();
            $('#postdivrich, .block-editor-block-list__layout, .edit-post-visual-editor').show();
            $('#mars-btn-classic').addClass('button-primary').removeClass('button-secondary');
            $('#mars-btn-backend').addClass('button-secondary').removeClass('button-primary');
        }
    }
    $('#mars-btn-backend').on('click', function() { builderActive = true; localStorage.setItem('mars_active','true'); parseContentToBuilder(); toggleModes(); });
    $('#mars-btn-classic').on('click', function() { builderActive = false; localStorage.setItem('mars_active','false'); toggleModes(); });
    $('#mars-mode-switcher').insertBefore($('#postdivrich, .edit-post-header').first());

    /* ============================
       SORTABLES
       ============================ */
    function initSortables() {
        if (canvas.hasClass('ui-sortable')) canvas.sortable('destroy');
        canvas.sortable({ handle: '.mars-row-header', placeholder: 'ui-sortable-placeholder', update: function() { autoSyncBuilder(); } });
        $('.mars-elements-dropzone').each(function() { if ($(this).hasClass('ui-sortable')) $(this).sortable('destroy'); });
        $('.mars-elements-dropzone').sortable({ connectWith: '.mars-elements-dropzone', placeholder: 'ui-sortable-placeholder', update: function(e, ui) { if (this === ui.item.parent()[0]) autoSyncBuilder(); } });
        if ($('#mars-repeater-list').length) $('#mars-repeater-list').sortable({ placeholder: 'ui-sortable-placeholder' });
    }

    /* ============================
       ADD ROW
       ============================ */
    var rowLayouts = {
        '1': [['1/1']],
        '2': [['1/2','1/2']],
        '3': [['1/3','1/3','1/3']],
        '4': [['1/4','3/4']],
        '5': [['3/4','1/4']],
        '6': [['1/4','1/2','1/4']],
        '7': [['1/4','1/4','1/4','1/4']],
        '8': [['2/3','1/3']],
        '9': [['1/3','2/3']],
        '10': [['1/5','1/5','1/5','1/5','1/5']],
    };

    $('#mars-add-row').on('click', function() {
        var msg = 'Избери структура:\n1: Цяла ширина (1/1)\n2: Две равни колони (1/2 + 1/2)\n3: Три равни колони (1/3 + 1/3 + 1/3)\n4: Ляво тясно (1/4 + 3/4)\n5: Дясно тясно (3/4 + 1/4)\n6: Три с ляво/дясно тясно (1/4 + 1/2 + 1/4)\n7: Четири равни колони (1/4 x4)\n8: Широко ляво (2/3 + 1/3)\n9: Широко дясно (1/3 + 2/3)\n10: Пет равни колони (1/5 x5)';
        var choice = prompt(msg, '2');
        if (!choice) return;
        var cols = (rowLayouts[choice] ? rowLayouts[choice][0] : ['1/2','1/2']);
        var colsHtml = '';
        cols.forEach(function(w) { colsHtml += getColHtml(w); });
        canvas.append('<div class="mars-admin-row" data-shortcode="mars_row" data-atts=\'padding="40px 0" margin="" bg_color="" bg_image="" bg_overlay="" bg_overlay_opacity="0.5" layout="contained" content_placement="top" min_height="" border_top="" border_bottom="" css_animation="none" el_class=""\'>' +
            '<div class="mars-row-header"><span><span class="dashicons dashicons-move"></span> Ред (Row)</span><div class="mars-actions">' +
            '<button type="button" class="mars-edit-row" title="Настройки"><span class="dashicons dashicons-admin-generic"></span></button>' +
            '<button type="button" class="mars-clone-btn" title="Дублирай"><span class="dashicons dashicons-admin-page"></span></button>' +
            '<button type="button" class="mars-delete-btn" title="Изтрий"><span class="dashicons dashicons-trash"></span></button>' +
            '</div></div><div class="mars-admin-columns-container">'+colsHtml+'</div></div>');
        initSortables(); autoSyncBuilder();
    });

    function getColHtml(width) {
        return '<div class="mars-admin-column" data-shortcode="mars_column" data-atts=\'width="'+width+'" tablet_width="1/1" mobile_width="1/1" bg_color="" bg_image="" padding="" margin="" border="" border_radius="" box_shadow="none" text_align="left" vertical_align="top" css_animation="none" el_class=""\'>' +
            '<div class="mars-col-header"><span>'+width+'</span><div>' +
            '<button type="button" class="mars-edit-col" style="background:none;border:none;cursor:pointer;" title="Настройки"><span class="dashicons dashicons-admin-generic"></span></button>' +
            '<button type="button" class="button button-small add-element">+ Елемент</button>' +
            '</div></div><div class="mars-elements-dropzone"></div></div>';
    }

    /* ============================
       MODAL CONTROLS
       ============================ */
    $(document).on('click', '.mars-modal-close, #mars-cancel-element', function() { $('.mars-modal-overlay').hide(); });
    $(document).on('click', '.mars-modal-overlay', function(e) { if ($(e.target).hasClass('mars-modal-overlay')) $('.mars-modal-overlay').hide(); });

    $(document).on('click', '.add-element', function(e) {
        e.preventDefault();
        editingNode = $(this).closest('.mars-admin-column').find('.mars-elements-dropzone');
        editingType = 'new_element';
        $('#mars-modal-elements').css('display','flex');
    });

    $('.mars-el-card').on('click', function() {
        $('#mars-modal-elements').hide();
        currentType = $(this).data('type');
        openSettingsModal(currentType, {});
    });

    $(document).on('click', '.mars-edit-row, .mars-edit-col, .mars-edit-btn', function(e) {
        e.preventDefault();
        if ($(this).hasClass('mars-edit-row'))      editingNode = $(this).closest('.mars-admin-row');
        else if ($(this).hasClass('mars-edit-col')) editingNode = $(this).closest('.mars-admin-column');
        else                                        editingNode = $(this).closest('.mars-admin-element');
        editingType = editingNode.data('shortcode');
        var rawAtts = editingNode.attr('data-atts') || '';
        var content = editingNode.attr('data-content') || '';
        var attsObj = {}; var rx = /(\w+)=["']([^"']*)/g; var m;
        while ((m = rx.exec(rawAtts)) !== null) { attsObj[m[1]] = m[2]; }
        attsObj._content = content;
        openSettingsModal(editingType, attsObj);
    });

    /* ============================
       SETTINGS MODAL CONTENT
       ============================ */
    function commonHTML(data) {
        return '<div class="mars-settings-section">' +
            '<h4>🎨 Дизайн & Анимации</h4>' +
            '<div class="mars-form-row">' +
            '<div class="mars-form-group"><label>CSS Анимация</label><select id="common_animation">' +
            opt('none','Без анимация', data.css_animation) +
            opt('fadeIn','Fade In', data.css_animation) +
            opt('fadeInUp','Fade In Up', data.css_animation) +
            opt('fadeInDown','Fade In Down', data.css_animation) +
            opt('fadeInLeft','Fade In Left', data.css_animation) +
            opt('zoomIn','Zoom In', data.css_animation) +
            opt('bounceIn','Bounce In', data.css_animation) +
            '</select></div>' +
            '<div class="mars-form-group"><label>Допълнителен CSS клас</label><input type="text" id="common_class" value="'+esc(data.el_class||'')+'"><small>За персонализирани стилове</small></div>' +
            '</div></div>';
    }

    function opt(val, label, current) { return '<option value="'+val+'"'+(current===val?' selected':'')+'>'+label+'</option>'; }
    function esc(s) { return String(s).replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
    function field(id, label, val, type, note) {
        type = type || 'text';
        return '<div class="mars-form-group"><label>'+label+'</label><input type="'+type+'" id="'+id+'" value="'+esc(val||'')+'"'+(type==='color'?' style="height:38px;"':'')+'>'+( note ? '<small>'+note+'</small>' : '')+'</div>';
    }
    function selectField(id, label, options, current) {
        var s = '<div class="mars-form-group"><label>'+label+'</label><select id="'+id+'">';
        options.forEach(function(o) { s += opt(o[0], o[1], current); });
        return s + '</select></div>';
    }

    function openSettingsModal(type, data) {
        var body = $('#mars-settings-body'); body.empty(); $('#mars-tinymce-container').hide();
        var icons = [['dashicons-star-filled','⭐ Звезда'],['dashicons-heart','❤️ Сърце'],['dashicons-admin-users','👤 Потребители'],['dashicons-info','ℹ️ Информация'],['dashicons-location','📍 Локация'],['dashicons-phone','📞 Телефон'],['dashicons-email-alt','✉️ Имейл'],['dashicons-cart','🛒 Кошница'],['dashicons-shield','🛡️ Защита'],['dashicons-awards','🏆 Награда'],['dashicons-thumbs-up','👍 Like'],['dashicons-clock','⏰ Часовник'],['dashicons-chart-line','📈 График'],['dashicons-groups','👥 Екип'],['dashicons-lightbulb','💡 Идея'],['dashicons-hammer','🔨 Инструмент']];
        var iconOpts = icons.map(function(i){ return opt(i[0], i[1], data.icon); }).join('');

        $('#mars-settings-title').text('Настройки: ' + type.replace('mars_','').replace(/_/g,' ').toUpperCase());

        if (type === 'mars_row') {
            body.html(
                '<div class="mars-form-row">' +
                selectField('row_layout','Тип контейнер',[['contained','В контейнер (max 1200px)'],['full','Цяла ширина']],data.layout) +
                selectField('row_placement','Вертикално подравняване',[['top','Горе'],['middle','Средата'],['bottom','Долу']],data.content_placement) +
                '</div>' +
                '<div class="mars-form-row">' +
                field('row_padding','Вътрешни отстояния (Padding)',data.padding||'40px 0','text','напр. 60px 0') +
                field('row_margin','Външни отстояния (Margin)',data.margin||'','text','напр. 0 0 30px 0') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('row_bg_color','Фонов цвят',data.bg_color||'#ffffff','color') +
                field('row_min_height','Минимална височина',data.min_height||'','text','напр. 500px') +
                '</div>' +
                '<div class="mars-form-group"><label>Фоново изображение</label><div class="mars-upload-wrapper"><input type="text" id="row_bg_image" value="'+esc(data.bg_image||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                '<div class="mars-form-row">' +
                field('row_overlay','Цвят на наслояване (Overlay)',data.bg_overlay||'#000000','color') +
                field('row_overlay_opacity','Прозрачност на overlay (0-1)',data.bg_overlay_opacity||'0.5','text','0 = прозрачно, 1 = пълно') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('row_border_top','Горна рамка',data.border_top||'','text','напр. 3px solid #0073aa') +
                field('row_border_bottom','Долна рамка',data.border_bottom||'','text','напр. 1px solid #eee') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_column') {
            body.html(
                '<div class="mars-form-row">' +
                selectField('col_tablet','Таблет ширина',[['1/1','100% (1/1)'],['1/2','50% (1/2)']],data.tablet_width) +
                selectField('col_mob_width','Мобилна ширина',[['1/1','100% (1/1)'],['1/2','50% (1/2)']],data.mobile_width) +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('col_align','Хоризонтално подравняване (текст)',[['left','Ляво'],['center','Центриран'],['right','Дясно']],data.text_align) +
                selectField('col_valign','Вертикално подравняване',[['top','Горе'],['middle','Средата'],['bottom','Долу']],data.vertical_align) +
                '</div>' +
                '<div class="mars-form-row">' +
                field('col_bg_color','Фонов цвят',data.bg_color||'#ffffff','color') +
                selectField('col_shadow','Сянка (Box Shadow)',[['none','Без сянка'],['small','Лека сянка'],['medium','Средна сянка'],['large','Тежка сянка']],data.box_shadow) +
                '</div>' +
                '<div class="mars-form-group"><label>Фоново изображение на колоната</label><div class="mars-upload-wrapper"><input type="text" id="col_bg_image" value="'+esc(data.bg_image||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                '<div class="mars-form-row">' +
                field('col_padding','Padding',data.padding||'','text','напр. 30px 25px') +
                field('col_margin','Margin',data.margin||'','text','напр. 0 0 20px 0') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('col_radius','Border Radius',data.border_radius||'','text','напр. 8px') +
                field('col_border','Border',data.border||'','text','напр. 1px solid #e5e7eb') +
                '</div>' +
                '<input type="hidden" id="col_width" value="'+esc(data.width||'1/1')+'">' +
                commonHTML(data)
            );
        } else if (type === 'mars_text') {
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
            body.html(commonHTML(data));
        } else if (type === 'mars_button') {
            body.html(
                field('btn_text','Текст на бутона',data.text||'Кликни тук') +
                field('btn_url','Линк (URL)',data.url||'https://','url') +
                '<div class="mars-form-row">' +
                selectField('btn_target','Отваряне',[['_self','Същия прозорец'],['_blank','Нов прозорец']],data.target) +
                selectField('btn_size','Размер',[['small','Малък'],['medium','Среден'],['large','Голям'],['xlarge','Extra Large']],data.size) +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('btn_style','Стил',[['filled','Запълнен'],['outline','Очертан (Outline)'],['ghost','Ghost']],data.style) +
                selectField('btn_align','Подравняване',[['left','Ляво'],['center','Централно'],['right','Дясно']],data.align) +
                '</div>' +
                '<div class="mars-form-row">' +
                field('btn_color','Цвят на фона',data.color||'#0073aa','color') +
                field('btn_text_color','Цвят на текста',data.text_color||'#ffffff','color') +
                '</div>' +
                '<div class="mars-form-group"><label>Иконка (по избор)</label><select id="btn_icon"><option value="">Без иконка</option>' + iconOpts + '</select></div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_image') {
            body.html(
                '<div class="mars-form-group"><label>Изображение</label><div class="mars-upload-wrapper"><input type="text" id="img_url" value="'+esc(data.url||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                field('img_link','Линк при клик (по избор)',data.link||'','url') +
                '<div class="mars-form-row">' +
                selectField('img_align','Подравняване',[['left','Ляво'],['center','Центриран'],['right','Дясно']],data.align) +
                selectField('img_style','Стил',[['default','Стандартно'],['rounded','Заоблени ъгли'],['circle','Кръгло'],['shadow','Сянка'],['outline','Бяла Рамка']],data.img_style) +
                '</div>' +
                field('img_alt','Alt текст',data.alt||'','text','За SEO и достъпност') +
                field('img_width','Широчина (по избор)',data.width||'','text','напр. 300px или 80%') +
                commonHTML(data)
            );
        } else if (type === 'mars_spacer') {
            body.html(field('spc_height','Височина',data.height||'30px','text','напр. 50px') + commonHTML(data));
        } else if (type === 'mars_divider') {
            body.html(
                '<div class="mars-form-row">' +
                field('div_color','Цвят',data.color||'#dddddd','color') +
                field('div_thickness','Дебелина',data.thickness||'1px','text') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('div_style','Стил',[['solid','Плътна'],['dashed','Пунктир'],['dotted','Точки'],['double','Двойна']],data.style) +
                field('div_width','Ширина',data.width||'100%','text','напр. 60%') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_infobox') {
            body.html(
                '<div class="mars-form-group"><label>Иконка</label><select id="info_icon">' + iconOpts + '</select></div>' +
                field('info_title','Заглавие',data.title||'Заглавие') +
                '<div class="mars-form-row">' +
                field('info_icon_color','Цвят на иконката',data.icon_color||'#0073aa','color') +
                field('info_icon_bg','Фон на иконката (по избор)',data.icon_bg||'','color') +
                '</div>' +
                selectField('info_style','Стил',[['default','Стандартен'],['boxed','С фон'],['colored','Цветен']],data.style) +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '<p>Опишете услугата или характеристиката.</p>';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_counter') {
            body.html(
                field('cnt_number','Число (целева стойност)',data.number||'100') +
                field('cnt_title','Заглавие под числото',data.title||'Успешни проекта') +
                '<div class="mars-form-row">' +
                field('cnt_prefix','Префикс (преди числото)',data.prefix||'','text','напр. $') +
                field('cnt_suffix','Суфикс (след числото)',data.suffix||'','text','напр. +') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cnt_color','Цвят на числото',data.color||'#0073aa','color') +
                field('cnt_duration','Скорост на анимацията (ms)',data.duration||'2000','text','напр. 2000') +
                '</div>' +
                '<div class="mars-form-group"><label>Иконка (по избор)</label><select id="cnt_icon"><option value="">Без иконка</option>' + iconOpts + '</select></div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_testimonial') {
            body.html(
                '<div class="mars-form-row">' +
                field('tes_name','Имена на клиента',data.name||'Иван Иванов') +
                field('tes_role','Длъжност / Компания',data.role||'') +
                '</div>' +
                '<div class="mars-form-group"><label>Снимка (аватар)</label><div class="mars-upload-wrapper"><input type="text" id="tes_avatar" value="'+esc(data.avatar||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                '<div class="mars-form-row">' +
                selectField('tes_rating','Рейтинг (звезди)',[['5','★★★★★ (5)'],['4','★★★★☆ (4)'],['3','★★★☆☆ (3)'],['2','★★☆☆☆ (2)'],['1','★☆☆☆☆ (1)']],data.rating||'5') +
                selectField('tes_style','Стил',[['card','Картичка (Card)'],['minimal','Минимален']],data.style||'card') +
                '</div>' +
                field('tes_accent','Цвят на акцента',data.accent_color||'#0073aa','color') +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '<p>Страхотен продукт! Много доволни от резултатите.</p>';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_cta') {
            body.html(
                field('cta_title','Заглавие',data.title||'Готов ли си да започнеш?') +
                '<div class="mars-form-row">' +
                field('cta_btn_text','Текст на бутона',data.btn_text||'Свържи се с нас') +
                field('cta_btn_url','Линк на бутона',data.btn_url||'#','url') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cta_bg','Фонов цвят',data.bg_color||'#0073aa','color') +
                field('cta_text_color','Цвят на текста',data.text_color||'#ffffff','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cta_btn_color','Цвят на бутона',data.btn_color||'#ffffff','color') +
                field('cta_btn_text_color','Цвят на текста в бутона',data.btn_text_color||'#0073aa','color') +
                '</div>' +
                selectField('cta_style','Стил',[['inline','Бутон до текст'],['stacked','Бутон под текст']],data.style||'inline') +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_video') {
            body.html(
                field('vid_url','URL на видеото',data.url||'','url','YouTube, Vimeo или директен .mp4 линк') +
                '<div class="mars-form-row">' +
                selectField('vid_type','Тип видео',[['youtube','YouTube'],['vimeo','Vimeo'],['self','Самостоятелен файл (.mp4)']],data.type||'youtube') +
                selectField('vid_ratio','Пропорция',[['16:9','16:9 (стандартно)'],['4:3','4:3'],['1:1','1:1 (квадрат)'],['21:9','21:9 (широк)']],data.ratio||'16:9') +
                '</div>' +
                selectField('vid_autoplay','Автоматично пускане',[['false','Не'],['true','Да (muted)']],data.autoplay||'false') +
                commonHTML(data)
            );
        } else if (type === 'mars_gmap') {
            body.html(
                '<div class="mars-form-group"><label>Google Карта iFrame код</label><textarea id="gmap_url" rows="4" style="width:100%;">'+esc(data.iframe_url||'')+'</textarea><small>Залепи целия &lt;iframe&gt; код от Google Maps</small></div>' +
                field('gmap_height','Височина',data.height||'300px','text') +
                commonHTML(data)
            );
        } else if (type === 'mars_slider') {
            body.html(
                '<div class="mars-form-group"><label>Изображения</label><div class="mars-upload-wrapper"><input type="text" id="sl_images" value="'+esc(data.images||'')+'"><button type="button" class="button mars-media-btn mars-gallery-upload">📷 Мулти-избор</button></div><small>Избери едно или повече изображения</small></div>' +
                '<div class="mars-form-row">' +
                field('sl_height','Височина',data.height||'400px','text') +
                selectField('sl_autoplay','Автоматично превъртане',[['false','Не'],['true','Да (на 4 сек)']],data.autoplay||'false') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_accordion' || type === 'mars_tabs') {
            var items = [];
            if (data._content) { try { items = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
            if (!items.length) items = [{title:'Елемент 1', content:'Текст...'}];
            var html = selectField('repeater_style', type === 'mars_tabs' ? 'Стил на таб навигацията' : 'Стил на акордеона', [['default','Стандартен'],['minimal','Минимален']], data.style || 'default');
            html += '<div id="mars-repeater-list">';
            items.forEach(function(item) { html += getRepeaterRowHtml(item.title, item.content); });
            html += '</div><button type="button" class="button add-repeater-item" style="margin-bottom:15px;">+ Добави Нов Елемент</button>' + commonHTML(data);
            body.html(html);
            initSortables();
        } else if (type === 'mars_progress_bar') {
            body.html(
                field('pb_title','Заглавие',data.title||'') +
                '<div class="mars-form-row">' +
                field('pb_value','Стойност (%)',data.value||'50','number') +
                field('pb_height','Височина (px)',data.height||'20','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pb_color','Цвят',data.color||'#0073aa','color') +
                field('pb_bg_color','Фон',data.bg_color||'#e5e7eb','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('pb_striped','Ивици',[['false','Не'],['true','Да']],data.striped||'false') +
                selectField('pb_show_value','Покажи стойност',[['true','Да'],['false','Не']],data.show_value||'true') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_pricing_table') {
            body.html(
                '<div class="mars-form-row">' +
                field('pt_title','Заглавие на план',data.title||'Basic') +
                field('pt_price','Цена',data.price||'29') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pt_currency','Валута',data.currency||'$') +
                field('pt_period','Период',data.period||'/мес.') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pt_btn_text','Бутон текст',data.btn_text||'Избери План') +
                field('pt_btn_url','Бутон URL',data.btn_url||'#','url') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pt_header_bg','Хедър фон',data.header_bg||'#0073aa','color') +
                field('pt_btn_color','Бутон цвят',data.btn_color||'#0073aa','color') +
                '</div>' +
                selectField('pt_featured','Популярен',[['false','Не'],['true','Да']],data.featured||'false') +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : 'Функция 1\nФункция 2\nФункция 3\n✗ Неактивна функция';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_team_member') {
            body.html(
                '<div class="mars-form-row">' +
                field('tm_name','Име',data.name||'Име') +
                field('tm_role','Позиция',data.role||'Позиция') +
                '</div>' +
                '<div class="mars-form-group"><label>Снимка</label><div class="mars-upload-wrapper"><input type="text" id="tm_image" value="'+esc(data.image||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                '<div class="mars-settings-section"><h4>Социални мрежи</h4>' +
                field('tm_facebook','Facebook',data.facebook||'','url') +
                field('tm_linkedin','LinkedIn',data.linkedin||'','url') +
                field('tm_instagram','Instagram',data.instagram||'','url') +
                field('tm_email','Email',data.email||'') +
                '</div>' +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_alert') {
            body.html(
                '<div class="mars-form-row">' +
                selectField('al_type','Тип',[['info','Информация'],['success','Успех'],['warning','Предупреждение'],['error','Грешка']],data.type||'info') +
                field('al_title','Заглавие',data.title||'') +
                '</div>' +
                selectField('al_dismissible','Закриваем',[['false','Не'],['true','Да']],data.dismissible||'false') +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : 'Текст на съобщението';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_heading') {
            body.html(
                field('hd_text','Текст',data.text||'Заглавие') +
                field('hd_subtitle','Подзаглавие',data.subtitle||'') +
                '<div class="mars-form-row">' +
                selectField('hd_tag','HTML Таг',[['h1','H1'],['h2','H2'],['h3','H3'],['h4','H4']],data.tag||'h2') +
                selectField('hd_align','Подравняване',[['center','Център'],['left','Ляво'],['right','Дясно']],data.align||'center') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('hd_color','Цвят',data.color||'','color') +
                field('hd_font_size','Размер',data.font_size||'','text','напр. 36px') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('hd_transform','Трансформация',[['','Няма'],['uppercase','ГЛАВНИ'],['capitalize','Capitalize']],data.text_transform||'') +
                selectField('hd_line','Декоративна линия',[['none','Без'],['single','Единична'],['double','Двойна']],data.line||'none') +
                '</div>' +
                field('hd_line_color','Цвят на линия',data.line_color||'#0073aa','color') +
                commonHTML(data)
            );
        } else if (type === 'mars_icon_list') {
            body.html(
                '<div class="mars-form-row">' +
                field('il_icon_color','Цвят на икони',data.icon_color||'#0073aa','color') +
                field('il_icon_size','Размер (px)',data.icon_size||'18','number') +
                '</div>' +
                '<p style="color:#666;font-size:12px;">Съдържание: JSON масив, напр. [{"icon":"dashicons-yes","text":"Елемент 1"},{"icon":"dashicons-yes","text":"Елемент 2"}]</p>' +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '[{"icon":"dashicons-yes","text":"Елемент 1"},{"icon":"dashicons-yes","text":"Елемент 2"},{"icon":"dashicons-yes","text":"Елемент 3"}]';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_social_icons') {
            body.html(
                '<div class="mars-form-row">' +
                selectField('si_style','Стил',[['colored','Цветни'],['grey','Сиви']],data.style||'colored') +
                field('si_size','Размер (px)',data.size||'36','number') +
                '</div>' +
                selectField('si_align','Подравняване',[['center','Център'],['flex-start','Ляво'],['flex-end','Дясно']],data.align||'center') +
                '<div class="mars-settings-section"><h4>Линкове</h4>' +
                field('si_facebook','Facebook',data.facebook||'','url') +
                field('si_twitter','Twitter/X',data.twitter||'','url') +
                field('si_instagram','Instagram',data.instagram||'','url') +
                field('si_linkedin','LinkedIn',data.linkedin||'','url') +
                field('si_youtube','YouTube',data.youtube||'','url') +
                field('si_tiktok','TikTok',data.tiktok||'','url') +
                field('si_github','GitHub',data.github||'','url') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_flipbox') {
            body.html(
                '<div class="mars-settings-section"><h4>Предна страна</h4>' +
                field('fb_front_title','Заглавие',data.front_title||'Предна страна') +
                '<div class="mars-form-row">' +
                field('fb_front_icon','Икона (dashicons)',data.front_icon||'dashicons-star-filled') +
                field('fb_front_bg','Фон',data.front_bg||'#0073aa','color') +
                '</div></div>' +
                '<div class="mars-settings-section"><h4>Задна страна</h4>' +
                field('fb_back_title','Заглавие',data.back_title||'Задна страна') +
                field('fb_back_bg','Фон',data.back_bg||'#1d2327','color') +
                '<div class="mars-form-row">' +
                field('fb_back_btn_text','Бутон текст',data.back_btn_text||'Научи повече') +
                field('fb_back_btn_url','Бутон URL',data.back_btn_url||'#','url') +
                '</div></div>' +
                '<div class="mars-form-row">' +
                field('fb_height','Височина (px)',data.height||'280','number') +
                selectField('fb_direction','Посока',[['horizontal','Хоризонтално'],['vertical','Вертикално']],data.direction||'horizontal') +
                '</div>' +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : 'Описание на задната страна';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_before_after') {
            body.html(
                '<div class="mars-form-group"><label>Преди (изображение)</label><div class="mars-upload-wrapper"><input type="text" id="ba_before_image" value="'+esc(data.before_image||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                '<div class="mars-form-group"><label>След (изображение)</label><div class="mars-upload-wrapper"><input type="text" id="ba_after_image" value="'+esc(data.after_image||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                '<div class="mars-form-row">' +
                field('ba_before_label','Етикет "Преди"',data.before_label||'Преди') +
                field('ba_after_label','Етикет "След"',data.after_label||'След') +
                '</div>' +
                field('ba_height','Височина (px)',data.height||'400','number') +
                commonHTML(data)
            );
        } else if (type === 'mars_separator_text') {
            body.html(
                field('st_text','Текст',data.text||'') +
                field('st_icon','Икона (ако няма текст)',data.icon||'','text','напр. dashicons-star-filled') +
                '<div class="mars-form-row">' +
                field('st_color','Цвят на линия',data.color||'#e5e7eb','color') +
                field('st_text_color','Цвят на текст',data.text_color||'#6b7280','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('st_thickness','Дебелина (px)',data.thickness||'1','number') +
                selectField('st_style','Стил',[['solid','Плътна'],['dashed','Пунктир'],['dotted','Точки']],data.style||'solid') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_countdown') {
            body.html(
                field('cd_date','Целева дата',data.date||'','text','Формат: 2025-12-31 23:59:59') +
                field('cd_title','Заглавие (над брояча)',data.title||'') +
                '<div class="mars-form-row">' +
                field('cd_bg','Фон на кутиите',data.bg_color||'#1f2937','color') +
                field('cd_text_color','Цвят на числата',data.text_color||'#ffffff','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cd_label_color','Цвят на етикети',data.label_color||'#9ca3af','color') +
                field('cd_accent','Акцент цвят',data.accent_color||'#3b82f6','color') +
                '</div>' +
                selectField('cd_size','Размер',[['small','Малък'],['medium','Среден'],['large','Голям']],data.size||'medium') +
                field('cd_expired_text','Текст при изтичане',data.expired_text||'Времето изтече!') +
                commonHTML(data)
            );
        } else if (type === 'mars_stats_counter') {
            body.html(
                '<div class="mars-settings-section"><h4>Статистики (до 4 броя)</h4>' +
                '<div class="mars-form-row">' +
                field('sc_num1','Число 1',data.number1||'1500') +
                field('sc_label1','Етикет 1',data.label1||'Клиенти') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_suffix1','Суфикс 1',data.suffix1||'+') +
                field('sc_prefix1','Префикс 1',data.prefix1||'') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_num2','Число 2',data.number2||'') +
                field('sc_label2','Етикет 2',data.label2||'') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_num3','Число 3',data.number3||'') +
                field('sc_label3','Етикет 3',data.label3||'') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_num4','Число 4',data.number4||'') +
                field('sc_label4','Етикет 4',data.label4||'') +
                '</div></div>' +
                '<div class="mars-form-row">' +
                field('sc_color','Цвят на числата',data.color||'#0073aa','color') +
                field('sc_duration','Анимация (ms)',data.duration||'2000','number') +
                '</div>' +
                selectField('sc_columns','Колони',[['2','2'],['3','3'],['4','4']],data.columns||'4') +
                commonHTML(data)
            );
        } else if (type === 'mars_testimonial_carousel') {
            body.html(
                '<div class="mars-settings-section"><h4>Отзиви</h4>' +
                '<div id="mars-testimonial-list">' +
                '</div>' +
                '<button type="button" class="button" id="mars-add-testimonial">+ Добави Отзив</button></div>' +
                '<div class="mars-form-row">' +
                field('tc_autoplay','Авто-плъзгане (ms, 0=изкл.)',data.autoplay||'5000','number') +
                selectField('tc_style','Стил',[['cards','Карти'],['minimal','Минимален'],['bubble','Балонче']],data.style||'cards') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('tc_bg','Фон',data.bg_color||'#f8f9fa','color') +
                field('tc_accent','Акцент',data.accent_color||'#f59e0b','color') +
                '</div>' +
                commonHTML(data)
            );
            var items = [];
            if (data._content) { try { items = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
            if (!items.length) items = [{name:"Клиент",text:"Страхотно обслужване!",role:"CEO",rating:"5"}];
            var list = $('#mars-testimonial-list');
            items.forEach(function(it) {
                list.append('<div class="mars-testimonial-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
                    '<div class="mars-form-row">' +
                    '<div class="mars-form-group" style="flex:1;"><label>Име</label><input type="text" class="tc-name" value="'+esc(it.name||'')+'"></div>' +
                    '<div class="mars-form-group" style="flex:1;"><label>Позиция</label><input type="text" class="tc-role" value="'+esc(it.role||'')+'"></div>' +
                    '</div>' +
                    '<div class="mars-form-group"><label>Текст</label><textarea class="tc-text" rows="2" style="width:100%;">'+esc(it.text||'')+'</textarea></div>' +
                    '<div class="mars-form-row">' +
                    '<div class="mars-form-group" style="flex:1;"><label>Рейтинг (1-5)</label><input type="number" class="tc-rating" min="1" max="5" value="'+(it.rating||5)+'"></div>' +
                    '<div class="mars-form-group" style="flex:1;"><label>Снимка URL</label><input type="text" class="tc-image" value="'+esc(it.image||'')+'"></div>' +
                    '</div>' +
                    '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-testimonial-item\x27).remove();" style="color:#dc2626;">✕ Премахни</button>' +
                    '</div>');
            });
        } else if (type === 'mars_gallery_grid') {
            body.html(
                '<div class="mars-form-group"><label>Изображения</label><div class="mars-upload-wrapper"><input type="text" id="gg_images" value="'+esc(data.images||'')+'"><button type="button" class="button mars-media-btn mars-gallery-upload">📷 Мулти-избор</button></div><small>Избери едно или повече изображения</small></div>' +
                '<div class="mars-form-row">' +
                selectField('gg_columns','Колони',[['2','2'],['3','3'],['4','4'],['5','5']],data.columns||'3') +
                field('gg_gap','Разстояние (px)',data.gap||'10','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('gg_lightbox','Lightbox',[['true','Да'],['false','Не']],data.lightbox||'true') +
                selectField('gg_hover','Hover ефект',[['zoom','Zoom'],['fade','Fade'],['none','Без']],data.hover_effect||'zoom') +
                '</div>' +
                selectField('gg_ratio','Пропорции',[['square','Квадрат'],['landscape','Пейзаж'],['portrait','Портрет'],['auto','Авто']],data.ratio||'square') +
                commonHTML(data)
            );
        } else if (type === 'mars_faq') {
            body.html(
                '<div class="mars-settings-section"><h4>Въпроси и Отговори</h4>' +
                '<div id="mars-faq-list"></div>' +
                '<button type="button" class="button" id="mars-add-faq">+ Добави Въпрос</button></div>' +
                '<div class="mars-form-row">' +
                selectField('fq_style','Стил',[['default','Стандартен'],['bordered','С рамка'],['separated','Разделен']],data.style||'default') +
                field('fq_accent','Акцент цвят',data.accent_color||'#0073aa','color') +
                '</div>' +
                selectField('fq_schema','SEO Schema (JSON-LD)',[['true','Да'],['false','Не']],data.schema||'true') +
                commonHTML(data)
            );
            var faqItems = [];
            if (data._content) { try { faqItems = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
            if (!faqItems.length) faqItems = [{q:"Въпрос 1?",a:"Отговор 1"}];
            var faqList = $('#mars-faq-list');
            faqItems.forEach(function(it) {
                faqList.append('<div class="mars-faq-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
                    '<div class="mars-form-group"><label>Въпрос</label><input type="text" class="fq-question" value="'+esc(it.q||'')+'" style="width:100%;"></div>' +
                    '<div class="mars-form-group"><label>Отговор</label><textarea class="fq-answer" rows="2" style="width:100%;">'+esc(it.a||'')+'</textarea></div>' +
                    '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-faq-item\x27).remove();" style="color:#dc2626;">✕ Премахни</button>' +
                    '</div>');
            });
        } else if (type === 'mars_animated_text') {
            body.html(
                field('at_prefix','Префикс (преди анимирания текст)',data.prefix||'Ние сме') +
                field('at_words','Думи (разделени с запетая)',data.words||'Иновативни,Креативни,Мощни') +
                field('at_suffix','Суфикс (след анимирания текст)',data.suffix||'') +
                '<div class="mars-form-row">' +
                field('at_color','Цвят на анимирания текст',data.color||'#0073aa','color') +
                field('at_font_size','Размер на шрифта',data.font_size||'42px') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('at_speed','Скорост (ms)',data.speed||'100','number') +
                field('at_pause','Пауза (ms)',data.pause||'2000','number') +
                '</div>' +
                selectField('at_align','Подравняване',[['center','Център'],['left','Ляво'],['right','Дясно']],data.align||'center') +
                commonHTML(data)
            );
        } else if (type === 'mars_logo_carousel') {
            body.html(
                '<div class="mars-form-group"><label>Лого изображения</label><div class="mars-upload-wrapper"><input type="text" id="lc_images" value="'+esc(data.images||'')+'"><button type="button" class="button mars-media-btn mars-gallery-upload">📷 Мулти-избор</button></div><small>Избери лога на клиенти/партньори</small></div>' +
                '<div class="mars-form-row">' +
                field('lc_height','Височина',data.height||'80px') +
                field('lc_speed','Скорост',data.speed||'30','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('lc_grayscale','Черно-бели',[['true','Да'],['false','Не']],data.grayscale||'true') +
                field('lc_bg','Фон',data.bg_color||'','color') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_star_rating') {
            body.html(
                '<div class="mars-form-row">' +
                field('sr_rating','Рейтинг (1-5)',data.rating||'5','number') +
                field('sr_max','Максимум',data.max||'5','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sr_color','Цвят',data.color||'#fbbf24','color') +
                field('sr_size','Размер (px)',data.size||'24','number') +
                '</div>' +
                field('sr_label','Етикет (по избор)',data.label||'') +
                selectField('sr_interactive','Интерактивен',[['false','Не'],['true','Да']],data.interactive||'false') +
                selectField('sr_align','Подравняване',[['center','Център'],['flex-start','Ляво'],['flex-end','Дясно']],data.align||'center') +
                commonHTML(data)
            );
        } else if (type === 'mars_image_hotspot') {
            body.html(
                '<div class="mars-form-group"><label>Фоново изображение</label><div class="mars-upload-wrapper"><input type="text" id="ih_image" value="'+esc(data.image||'')+'"><button type="button" class="button mars-media-btn">📷 Избери</button></div></div>' +
                '<p style="color:#666;font-size:12px;">Hotspot точки: JSON масив, напр. [{"x":30,"y":50,"title":"Заглавие","text":"Описание","color":"#0073aa"}]</p>' +
                commonHTML(data)
            );
            $("#mars-tinymce-container").show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '[{"x":30,"y":40,"title":"Точка 1","text":"Описание тук","color":"#0073aa"},{"x":70,"y":60,"title":"Точка 2","text":"Друго описание","color":"#ef4444"}]';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $("#mars_hidden_editor").val(txt);
            }, 100);
        } else if (type === 'mars_toc') {
            body.html(
                field('toc_title','Заглавие',data.title||'Съдържание') +
                '<div class="mars-form-row">' +
                selectField('toc_style','Стил',[['boxed','Кутия'],['minimal','Минимален'],['sidebar','Странично']],data.style||'boxed') +
                selectField('toc_collapsible','Сгъваемо',[['true','Да'],['false','Не']],data.collapsible||'true') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('toc_bg','Фон',data.bg_color||'#f8f9fa','color') +
                field('toc_accent','Акцент',data.accent_color||'#0073aa','color') +
                '</div>' +
                commonHTML(data)
            );
        }

        $('#mars-modal-settings').css('display','flex');
    }

    function getRepeaterRowHtml(title, content) {
        return '<div class="mars-repeater-item">' +
            '<button type="button" class="mars-repeater-remove">&times; Изтрий</button>' +
            '<div class="mars-form-group"><label>Заглавие</label><input type="text" class="rep-title" value="'+esc(title||'')+'"></div>' +
            '<div class="mars-form-group"><label>Съдържание</label><textarea class="rep-content" rows="3" style="width:100%;">'+esc(content||'')+'</textarea></div>' +
            '</div>';
    }

    $(document).on('click', '.add-repeater-item', function() { $('#mars-repeater-list').append(getRepeaterRowHtml('Нов Елемент','')); initSortables(); });
    $(document).on('click', '.mars-repeater-remove', function() { $(this).closest('.mars-repeater-item').remove(); });

    /* ============================
       MEDIA UPLOADER
       ============================ */
    var wpMediaUploader;
    $(document).on('click', '.mars-media-btn', function(e) {
        e.preventDefault();
        var inputField = $(this).siblings('input');
        var isMultiple = $(this).hasClass('mars-gallery-upload');
        wpMediaUploader = wp.media({ title: 'Избери Изображение', multiple: isMultiple });
        wpMediaUploader.on('select', function() {
            var selection = wpMediaUploader.state().get('selection');
            if (isMultiple) {
                var urls = []; selection.map(function(a) { urls.push(a.toJSON().url); });
                inputField.val(urls.join(','));
            } else { inputField.val(selection.first().toJSON().url); }
        });
        wpMediaUploader.open();
    });

    /* ============================
       SAVE ELEMENT
       ============================ */
    $('#mars-save-element').on('click', function() {
        var attsStr = '', contentStr = '';
        var type = (editingType === 'new_element') ? currentType : editingType;
        var anim = $('#common_animation').val() || 'none';
        var cls  = $('#common_class').val() || '';
        var common = 'css_animation="'+anim+'" el_class="'+cls+'"';

        function v(id) { return $('#'+id).val() || ''; }

        if (type === 'mars_row') {
            attsStr = 'padding="'+v('row_padding')+'" margin="'+v('row_margin')+'" bg_color="'+v('row_bg_color')+'" bg_image="'+v('row_bg_image')+'" bg_overlay="'+v('row_overlay')+'" bg_overlay_opacity="'+v('row_overlay_opacity')+'" layout="'+v('row_layout')+'" content_placement="'+v('row_placement')+'" min_height="'+v('row_min_height')+'" border_top="'+v('row_border_top')+'" border_bottom="'+v('row_border_bottom')+'" '+common;
        } else if (type === 'mars_column') {
            attsStr = 'width="'+v('col_width')+'" tablet_width="'+v('col_tablet')+'" mobile_width="'+v('col_mob_width')+'" bg_color="'+v('col_bg_color')+'" bg_image="'+v('col_bg_image')+'" padding="'+v('col_padding')+'" margin="'+v('col_margin')+'" border="'+v('col_border')+'" border_radius="'+v('col_radius')+'" box_shadow="'+v('col_shadow')+'" text_align="'+v('col_align')+'" vertical_align="'+v('col_valign')+'" '+common;
        } else if (type === 'mars_text') {
            attsStr = common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_button') {
            attsStr = 'text="'+v('btn_text')+'" url="'+v('btn_url')+'" target="'+v('btn_target')+'" color="'+v('btn_color')+'" text_color="'+v('btn_text_color')+'" size="'+v('btn_size')+'" style="'+v('btn_style')+'" icon="'+v('btn_icon')+'" align="'+v('btn_align')+'" '+common;
        } else if (type === 'mars_image') {
            attsStr = 'url="'+v('img_url')+'" link="'+v('img_link')+'" link_target="'+v('img_link_target')+'" align="'+v('img_align')+'" img_style="'+v('img_style')+'" alt="'+v('img_alt')+'" width="'+v('img_width')+'" '+common;
        } else if (type === 'mars_spacer') {
            attsStr = 'height="'+v('spc_height')+'" '+common;
        } else if (type === 'mars_divider') {
            attsStr = 'color="'+v('div_color')+'" thickness="'+v('div_thickness')+'" style="'+v('div_style')+'" width="'+v('div_width')+'" '+common;
        } else if (type === 'mars_gmap') {
            attsStr = 'iframe_url="'+v('gmap_url').replace(/"/g,"'")+'" height="'+v('gmap_height')+'" '+common;
        } else if (type === 'mars_infobox') {
            attsStr = 'icon="'+v('info_icon')+'" title="'+v('info_title')+'" icon_color="'+v('info_icon_color')+'" icon_bg="'+v('info_icon_bg')+'" style="'+v('info_style')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_slider') {
            attsStr = 'images="'+v('sl_images')+'" height="'+v('sl_height')+'" autoplay="'+v('sl_autoplay')+'" '+common;
        } else if (type === 'mars_counter') {
            attsStr = 'number="'+v('cnt_number')+'" title="'+v('cnt_title')+'" prefix="'+v('cnt_prefix')+'" suffix="'+v('cnt_suffix')+'" color="'+v('cnt_color')+'" icon="'+v('cnt_icon')+'" duration="'+v('cnt_duration')+'" '+common;
        } else if (type === 'mars_testimonial') {
            attsStr = 'name="'+v('tes_name')+'" role="'+v('tes_role')+'" avatar="'+v('tes_avatar')+'" rating="'+v('tes_rating')+'" style="'+v('tes_style')+'" accent_color="'+v('tes_accent')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_cta') {
            attsStr = 'title="'+v('cta_title')+'" btn_text="'+v('cta_btn_text')+'" btn_url="'+v('cta_btn_url')+'" bg_color="'+v('cta_bg')+'" text_color="'+v('cta_text_color')+'" btn_color="'+v('cta_btn_color')+'" btn_text_color="'+v('cta_btn_text_color')+'" style="'+v('cta_style')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_video') {
            attsStr = 'url="'+v('vid_url')+'" type="'+v('vid_type')+'" ratio="'+v('vid_ratio')+'" autoplay="'+v('vid_autoplay')+'" '+common;
        } else if (type === 'mars_accordion' || type === 'mars_tabs') {
            attsStr = 'style="'+v('repeater_style')+'" '+common;
            var items = [];
            $('#mars-repeater-list .mars-repeater-item').each(function() {
                items.push({ title: $(this).find('.rep-title').val(), content: $(this).find('.rep-content').val() });
            });
            contentStr = utf8_to_b64(JSON.stringify(items));
        } else if (type === 'mars_progress_bar') {
            attsStr = 'title="'+v('pb_title')+'" value="'+v('pb_value')+'" color="'+v('pb_color')+'" bg_color="'+v('pb_bg_color')+'" height="'+v('pb_height')+'" striped="'+v('pb_striped')+'" show_value="'+v('pb_show_value')+'" '+common;
        } else if (type === 'mars_pricing_table') {
            attsStr = 'title="'+v('pt_title')+'" price="'+v('pt_price')+'" currency="'+v('pt_currency')+'" period="'+v('pt_period')+'" btn_text="'+v('pt_btn_text')+'" btn_url="'+v('pt_btn_url')+'" header_bg="'+v('pt_header_bg')+'" btn_color="'+v('pt_btn_color')+'" featured="'+v('pt_featured')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_team_member') {
            attsStr = 'name="'+v('tm_name')+'" role="'+v('tm_role')+'" image="'+v('tm_image')+'" facebook="'+v('tm_facebook')+'" linkedin="'+v('tm_linkedin')+'" instagram="'+v('tm_instagram')+'" email="'+v('tm_email')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_alert') {
            attsStr = 'type="'+v('al_type')+'" title="'+v('al_title')+'" dismissible="'+v('al_dismissible')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_heading') {
            attsStr = 'text="'+v('hd_text')+'" subtitle="'+v('hd_subtitle')+'" tag="'+v('hd_tag')+'" align="'+v('hd_align')+'" color="'+v('hd_color')+'" font_size="'+v('hd_font_size')+'" text_transform="'+v('hd_transform')+'" line="'+v('hd_line')+'" line_color="'+v('hd_line_color')+'" '+common;
        } else if (type === 'mars_icon_list') {
            attsStr = 'icon_color="'+v('il_icon_color')+'" icon_size="'+v('il_icon_size')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_social_icons') {
            attsStr = 'style="'+v('si_style')+'" size="'+v('si_size')+'" align="'+v('si_align')+'" facebook="'+v('si_facebook')+'" twitter="'+v('si_twitter')+'" instagram="'+v('si_instagram')+'" linkedin="'+v('si_linkedin')+'" youtube="'+v('si_youtube')+'" tiktok="'+v('si_tiktok')+'" github="'+v('si_github')+'" '+common;
        } else if (type === 'mars_flipbox') {
            attsStr = 'front_title="'+v('fb_front_title')+'" front_icon="'+v('fb_front_icon')+'" front_bg="'+v('fb_front_bg')+'" back_title="'+v('fb_back_title')+'" back_bg="'+v('fb_back_bg')+'" back_btn_text="'+v('fb_back_btn_text')+'" back_btn_url="'+v('fb_back_btn_url')+'" height="'+v('fb_height')+'" direction="'+v('fb_direction')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_before_after') {
            attsStr = 'before_image="'+v('ba_before_image')+'" after_image="'+v('ba_after_image')+'" before_label="'+v('ba_before_label')+'" after_label="'+v('ba_after_label')+'" height="'+v('ba_height')+'" '+common;
        } else if (type === 'mars_separator_text') {
            attsStr = 'text="'+v('st_text')+'" icon="'+v('st_icon')+'" color="'+v('st_color')+'" text_color="'+v('st_text_color')+'" thickness="'+v('st_thickness')+'" style="'+v('st_style')+'" '+common;
        } else if (type === 'mars_countdown') {
            attsStr = 'date="'+v('cd_date')+'" title="'+v('cd_title')+'" bg_color="'+v('cd_bg')+'" text_color="'+v('cd_text_color')+'" label_color="'+v('cd_label_color')+'" accent_color="'+v('cd_accent')+'" size="'+v('cd_size')+'" expired_text="'+v('cd_expired_text')+'" '+common;
        } else if (type === 'mars_stats_counter') {
            attsStr = 'number1="'+v('sc_num1')+'" label1="'+v('sc_label1')+'" suffix1="'+v('sc_suffix1')+'" prefix1="'+v('sc_prefix1')+'" number2="'+v('sc_num2')+'" label2="'+v('sc_label2')+'" number3="'+v('sc_num3')+'" label3="'+v('sc_label3')+'" number4="'+v('sc_num4')+'" label4="'+v('sc_label4')+'" color="'+v('sc_color')+'" duration="'+v('sc_duration')+'" columns="'+v('sc_columns')+'" '+common;
        } else if (type === 'mars_testimonial_carousel') {
            var tcItems = [];
            $('.mars-testimonial-item').each(function() {
                tcItems.push({name:$(this).find('.tc-name').val(),text:$(this).find('.tc-text').val(),role:$(this).find('.tc-role').val(),rating:$(this).find('.tc-rating').val(),image:$(this).find('.tc-image').val()});
            });
            contentStr = utf8_to_b64(JSON.stringify(tcItems));
            attsStr = 'autoplay="'+v('tc_autoplay')+'" style="'+v('tc_style')+'" bg_color="'+v('tc_bg')+'" accent_color="'+v('tc_accent')+'" '+common;
        } else if (type === 'mars_gallery_grid') {
            attsStr = 'images="'+v('gg_images')+'" columns="'+v('gg_columns')+'" gap="'+v('gg_gap')+'" lightbox="'+v('gg_lightbox')+'" hover_effect="'+v('gg_hover')+'" ratio="'+v('gg_ratio')+'" '+common;
        } else if (type === 'mars_faq') {
            var faqItems = [];
            $('.mars-faq-item').each(function() {
                faqItems.push({q:$(this).find('.fq-question').val(),a:$(this).find('.fq-answer').val()});
            });
            contentStr = utf8_to_b64(JSON.stringify(faqItems));
            attsStr = 'style="'+v('fq_style')+'" accent_color="'+v('fq_accent')+'" schema="'+v('fq_schema')+'" '+common;
        } else if (type === 'mars_animated_text') {
            attsStr = 'prefix="'+v('at_prefix')+'" words="'+v('at_words')+'" suffix="'+v('at_suffix')+'" color="'+v('at_color')+'" font_size="'+v('at_font_size')+'" speed="'+v('at_speed')+'" pause="'+v('at_pause')+'" align="'+v('at_align')+'" '+common;
        } else if (type === 'mars_logo_carousel') {
            attsStr = 'images="'+v('lc_images')+'" height="'+v('lc_height')+'" speed="'+v('lc_speed')+'" grayscale="'+v('lc_grayscale')+'" bg_color="'+v('lc_bg')+'" '+common;
        } else if (type === 'mars_star_rating') {
            attsStr = 'rating="'+v('sr_rating')+'" max="'+v('sr_max')+'" color="'+v('sr_color')+'" size="'+v('sr_size')+'" label="'+v('sr_label')+'" interactive="'+v('sr_interactive')+'" align="'+v('sr_align')+'" '+common;
        } else if (type === 'mars_image_hotspot') {
            attsStr = 'image="'+v('ih_image')+'" '+common;
            var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
            contentStr = utf8_to_b64(html);
        } else if (type === 'mars_toc') {
            attsStr = 'title="'+v('toc_title')+'" style="'+v('toc_style')+'" collapsible="'+v('toc_collapsible')+'" bg_color="'+v('toc_bg')+'" accent_color="'+v('toc_accent')+'" '+common;
        }


        if (type === 'mars_row') {
            editingNode.attr('data-atts', attsStr);
        } else if (type === 'mars_column') {
            editingNode.attr('data-atts', attsStr);
            var colW = v('col_width') || (editingNode.attr('data-atts')||'').match(/width="([^"]+)/) || ['','1/1'];
            editingNode.find('.mars-col-header span').first().text(typeof colW === 'string' ? colW : colW[1]);
        } else if (editingType === 'new_element') {
            editingNode.append(buildElementHTML(type, attsStr, contentStr));
            initSortables();
        } else {
            var newEl = $(buildElementHTML(type, attsStr, contentStr));
            editingNode.replaceWith(newEl);
            initSortables();
        }

        $('.mars-modal-overlay').hide();
        autoSyncBuilder();
    });

    /* ==== ADD TESTIMONIAL/FAQ ITEMS ==== */
    $(document).on('click', '#mars-add-testimonial', function() {
        $('#mars-testimonial-list').append('<div class="mars-testimonial-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
            '<div class="mars-form-row"><div class="mars-form-group" style="flex:1;"><label>Име</label><input type="text" class="tc-name" value=""></div><div class="mars-form-group" style="flex:1;"><label>Позиция</label><input type="text" class="tc-role" value=""></div></div>' +
            '<div class="mars-form-group"><label>Текст</label><textarea class="tc-text" rows="2" style="width:100%;"></textarea></div>' +
            '<div class="mars-form-row"><div class="mars-form-group" style="flex:1;"><label>Рейтинг (1-5)</label><input type="number" class="tc-rating" min="1" max="5" value="5"></div><div class="mars-form-group" style="flex:1;"><label>Снимка URL</label><input type="text" class="tc-image" value=""></div></div>' +
            '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-testimonial-item\x27).remove();" style="color:#dc2626;">✕ Премахни</button></div>');
    });

    $(document).on('click', '#mars-add-faq', function() {
        $('#mars-faq-list').append('<div class="mars-faq-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
            '<div class="mars-form-group"><label>Въпрос</label><input type="text" class="fq-question" value="" style="width:100%;"></div>' +
            '<div class="mars-form-group"><label>Отговор</label><textarea class="fq-answer" rows="2" style="width:100%;"></textarea></div>' +
            '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-faq-item\x27).remove();" style="color:#dc2626;">✕ Премахни</button></div>');
    });

    /* ============================
       CLONE & DELETE
       ============================ */
    $(document).on('click', '.mars-clone-btn', function(e) {
        e.preventDefault();
        var target = $(this).closest('.mars-admin-row, .mars-admin-element');
        var clone = target.clone(true);
        target.after(clone);
        initSortables(); autoSyncBuilder();
    });

    $(document).on('click', '.mars-delete-btn', function(e) {
        e.preventDefault();
        if (!confirm('Изтриване? Тази операция не може да бъде отменена.')) return;
        $(this).closest('.mars-admin-row, .mars-admin-element').remove();
        autoSyncBuilder();
    });

    /* ============================
       INIT
       ============================ */
    if (builderActive) { parseContentToBuilder(); toggleModes(); }
    else { toggleModes(); }
});
