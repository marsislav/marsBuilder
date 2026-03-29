/* MarsBuilder Pro - Admin JS v13.0 */

function utf8_to_b64(str) { return window.btoa(unescape(encodeURIComponent(str))); }
function b64_to_utf8(str) { try { return decodeURIComponent(escape(window.atob(str))); } catch(e) { return str; } }

jQuery(document).ready(function($) {
    var canvas = $('#mars-canvas');
    // Stub - overridden by new features block
    // Deferred - real implementation is defined after DOM ready in features block
    window.renderRowSeparators = function() {
        // Will be overridden by the features block; no-op until then
    };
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
            title = 'Text Block'; icon = 'dashicons-editor-paragraph';
            var stripped = decoded.replace(/(<([^>]+)>)/gi, ' ').trim().substring(0, 120);
            preview = stripped ? '<div style="font-size:12px;color:#374151;line-height:1.5;max-height:60px;overflow:hidden;">' + stripped + (stripped.length >= 120 ? '…' : '') + '</div>' : '<i style="color:#aaa;">Empty text block</i>';
        } else if (tag === 'mars_button') {
            title = 'Button'; icon = 'dashicons-button';
            var mText = atts.match(/text=["']([^"']*)/); var mColor = atts.match(/color=["']([^"']*)/);
            preview = '<span style="display:inline-block;padding:7px 16px;background:' + (mColor?mColor[1]:'#0073aa') + ';color:#fff;border-radius:4px;font-weight:bold;">' + (mText?mText[1]:'Button') + '</span>';
        } else if (tag === 'mars_image') {
            title = 'Image'; icon = 'dashicons-format-image';
            var mUrl = atts.match(/url=["']([^"']*)/);
            preview = (mUrl && mUrl[1]) ? '<img src="'+mUrl[1]+'" style="max-height:70px;max-width:100%;border-radius:3px;">' : '<i style="color:#aaa;">No image</i>';
        } else if (tag === 'mars_spacer') {
            title = 'Spacer'; icon = 'dashicons-sort';
            var mH = atts.match(/height=["']([^"']*)/);
            preview = '<div style="background:#f5f5f5;border:1px dashed #ccc;text-align:center;padding:4px;color:#999;font-size:11px;">↕ ' + (mH?mH[1]:'30px') + '</div>';
        } else if (tag === 'mars_divider') {
            title = 'Divider'; icon = 'dashicons-minus';
            preview = '<hr style="border-top:2px dashed #ddd;margin:6px 0;">';
        } else if (tag === 'mars_infobox') {
            title = 'Info Box'; icon = 'dashicons-lightbulb';
            var mTitle = atts.match(/title=["']([^"']*)/); var mIcon = atts.match(/icon=["']([^"']*)/);
            preview = '<div style="text-align:center;"><span class="dashicons '+(mIcon?mIcon[1]:'dashicons-lightbulb')+'" style="color:#0073aa;font-size:22px;"></span><br><b>'+(mTitle?mTitle[1]:'Heading')+'</b></div>';
        } else if (tag === 'mars_gmap') {
            title = 'Google Map'; icon = 'dashicons-location-alt';
            var gmapHasContent = decoded && decoded.length > 10;
            preview = '<div style="background:#e8f5e9;padding:10px;border-radius:6px;text-align:center;color:#388e3c;font-size:11px;border:1px solid #c8e6c9;">🗺️ Google Map' + (gmapHasContent ? ' <span style="color:#1b5e20;font-weight:700;">✓ Configured</span>' : ' — paste iframe in settings') + '</div>';
        } else if (tag === 'mars_slider') {
            title = 'Image Slider'; icon = 'dashicons-images-alt2';
            var mImgs = atts.match(/images=["']([^"']*)/); var firstImg = mImgs ? mImgs[1].split(',')[0].trim() : '';
            var imgCount = mImgs ? mImgs[1].split(',').filter(Boolean).length : 0;
            preview = firstImg ? '<div style="position:relative;border-radius:5px;overflow:hidden;"><img src="' + firstImg + '" style="width:100%;height:70px;object-fit:cover;display:block;"><span style="position:absolute;bottom:4px;right:6px;background:rgba(0,0,0,.6);color:#fff;font-size:10px;padding:2px 6px;border-radius:3px;">' + imgCount + ' slides</span></div>' : '<div style="background:#f3f4f6;padding:10px;text-align:center;color:#888;font-size:11px;">🖼️ Image Slider — no images yet</div>';
        } else if (tag === 'mars_tabs') {
            title = 'Tabs'; icon = 'dashicons-category';
            var tabItems = []; try { tabItems = JSON.parse(b64_to_utf8(decoded)); } catch(e){}
            var tabNames = tabItems.length ? tabItems : [{title:'Tab 1'},{title:'Tab 2'}];
            preview = '<div style="display:flex;gap:4px;flex-wrap:wrap;">' + tabNames.slice(0,4).map(function(t,i){ return '<span style="background:'+(i===0?'#0073aa':'#f0f0f0')+';color:'+(i===0?'#fff':'#374151')+';padding:3px 8px;border-radius:4px;font-size:11px;">'+((t&&t.title)||'Tab')+'</span>'; }).join('') + '</div>';
        } else if (tag === 'mars_accordion') {
            title = 'Accordion'; icon = 'dashicons-menu-alt3';
            var accItems = []; try { accItems = JSON.parse(b64_to_utf8(decoded)); } catch(e){}
            preview = '<div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">' + (accItems.slice(0,3).map(function(it,i){ return '<div style="padding:6px 10px;font-size:11px;font-weight:'+(i===0?'700':'400')+';border-bottom:1px solid #f0f0f0;color:#374151;display:flex;justify-content:space-between;"><span>'+(it.title||'Item')+'</span><span style="color:#0073aa;">'+(i===0?'▲':'▼')+'</span></div>'; }).join('')) + '</div>';
        } else if (tag === 'mars_counter') {
            title = 'Counter'; icon = 'dashicons-chart-bar';
            var mNum = atts.match(/number=["']([^"']*)/); var mTitle = atts.match(/title=["']([^"']*)/); var mColor = atts.match(/color=["']([^"']*)/);
            preview = '<div style="text-align:center;"><span style="font-size:32px;font-weight:800;color:'+(mColor?mColor[1]:'#0073aa')+'">'+(mNum?mNum[1]:'100')+'</span><br><span style="font-size:12px;color:#888;">'+(mTitle?mTitle[1]:'Heading')+'</span></div>';
        } else if (tag === 'mars_testimonial') {
            title = 'Testimonial'; icon = 'dashicons-format-quote';
            var mName = atts.match(/name=["']([^"']*)/); var mRole = atts.match(/role=["']([^"']*)/); var mAcc = atts.match(/accent_color=["']([^"']*)/);
            var quoteText = decoded.replace(/<[^>]+>/g,'').trim().substring(0,80);
            preview = '<div style="background:#f8f9fa;border-left:3px solid '+(mAcc?mAcc[1]:'#0073aa')+';padding:8px 10px;border-radius:4px;"><div style="font-style:italic;color:#555;font-size:11px;margin-bottom:4px;">&ldquo;'+quoteText+'&rdquo;</div><div style="font-size:11px;font-weight:700;color:#374151;">'+(mName?mName[1]:'Client')+(mRole?'<span style="color:#888;font-weight:400;"> · '+mRole[1]+'</span>':'')+'</div></div>';
        } else if (tag === 'mars_cta') {
            title = 'Call to Action'; icon = 'dashicons-megaphone';
            var mTitle = atts.match(/title=["']([^"']*)/); var mBg = atts.match(/bg_color=["']([^"']*)/); var mBtn = atts.match(/btn_text=["']([^"']*)/); var mBtnC = atts.match(/btn_color=["']([^"']*)/); var mTxtC = atts.match(/text_color=["']([^"']*)/);
            preview = '<div style="background:'+(mBg?mBg[1]:'#0073aa')+';color:'+(mTxtC?mTxtC[1]:'#fff')+';padding:10px 12px;border-radius:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;"><span style="font-weight:700;font-size:12px;">'+(mTitle?mTitle[1]:'Call to Action')+'</span><span style="background:'+(mBtnC?mBtnC[1]:'rgba(255,255,255,.2)')+';padding:4px 10px;border-radius:4px;font-size:11px;white-space:nowrap;">'+(mBtn?mBtn[1]:'Learn More')+'</span></div>';
        } else if (tag === 'mars_video') {
            title = 'Video'; icon = 'dashicons-video-alt3';
            preview = '<div style="background:#1a1a2e;color:#fff;padding:12px;border-radius:5px;text-align:center;font-size:12px;">▶ Video Element</div>';
        } else if (tag === 'mars_progress_bar') {
            title = 'Progress Bar'; icon = 'dashicons-chart-line';
            var mVal = atts.match(/value=["']([^"']*)/); var mColor = atts.match(/color=["']([^"']*)/); var mPbTitle = atts.match(/title=["']([^"']*)/);
            var pbVal = mVal ? parseInt(mVal[1]) : 50;
            preview = (mPbTitle&&mPbTitle[1]?'<div style="font-size:11px;font-weight:600;margin-bottom:4px;color:#374151;">'+mPbTitle[1]+'</div>':'')+
                '<div style="background:#e5e7eb;border-radius:10px;height:16px;overflow:hidden;position:relative;"><div style="width:'+pbVal+'%;background:'+(mColor?mColor[1]:'#0073aa')+';height:100%;border-radius:10px;display:flex;align-items:center;justify-content:flex-end;padding-right:6px;"><span style="font-size:9px;color:#fff;font-weight:700;">'+pbVal+'%</span></div></div>';
        } else if (tag === 'mars_pricing_table') {
            title = 'Pricing Table'; icon = 'dashicons-money-alt';
            var mT = atts.match(/title=["']([^"']*)/); var mP = atts.match(/price=["']([^"']*)/); var mCur = atts.match(/currency=["']([^"']*)/); var mPer = atts.match(/period=["']([^"']*)/); var mHBg = atts.match(/header_bg=["']([^"']*)/); var mFeat = atts.match(/featured=["']([^"']*)/) ;
            preview = '<div style="border-radius:6px;overflow:hidden;border:1px solid #e5e7eb;'+(mFeat&&mFeat[1]==='true'?'box-shadow:0 4px 12px rgba(0,115,170,.25);':'')+'"><div style="background:'+(mHBg?mHBg[1]:'#0073aa')+';color:#fff;padding:8px;text-align:center;"><div style="font-size:11px;font-weight:700;">'+(mT?mT[1]:'Plan')+'</div><div style="font-size:18px;font-weight:800;">'+(mCur?mCur[1]:'$')+(mP?mP[1]:'29')+'<span style="font-size:10px;font-weight:400;">'+(mPer?mPer[1]:'/mo')+'</span></div></div></div>';
        } else if (tag === 'mars_team_member') {
            title = 'Team Member'; icon = 'dashicons-groups';
            var mN = atts.match(/name=["']([^"']*)/); var mR = atts.match(/role=["']([^"']*)/); var mImg = atts.match(/image=["']([^"']*)/);
            var nameStr = mN ? mN[1] : 'Name'; var initial = nameStr.charAt(0).toUpperCase();
            var avatarHtml = (mImg && mImg[1]) ? '<img src="'+mImg[1]+'" style="width:40px;height:40px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 6px;">' : '<div style="width:40px;height:40px;border-radius:50%;background:#0073aa;color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;margin:0 auto 6px;">'+initial+'</div>';
            preview = '<div style="text-align:center;padding:4px;">'+avatarHtml+'<b style="font-size:12px;">'+nameStr+'</b><br><span style="color:#999;font-size:10px;">'+(mR?mR[1]:'Position')+'</span></div>';
        } else if (tag === 'mars_alert') {
            title = 'Alert Box'; icon = 'dashicons-bell';
            var mTy = atts.match(/type=["']([^"']*)/);
            var abg = {info:'#eff6ff',success:'#f0fdf4',warning:'#fffbeb',error:'#fef2f2'};
            preview = '<div style="background:'+(abg[mTy?mTy[1]:'info']||'#eff6ff')+';padding:6px 10px;border-radius:4px;font-size:11px;border-left:3px solid #3b82f6;">Alert message</div>';
        } else if (tag === 'mars_heading') {
            title = 'Heading'; icon = 'dashicons-heading';
            var mTxt = atts.match(/text=["']([^"']*)/); var mSub = atts.match(/subtitle=["']([^"']*)/); var mAlg = atts.match(/align=["']([^"']*)/); var mClr = atts.match(/color=["']([^"']*)/);
            preview = '<div style="text-align:'+(mAlg?mAlg[1]:'center')+';padding:4px 0;"><div style="font-size:16px;font-weight:700;color:'+(mClr?mClr[1]:'#1f2937')+';line-height:1.3;">'+(mTxt?mTxt[1]:'Heading')+'</div>'+(mSub&&mSub[1]?'<div style="font-size:11px;color:#6b7280;margin-top:3px;">'+mSub[1]+'</div>':'')+'</div>';
        } else if (tag === 'mars_icon_list') {
            title = 'Icon List'; icon = 'dashicons-editor-ul';
            preview = '<div style="font-size:11px;">✓ Item 1<br>✓ Item 2<br>✓ Item 3</div>';
        } else if (tag === 'mars_social_icons') {
            title = 'Social Icons'; icon = 'dashicons-share';
            preview = '<div style="display:flex;gap:4px;justify-content:center;font-size:14px;">📘 𝕏 📷 💼</div>';
        } else if (tag === 'mars_flipbox') {
            title = 'Flip Box'; icon = 'dashicons-image-flip-horizontal';
            preview = '<div style="display:flex;gap:4px;"><div style="flex:1;background:#0073aa;color:#fff;padding:5px;border-radius:4px;text-align:center;font-size:10px;">Front</div><div style="flex:1;background:#1d2327;color:#fff;padding:5px;border-radius:4px;text-align:center;font-size:10px;">Back</div></div>';
        } else if (tag === 'mars_before_after') {
            title = 'Before / After'; icon = 'dashicons-image-crop';
            preview = '<div style="display:flex;"><div style="flex:1;background:#e5e7eb;padding:6px;text-align:center;font-size:10px;border-right:2px solid #0073aa;">Before</div><div style="flex:1;background:#f3f4f6;padding:6px;text-align:center;font-size:10px;">After</div></div>';
        } else if (tag === 'mars_separator_text') {
            title = 'Divider + Text'; icon = 'dashicons-minus';
            var mSt = atts.match(/text=["']([^"']*)/);
            preview = '<div style="display:flex;align-items:center;gap:6px;"><hr style="flex:1;border:none;border-top:1px solid #ddd;"><span style="font-size:10px;color:#999;">'+(mSt?mSt[1]:'✦')+'</span><hr style="flex:1;border:none;border-top:1px solid #ddd;"></div>';

        } else if (tag === 'mars_countdown') {
            title = 'Countdown'; icon = 'dashicons-clock';
            var mD = atts.match(/date=["']([^"']*)/); var mCdBg = atts.match(/bg_color=["']([^"']*)/);
            var cdBg = mCdBg ? mCdBg[1] : '#1f2937';
            // Calculate live days if date set
            var cdBoxes = ['Days','Hours','Min','Sec'], cdVals = ['00','00','00','00'];
            if (mD && mD[1]) {
                var diff = new Date(mD[1]).getTime() - Date.now();
                if (diff > 0) {
                    cdVals[0] = String(Math.floor(diff/86400000)).padStart(2,'0');
                    cdVals[1] = String(Math.floor((diff%86400000)/3600000)).padStart(2,'0');
                    cdVals[2] = String(Math.floor((diff%3600000)/60000)).padStart(2,'0');
                    cdVals[3] = String(Math.floor((diff%60000)/1000)).padStart(2,'0');
                }
            }
            preview = '<div style="display:flex;gap:5px;justify-content:center;">'+ cdBoxes.map(function(l,i){ return '<div style="background:'+cdBg+';color:#fff;padding:5px 8px;border-radius:6px;text-align:center;font-size:9px;line-height:1.3;min-width:32px;"><b style="font-size:14px;display:block;">'+cdVals[i]+'</b>'+l+'</div>'; }).join('') +'</div>';
        } else if (tag === 'mars_stats_counter') {
            title = 'Stats Counter'; icon = 'dashicons-chart-area';
            preview = '<div style="display:flex;gap:8px;justify-content:center;"><div style="text-align:center;"><b style="font-size:18px;color:#0073aa;">1500+</b><br><span style="font-size:10px;color:#888;">Clients</span></div><div style="text-align:center;"><b style="font-size:18px;color:#0073aa;">99%</b><br><span style="font-size:10px;color:#888;">Satisfied</span></div></div>';
        } else if (tag === 'mars_testimonial_carousel') {
            title = 'Testimonial Carousel'; icon = 'dashicons-slides';
            preview = '<div style="background:#f8f9fa;padding:8px;border-radius:6px;text-align:center;font-size:11px;"><span style="font-size:20px;">💬</span><br><i>"Amazing service..."</i><br><b style="font-size:10px;">— Client</b><br><span style="color:#f59e0b;">★★★★★</span></div>';
        } else if (tag === 'mars_gallery_grid') {
            title = 'Gallery Grid'; icon = 'dashicons-format-gallery';
            var mImgsG = atts.match(/images=["']([^"']*)/); var mColsG = atts.match(/columns=["']([^"']*)/);
            var imgListG = mImgsG ? mImgsG[1].split(',').filter(Boolean).slice(0,6) : [];
            var colsG = mColsG ? parseInt(mColsG[1]) : 3;
            if (imgListG.length) {
                preview = '<div style="display:grid;grid-template-columns:repeat('+colsG+',1fr);gap:3px;">' + imgListG.map(function(u){ return '<img src="'+u.trim()+'" style="width:100%;height:30px;object-fit:cover;display:block;border-radius:2px;">'; }).join('') + '</div>';
            } else {
                preview = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px;"><div style="background:#e5e7eb;height:30px;border-radius:2px;"></div><div style="background:#d1d5db;height:30px;border-radius:2px;"></div><div style="background:#e5e7eb;height:30px;border-radius:2px;"></div></div>';
            }
        } else if (tag === 'mars_faq') {
            title = 'FAQ (SEO)'; icon = 'dashicons-editor-help';
            var faqItemsPrev = []; try { faqItemsPrev = JSON.parse(b64_to_utf8(decoded)); } catch(e){}
            if (faqItemsPrev.length) {
                preview = '<div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">' + faqItemsPrev.slice(0,2).map(function(f,i){ return '<div style="border-bottom:1px solid #f0f0f0;"><div style="padding:6px 8px;font-size:11px;font-weight:600;color:#1f2937;display:flex;justify-content:space-between;"><span>'+((f.q||'Question').substring(0,40))+'</span><span style="color:#0073aa;">'+(i===0?'−':'+')+'</span></div>'+(i===0?'<div style="padding:4px 8px 6px;font-size:10px;color:#6b7280;">'+((f.a||'Answer').substring(0,60))+'</div>':'')+'</div>'; }).join('') + '</div>';
            } else {
                preview = '<div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;"><div style="background:#f0f9ff;padding:6px 8px;font-size:11px;font-weight:600;">❓ Question 1</div><div style="padding:6px 8px;font-size:10px;color:#666;">Answer...</div></div>';
            }
        } else if (tag === 'mars_blog_posts') {
            title = 'Blog Posts Grid'; icon = 'dashicons-admin-post';
            preview = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;"><div style="background:#f0f9ff;padding:8px;border-radius:4px;font-size:10px;"><div style="height:40px;background:#e0f2fe;border-radius:3px;margin-bottom:4px;"></div>Post Title</div><div style="background:#f0f9ff;padding:8px;border-radius:4px;font-size:10px;"><div style="height:40px;background:#e0f2fe;border-radius:3px;margin-bottom:4px;"></div>Post Title</div><div style="background:#f0f9ff;padding:8px;border-radius:4px;font-size:10px;"><div style="height:40px;background:#e0f2fe;border-radius:3px;margin-bottom:4px;"></div>Post Title</div></div>';
        } else if (tag === 'mars_number_ticker') {
            title = 'Number Ticker'; icon = 'dashicons-update';
            var mVal = atts.match(/value=["\'"]([^"\']*)/); var mColor = atts.match(/color=["\'"]([^"\']*)/);
            preview = '<div style="text-align:center;"><div style="font-size:36px;font-weight:800;color:'+(mColor?mColor[1]:'#0073aa')+';font-variant-numeric:tabular-nums;">'+(mVal?mVal[1]:'1,234')+'</div><div style="font-size:11px;color:#888;margin-top:4px;">↑ Live ticker</div></div>';
        } else if (tag === 'mars_timeline') {
            title = 'Timeline'; icon = 'dashicons-editor-ol';
            preview = '<div style="display:flex;flex-direction:column;gap:6px;"><div style="display:flex;gap:8px;align-items:flex-start;"><div style="width:12px;height:12px;border-radius:50%;background:#0073aa;flex-shrink:0;margin-top:2px;"></div><div style="font-size:11px;"><b>Step 1</b><br><span style="color:#888;">Description text</span></div></div><div style="display:flex;gap:8px;align-items:flex-start;"><div style="width:12px;height:12px;border-radius:50%;background:#0073aa;flex-shrink:0;margin-top:2px;"></div><div style="font-size:11px;"><b>Step 2</b><br><span style="color:#888;">Description text</span></div></div></div>';
        } else if (tag === 'mars_content_toggle') {
            title = 'Content Toggle'; icon = 'dashicons-randomize';
            var mA = atts.match(/label_a=["\'"]([^"\']*)/); var mB = atts.match(/label_b=["\'"]([^"\']*)/);
            preview = '<div style="display:flex;gap:4px;margin-bottom:6px;"><span style="background:#0073aa;color:#fff;padding:3px 10px;border-radius:20px;font-size:11px;">'+(mA?mA[1]:'Monthly')+'</span><span style="background:#f0f0f0;padding:3px 10px;border-radius:20px;font-size:11px;">'+(mB?mB[1]:'Yearly')+'</span></div><div style="font-size:10px;color:#888;">Toggle content panel</div>';
        } else if (tag === 'mars_pdf_embed') {
            title = 'PDF Embed'; icon = 'dashicons-media-document';
            var mPdfUrl = atts.match(/url=["']([^"']*)/);
            var pdfName = mPdfUrl && mPdfUrl[1] ? mPdfUrl[1].split('/').pop() : '';
            preview = '<div style="background:#fef3c7;border:1px solid #f59e0b;padding:8px;border-radius:6px;text-align:center;font-size:11px;color:#92400e;">📄 ' + (pdfName ? '<b>'+pdfName+'</b>' : 'PDF Document — set URL in settings') + '</div>';
        } else if (tag === 'mars_popup') {
            title = 'Popup'; icon = 'dashicons-external';
            var mTrig = atts.match(/trigger=["\'"]([^"\']*)/); var mTxt = atts.match(/trigger_text=["\'"]([^"\']*)/);
            var trigLabel = mTrig ? mTrig[1] : 'button';
            preview = '<div style="text-align:center;"><span style="display:inline-block;padding:6px 14px;background:#0073aa;color:#fff;border-radius:4px;font-size:11px;font-weight:bold;">'+(mTxt?mTxt[1]:'Open Popup')+'</span><br><span style="font-size:10px;color:#888;margin-top:4px;display:block;">Trigger: '+trigLabel+'</span></div>';

        } else if (tag === 'mars_table') {
            title = 'Table'; icon = 'dashicons-editor-table';
            var tblData = null; try { tblData = JSON.parse(b64_to_utf8(decoded)); } catch(e) {}
            if (tblData && tblData.headers && tblData.rows) {
                var hCols = tblData.headers.slice(0,4);
                var hRow  = '<tr>' + hCols.map(function(h){ return '<th style="background:#0073aa;color:#fff;padding:4px 6px;font-size:10px;text-align:left;white-space:nowrap;">' + (h.label||'Col') + '</th>'; }).join('') + '</tr>';
                var bRows = tblData.rows.slice(0,3).map(function(r,ri){ return '<tr style="background:' + (ri%2===1?'#f9fafb':'#fff') + ';">' + hCols.map(function(h,ci){ return '<td style="padding:3px 6px;font-size:10px;border-bottom:1px solid #f0f0f0;">' + ((r[ci]||'').toString().substring(0,12)) + '</td>'; }).join('') + '</tr>'; }).join('');
                preview = '<div style="overflow:hidden;border-radius:4px;border:1px solid #e5e7eb;"><table style="width:100%;border-collapse:collapse;font-size:10px;">' + hRow + bRows + '</table>' + (tblData.rows.length > 3 ? '<div style="font-size:9px;color:#888;padding:2px 6px;">+ ' + (tblData.rows.length-3) + ' more rows…</div>' : '') + '</div>';
            } else {
                preview = '<div style="border:1px solid #e5e7eb;border-radius:4px;overflow:hidden;"><div style="background:#0073aa;color:#fff;display:flex;gap:1px;padding:4px 6px;font-size:10px;font-weight:700;"><span style="flex:1">Column A</span><span style="flex:1">Column B</span><span style="flex:1">Column C</span></div><div style="display:flex;gap:1px;padding:3px 6px;font-size:10px;"><span style="flex:1;color:#374151;">Row data</span><span style="flex:1;color:#374151;">Row data</span><span style="flex:1;color:#374151;">Row data</span></div></div>';
            }

        }

        var animBadge = (atts.indexOf('css_animation="none"') === -1 && atts.indexOf('css_animation') !== -1) ? '<span class="mars-anim-badge">✨ Animated</span>' : '';

        return '<div class="mars-admin-element" data-shortcode="'+tag+'" data-atts="'+atts.replace(/"/g,'&quot;').replace(/'/g,'&#39;')+'" data-content="'+base64Content+'">' +
            '<div class="mars-element-header">' +
            '<div><span class="dashicons '+icon+'"></span> '+title+' '+animBadge+'</div>' +
            '<div class="mars-actions">' +
            '<button type="button" class="mars-edit-btn" title="Edit"><span class="dashicons dashicons-edit"></span></button>' +
            '<button type="button" class="mars-clone-btn" title="Duplicate"><span class="dashicons dashicons-admin-page"></span></button>' +
            '<button type="button" class="mars-delete-btn" title="Delete"><span class="dashicons dashicons-trash"></span></button>' +
            '</div></div>' +
            '<div class="mars-element-preview">'+preview+'</div>' +
            '</div>';
    }

    /* ============================
       PARSE SHORTCODES → BUILDER
       ============================ */
    window.parseContentToBuilder = parseContentToBuilder;
    function parseContentToBuilder() {
        canvas.empty();
        var raw = window.mars_initial_content || (typeof marsConfig !== 'undefined' ? marsConfig.content : '') || '';
        var rowRegex = /\[mars_row([^\]]*)\]([\s\S]*?)\[\/mars_row\]/g;
        var rowMatch;
        while ((rowMatch = rowRegex.exec(raw)) !== null) {
            var rowAtts = rowMatch[1].trim();
            var rowInner = rowMatch[2];
            var rowHtml = $('<div class="mars-admin-row" data-shortcode="mars_row" data-atts="'+rowAtts.replace(/"/g,'&quot;').replace(/'/g,'&#39;')+'">'+
                '<div class="mars-row-header"><span><span class="dashicons dashicons-move"></span> Row</span><div class="mars-actions">'+
                '<button type="button" class="mars-edit-row" title="Settings"><span class="dashicons dashicons-admin-generic"></span></button>'+
                '<button type="button" class="mars-clone-btn" title="Duplicate"><span class="dashicons dashicons-admin-page"></span></button>'+
                '<button type="button" class="mars-delete-btn" title="Delete"><span class="dashicons dashicons-trash"></span></button>'+
                '</div></div><div class="mars-admin-columns-container"></div></div>');

            var colRegex = /\[mars_column([^\]]*)\]([\s\S]*?)\[\/mars_column\]/g;
            var colMatch;
            while ((colMatch = colRegex.exec(rowInner)) !== null) {
                var colAtts = colMatch[1].trim(); var colInner = colMatch[2];
                var wM = colAtts.match(/width=["']([^"']+)/);
                var colW = wM ? wM[1] : '1/1';
                var colHtml = $('<div class="mars-admin-column" data-shortcode="mars_column" data-atts="'+colAtts.replace(/"/g,'&quot;').replace(/'/g,'&#39;')+'">'+
                    '<div class="mars-col-header"><span>'+colW+'</span><div>'+
                    '<button type="button" class="mars-edit-col" title="Settings" style="background:none;border:none;cursor:pointer;"><span class="dashicons dashicons-admin-generic"></span></button>'+
                    '<button type="button" class="button button-small add-element">+ Element</button>'+
                    '</div></div><div class="mars-elements-dropzone"></div></div>');

                var elRegex = /\[(mars_text|mars_button|mars_image|mars_spacer|mars_divider|mars_infobox|mars_gmap|mars_accordion|mars_tabs|mars_slider|mars_counter|mars_testimonial|mars_cta|mars_video|mars_progress_bar|mars_pricing_table|mars_team_member|mars_alert|mars_heading|mars_icon_list|mars_social_icons|mars_flipbox|mars_before_after|mars_separator_text|mars_countdown|mars_stats_counter|mars_testimonial_carousel|mars_gallery_grid|mars_faq|mars_animated_text|mars_logo_carousel|mars_star_rating|mars_image_hotspot|mars_toc|mars_blog_posts|mars_number_ticker|mars_timeline|mars_content_toggle|mars_pdf_embed|mars_popup|mars_table)([^\]]*?)\](?:([\s\S]*?)\[\/\1\])?/g;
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
        renderRowSeparators();
    }

    /* ============================
       SYNC BUILDER → CONTENT
       ============================ */
    window.autoSyncBuilder = autoSyncBuilder;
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
        if (typeof window.renderRowSeparators === 'function') window.renderRowSeparators();
    }

    /* ============================
       TOGGLE MODES
       ============================ */
    // Initialize content from marsConfig (wp_localize_script) or legacy inline var
    if (typeof marsConfig !== 'undefined' && marsConfig.content && !window.mars_initial_content) {
        window.mars_initial_content = marsConfig.content;
    }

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
    window.initSortables = initSortables;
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

    // Helper: build a new row and append/insert it
    window.addNewRow = function(insertAfter) {
        var choice = prompt('Choose layout:\n1: Full width (1/1)\n2: Two columns (1/2+1/2)\n3: Three columns (1/3 x3)\n4: Left sidebar (1/4+3/4)\n5: Right sidebar (3/4+1/4)\n6: Three (1/4+1/2+1/4)\n7: Four columns (1/4 x4)\n8: Wide left (2/3+1/3)\n9: Wide right (1/3+2/3)\n10: Five columns (1/5 x5)', '2');
        if (!choice) return;
        var layouts = {'1':['1/1'],'2':['1/2','1/2'],'3':['1/3','1/3','1/3'],'4':['1/4','3/4'],'5':['3/4','1/4'],'6':['1/4','1/2','1/4'],'7':['1/4','1/4','1/4','1/4'],'8':['2/3','1/3'],'9':['1/3','2/3'],'10':['1/5','1/5','1/5','1/5','1/5']};
        var cols = (layouts[choice] || ['1/2','1/2']);
        var colsHtml = '';
        cols.forEach(function(w) { colsHtml += getColHtml(w); });
        var rowHtml = $('<div class="mars-admin-row" data-shortcode="mars_row" data-atts=\'padding="40px 0" margin="" bg_color="" bg_image="" bg_overlay="" bg_overlay_opacity="0.5" layout="contained" content_placement="top" min_height="" border_top="" border_bottom="" css_animation="none" el_class=""\'>' +
            '<div class="mars-row-header"><span><span class="dashicons dashicons-move"></span> Row</span><div class="mars-actions">' +
            '<button type="button" class="mars-edit-row" title="Settings"><span class="dashicons dashicons-admin-generic"></span></button>' +
            '<button type="button" class="mars-clone-btn" title="Duplicate"><span class="dashicons dashicons-admin-page"></span></button>' +
            '<button type="button" class="mars-delete-btn" title="Delete"><span class="dashicons dashicons-trash"></span></button>' +
            '</div></div><div class="mars-admin-columns-container">'+colsHtml+'</div></div>');
        if (insertAfter) {
            rowHtml.insertAfter(insertAfter);
        } else {
            canvas.append(rowHtml);
        }
        initSortables();
        autoSyncBuilder();
    }

    $('#mars-add-row').on('click', function() {
        addNewRow(null);
    });

    // Add row between existing rows (delegated - works for dynamically added rows)
    $(document).on('click', '.mars-add-row-between', function(e) {
        e.stopPropagation();
        addNewRow($(this).closest('.mars-row-separator').prev('.mars-admin-row'));
    });

    // Render separators between rows — defined on window so first block can call it
    window.renderRowSeparators = function() {
        canvas.find('.mars-row-separator').remove();
        canvas.find('.mars-admin-row').each(function() {
            $(this).after('<div class="mars-row-separator"><button type="button" class="mars-add-row-between button"><span class="dashicons dashicons-plus-alt2"></span> Add Row Here</button></div>');
        });
        // Also add one at the very top if there are rows
        if (canvas.find('.mars-admin-row').length > 0) {
            canvas.prepend('<div class="mars-row-separator mars-row-sep-top"><button type="button" class="mars-add-row-between button"><span class="dashicons dashicons-plus-alt2"></span> Add Row Here</button></div>');
        }
    }

    // We hook into autoSyncBuilder via mutation - re-render separators after any canvas change
    var _origAutoSync = window.autoSyncBuilder;
    // Instead, call renderRowSeparators after initSortables
    var _origInit = window.initSortables;

    // Old add-row handler removed (replaced by addNewRow above)

    function getColHtml(width) {
        return '<div class="mars-admin-column" data-shortcode="mars_column" data-atts=\'width="'+width+'" tablet_width="1/1" mobile_width="1/1" bg_color="" bg_image="" padding="" margin="" border="" border_radius="" box_shadow="none" text_align="left" vertical_align="top" css_animation="none" el_class=""\'>' +
            '<div class="mars-col-header"><span>'+width+'</span><div>' +
            '<button type="button" class="mars-edit-col" style="background:none;border:none;cursor:pointer;" title="Settings"><span class="dashicons dashicons-admin-generic"></span></button>' +
            '<button type="button" class="button button-small add-element">+ Element</button>' +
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
            '<h4>🎨 Design & Animations</h4>' +
            '<div class="mars-form-row">' +
            '<div class="mars-form-group"><label>CSS Animation</label><select id="common_animation">' +
            opt('none','None', data.css_animation) +
            opt('fadeIn','Fade In', data.css_animation) +
            opt('fadeInUp','Fade In Up', data.css_animation) +
            opt('fadeInDown','Fade In Down', data.css_animation) +
            opt('fadeInLeft','Fade In Left', data.css_animation) +
            opt('zoomIn','Zoom In', data.css_animation) +
            opt('bounceIn','Bounce In', data.css_animation) +
            '</select></div>' +
            '<div class="mars-form-group"><label>Custom CSS class</label><input type="text" id="common_class" value="'+esc(data.el_class||'')+'"><small>For custom styles</small></div>' +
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
        var icons = [['dashicons-star-filled','⭐ Star'],['dashicons-heart','❤️ Heart'],['dashicons-admin-users','👤 Users'],['dashicons-info','ℹ️ Info'],['dashicons-location','📍 Location'],['dashicons-phone','📞 Phone'],['dashicons-email-alt','✉️ Email'],['dashicons-cart','🛒 Cart'],['dashicons-shield','🛡️ Shield'],['dashicons-awards','🏆 Award'],['dashicons-thumbs-up','👍 Like'],['dashicons-clock','⏰ Clock'],['dashicons-chart-line','📈 Chart'],['dashicons-groups','👥 Team'],['dashicons-lightbulb','💡 Idea'],['dashicons-hammer','🔨 Tool']];
        var iconOpts = icons.map(function(i){ return opt(i[0], i[1], data.icon); }).join('');

        $('#mars-settings-title').text('Settings: ' + type.replace('mars_','').replace(/_/g,' ').toUpperCase());

        if (type === 'mars_row') {
            body.html(
                '<div class="mars-form-row">' +
                selectField('row_layout','Container type',[['contained','Contained (max 1200px)'],['full','Full width']],data.layout) +
                selectField('row_placement','Vertical alignment',[['top','Top'],['middle','Middle'],['bottom','Bottom']],data.content_placement) +
                '</div>' +
                '<div class="mars-form-row">' +
                field('row_padding','Padding',data.padding||'40px 0','text','e.g. 60px 0') +
                field('row_margin','Margin',data.margin||'','text','e.g. 0 0 30px 0') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('row_bg_color','Background color',data.bg_color||'#ffffff','color') +
                field('row_min_height','Min height',data.min_height||'','text','e.g. 500px') +
                '</div>' +
                '<div class="mars-form-group"><label>Background image</label><div class="mars-upload-wrapper"><input type="text" id="row_bg_image" value="'+esc(data.bg_image||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                '<div class="mars-form-row">' +
                field('row_overlay','Overlay color',data.bg_overlay||'#000000','color') +
                field('row_overlay_opacity','Overlay opacity (0–1)',data.bg_overlay_opacity||'0.5','text','0 = transparent, 1 = full') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('row_border_top','Border top',data.border_top||'','text','e.g. 3px solid #0073aa') +
                field('row_border_bottom','Border bottom',data.border_bottom||'','text','e.g. 1px solid #eee') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_column') {
            body.html(
                '<div class="mars-form-row">' +
                selectField('col_tablet','Tablet width',[['1/1','100% (1/1)'],['1/2','50% (1/2)']],data.tablet_width) +
                selectField('col_mob_width','Mobile width',[['1/1','100% (1/1)'],['1/2','50% (1/2)']],data.mobile_width) +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('col_align','Text alignment',[['left','Left'],['center','Center'],['right','Right']],data.text_align) +
                selectField('col_valign','Vertical alignment',[['top','Top'],['middle','Middle'],['bottom','Bottom']],data.vertical_align) +
                '</div>' +
                '<div class="mars-form-row">' +
                field('col_bg_color','Background color',data.bg_color||'#ffffff','color') +
                selectField('col_shadow','Box shadow',[['none','None'],['small','Light'],['medium','Medium'],['large','Heavy']],data.box_shadow) +
                '</div>' +
                '<div class="mars-form-group"><label>Column background image</label><div class="mars-upload-wrapper"><input type="text" id="col_bg_image" value="'+esc(data.bg_image||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                '<div class="mars-form-row">' +
                field('col_padding','Padding',data.padding||'','text','e.g. 30px 25px') +
                field('col_margin','Margin',data.margin||'','text','e.g. 0 0 20px 0') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('col_radius','Border Radius',data.border_radius||'','text','e.g. 8px') +
                field('col_border','Border',data.border||'','text','e.g. 1px solid #e5e7eb') +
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
                field('btn_text','Button text',data.text||'Click here') +
                field('btn_url','Link (URL)',data.url||'https://','url') +
                '<div class="mars-form-row">' +
                selectField('btn_target','Open in',[['_self','Same window'],['_blank','New window']],data.target) +
                selectField('btn_size','Size',[['small','Small'],['medium','Medium'],['large','Large'],['xlarge','Extra Large']],data.size) +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('btn_style','Style',[['filled','Filled'],['outline','Outline'],['ghost','Ghost']],data.style) +
                selectField('btn_align','Alignment',[['left','Left'],['center','Center'],['right','Right']],data.align) +
                '</div>' +
                '<div class="mars-form-row">' +
                field('btn_color','Background color',data.color||'#0073aa','color') +
                field('btn_text_color','Text color',data.text_color||'#ffffff','color') +
                '</div>' +
                '<div class="mars-form-group"><label>Icon (optional)</label><select id="btn_icon"><option value="">No icon</option>' + iconOpts + '</select></div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_image') {
            body.html(
                '<div class="mars-form-group"><label>Image</label><div class="mars-upload-wrapper"><input type="text" id="img_url" value="'+esc(data.url||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                field('img_link','Link on click (optional)',data.link||'','url') +
                '<div class="mars-form-row">' +
                selectField('img_align','Alignment',[['left','Left'],['center','Center'],['right','Right']],data.align) +
                selectField('img_style','Style',[['default','Default'],['rounded','Rounded'],['circle','Circle'],['shadow','Shadow'],['outline','White border']],data.img_style) +
                '</div>' +
                field('img_alt','Alt text',data.alt||'','text','For SEO and accessibility') +
                field('img_width','Width (optional)',data.width||'','text','e.g. 300px or 80%') +
                commonHTML(data)
            );
        } else if (type === 'mars_spacer') {
            body.html(field('spc_height','Height',data.height||'30px','text','e.g. 50px') + commonHTML(data));
        } else if (type === 'mars_divider') {
            body.html(
                '<div class="mars-form-row">' +
                field('div_color','Color',data.color||'#dddddd','color') +
                field('div_thickness','Thickness',data.thickness||'1px','text') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('div_style','Style',[['solid','Solid'],['dashed','Dashed'],['dotted','Dotted'],['double','Double']],data.style) +
                field('div_width','Width',data.width||'100%','text','e.g. 60%') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_infobox') {
            body.html(
                '<div class="mars-form-group"><label>Icon</label><select id="info_icon">' + iconOpts + '</select></div>' +
                field('info_title','Heading',data.title||'Heading') +
                '<div class="mars-form-row">' +
                field('info_icon_color','Icon color',data.icon_color||'#0073aa','color') +
                field('info_icon_bg','Icon background (optional)',data.icon_bg||'','color') +
                '</div>' +
                selectField('info_style','Style',[['default','Default'],['boxed','Boxed'],['colored','Colored']],data.style) +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '<p>Describe the service or feature.</p>';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_counter') {
            body.html(
                field('cnt_number','Target number',data.number||'100') +
                field('cnt_title','Label below number',data.title||'Successful projects') +
                '<div class="mars-form-row">' +
                field('cnt_prefix','Prefix (before number)',data.prefix||'','text','e.g. $') +
                field('cnt_suffix','Suffix (after number)',data.suffix||'','text','e.g. +') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cnt_color','Number color',data.color||'#0073aa','color') +
                field('cnt_duration','Animation speed (ms)',data.duration||'2000','text','e.g. 2000') +
                '</div>' +
                '<div class="mars-form-group"><label>Icon (optional)</label><select id="cnt_icon"><option value="">No icon</option>' + iconOpts + '</select></div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_testimonial') {
            body.html(
                '<div class="mars-form-row">' +
                field('tes_name','Client name',data.name||'John Doe') +
                field('tes_role','Role / Company',data.role||'') +
                '</div>' +
                '<div class="mars-form-group"><label>Photo (avatar)</label><div class="mars-upload-wrapper"><input type="text" id="tes_avatar" value="'+esc(data.avatar||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                '<div class="mars-form-row">' +
                selectField('tes_rating','Rating (stars)',[['5','★★★★★ (5)'],['4','★★★★☆ (4)'],['3','★★★☆☆ (3)'],['2','★★☆☆☆ (2)'],['1','★☆☆☆☆ (1)']],data.rating||'5') +
                selectField('tes_style','Style',[['card','Card'],['minimal','Minimal']],data.style||'card') +
                '</div>' +
                field('tes_accent','Accent color',data.accent_color||'#0073aa','color') +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '<p>Great product! Very satisfied with results.</p>';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_cta') {
            body.html(
                field('cta_title','Heading',data.title||'Ready to get started?') +
                '<div class="mars-form-row">' +
                field('cta_btn_text','Button text',data.btn_text||'Contact Us') +
                field('cta_btn_url','Button link',data.btn_url||'#','url') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cta_bg','Background color',data.bg_color||'#0073aa','color') +
                field('cta_text_color','Text color',data.text_color||'#ffffff','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cta_btn_color','Button color',data.btn_color||'#ffffff','color') +
                field('cta_btn_text_color','Button text color',data.btn_text_color||'#0073aa','color') +
                '</div>' +
                selectField('cta_style','Style',[['inline','Button inline'],['stacked','Button below text']],data.style||'inline') +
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
                field('vid_url','Video URL',data.url||'','url','YouTube, Vimeo or direct .mp4 URL') +
                '<div class="mars-form-row">' +
                selectField('vid_type','Video type',[['youtube','YouTube'],['vimeo','Vimeo'],['self','Self-hosted file (.mp4)']],data.type||'youtube') +
                selectField('vid_ratio','Aspect ratio',[['16:9','16:9 (standard)'],['4:3','4:3'],['1:1','1:1 (square)'],['21:9','21:9 (wide)']],data.ratio||'16:9') +
                '</div>' +
                selectField('vid_autoplay','Autoplay',[['false','No'],['true','Yes (muted)']],data.autoplay||'false') +
                commonHTML(data)
            );
        } else if (type === 'mars_gmap') {
            var gmapContent = data._content ? b64_to_utf8(data._content) : (data.iframe_url || '');
            body.html(
                '<div class="mars-form-group"><label>Google Map iFrame code</label><textarea id="gmap_url" rows="5" style="width:100%;font-family:monospace;font-size:12px;">'+esc(gmapContent)+'</textarea><small>Paste the full &lt;iframe&gt; embed code from Google Maps</small></div>' +
                field('gmap_height','Height',data.height||'300px','text') +
                commonHTML(data)
            );
        } else if (type === 'mars_slider') {
            body.html(
                '<div class="mars-form-group"><label>Images</label><div class="mars-upload-wrapper"><input type="text" id="sl_images" value="'+esc(data.images||'')+'"><button type="button" class="button mars-media-btn mars-gallery-upload">📷 Multi-select</button></div><small>Select one or more images</small></div>' +
                '<div class="mars-form-row">' +
                field('sl_height','Height',data.height||'400px','text') +
                selectField('sl_autoplay','Autoplay',[['false','No'],['true','Yes (every 4s)']],data.autoplay||'false') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_accordion' || type === 'mars_tabs') {
            var items = [];
            if (data._content) { try { items = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
            if (!items.length) items = [{title:'Item 1', content:'Text...'}];
            var html = selectField('repeater_style', type === 'mars_tabs' ? 'Tab navigation style' : 'Accordion style', [['default','Default'],['minimal','Minimal']], data.style || 'default');
            html += '<div id="mars-repeater-list">';
            items.forEach(function(item) { html += getRepeaterRowHtml(item.title, item.content); });
            html += '</div><button type="button" class="button add-repeater-item" style="margin-bottom:15px;">+ Add Item</button>' + commonHTML(data);
            body.html(html);
            initSortables();
        } else if (type === 'mars_progress_bar') {
            body.html(
                field('pb_title','Heading',data.title||'') +
                '<div class="mars-form-row">' +
                field('pb_value','Value (%)',data.value||'50','number') +
                field('pb_height','Height (px)',data.height||'20','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pb_color','Color',data.color||'#0073aa','color') +
                field('pb_bg_color','Background',data.bg_color||'#e5e7eb','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('pb_striped','Striped',[['false','No'],['true','Yes']],data.striped||'false') +
                selectField('pb_show_value','Show value',[['true','Yes'],['false','No']],data.show_value||'true') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_pricing_table') {
            body.html(
                '<div class="mars-form-row">' +
                field('pt_title','Plan title',data.title||'Basic') +
                field('pt_price','Price',data.price||'29') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pt_currency','Currency',data.currency||'$') +
                field('pt_period','Period',data.period||'/mo.') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pt_btn_text','Button text',data.btn_text||'Select Plan') +
                field('pt_btn_url','Button URL',data.btn_url||'#','url') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('pt_header_bg','Header background',data.header_bg||'#0073aa','color') +
                field('pt_btn_color','Button color',data.btn_color||'#0073aa','color') +
                '</div>' +
                selectField('pt_featured','Featured',[['false','No'],['true','Yes']],data.featured||'false') +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : 'Feature 1\nFeature 2\nFeature 3\n✗ Disabled feature';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_team_member') {
            body.html(
                '<div class="mars-form-row">' +
                field('tm_name','Name',data.name||'John Doe') +
                field('tm_role','Position',data.role||'Position') +
                '</div>' +
                '<div class="mars-form-group"><label>Photo</label><div class="mars-upload-wrapper"><input type="text" id="tm_image" value="'+esc(data.image||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                '<div class="mars-settings-section"><h4>Social Networks</h4>' +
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
                selectField('al_type','Type',[['info','Info'],['success','Success'],['warning','Warning'],['error','Error']],data.type||'info') +
                field('al_title','Heading',data.title||'') +
                '</div>' +
                selectField('al_dismissible','Dismissible',[['false','No'],['true','Yes']],data.dismissible||'false') +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : 'Alert message text';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_heading') {
            body.html(
                field('hd_text','Text',data.text||'Heading') +
                field('hd_subtitle','Subtitle',data.subtitle||'') +
                '<div class="mars-form-row">' +
                selectField('hd_tag','HTML Tag',[['h1','H1'],['h2','H2'],['h3','H3'],['h4','H4']],data.tag||'h2') +
                selectField('hd_align','Alignment',[['center','Center'],['left','Left'],['right','Right']],data.align||'center') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('hd_color','Color',data.color||'','color') +
                field('hd_font_size','Size',data.font_size||'','text','e.g. 36px') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('hd_transform','Transform',[['','None'],['uppercase','UPPERCASE'],['capitalize','Capitalize']],data.text_transform||'') +
                selectField('hd_line','Decorative line',[['none','None'],['single','Single'],['double','Double']],data.line||'none') +
                '</div>' +
                field('hd_line_color','Line color',data.line_color||'#0073aa','color') +
                commonHTML(data)
            );
        } else if (type === 'mars_icon_list') {
            body.html(
                '<div class="mars-form-row">' +
                field('il_icon_color','Icon color',data.icon_color||'#0073aa','color') +
                field('il_icon_size','Size (px)',data.icon_size||'18','number') +
                '</div>' +
                '<p style="color:#666;font-size:12px;">Content: JSON array, e.g. [{"icon":"dashicons-yes","text":"Item 1"},{"icon":"dashicons-yes","text":"Item 2"}]</p>' +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '[{"icon":"dashicons-yes","text":"Item 1"},{"icon":"dashicons-yes","text":"Item 2"},{"icon":"dashicons-yes","text":"Item 3"}]';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_social_icons') {
            body.html(
                '<div class="mars-form-row">' +
                selectField('si_style','Style',[['colored','Colored'],['grey','Grey']],data.style||'colored') +
                field('si_size','Size (px)',data.size||'36','number') +
                '</div>' +
                selectField('si_align','Alignment',[['center','Center'],['flex-start','Left'],['flex-end','Right']],data.align||'center') +
                '<div class="mars-settings-section"><h4>Links</h4>' +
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
                '<div class="mars-settings-section"><h4>Front Side</h4>' +
                field('fb_front_title','Heading',data.front_title||'Front side') +
                '<div class="mars-form-row">' +
                field('fb_front_icon','Icon (dashicons)',data.front_icon||'dashicons-star-filled') +
                field('fb_front_bg','Background',data.front_bg||'#0073aa','color') +
                '</div></div>' +
                '<div class="mars-settings-section"><h4>Back Side</h4>' +
                field('fb_back_title','Heading',data.back_title||'Back side') +
                field('fb_back_bg','Background',data.back_bg||'#1d2327','color') +
                '<div class="mars-form-row">' +
                field('fb_back_btn_text','Button text',data.back_btn_text||'Learn more') +
                field('fb_back_btn_url','Button URL',data.back_btn_url||'#','url') +
                '</div></div>' +
                '<div class="mars-form-row">' +
                field('fb_height','Height (px)',data.height||'280','number') +
                selectField('fb_direction','Direction',[['horizontal','Horizontal'],['vertical','Vertical']],data.direction||'horizontal') +
                '</div>' +
                commonHTML(data)
            );
            $('#mars-tinymce-container').show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : 'Back side description';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $('#mars_hidden_editor').val(txt);
            }, 100);
        } else if (type === 'mars_before_after') {
            body.html(
                '<div class="mars-form-group"><label>Before (image)</label><div class="mars-upload-wrapper"><input type="text" id="ba_before_image" value="'+esc(data.before_image||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                '<div class="mars-form-group"><label>After (image)</label><div class="mars-upload-wrapper"><input type="text" id="ba_after_image" value="'+esc(data.after_image||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                '<div class="mars-form-row">' +
                field('ba_before_label','Label Before',data.before_label||'Before') +
                field('ba_after_label','Label After',data.after_label||'After') +
                '</div>' +
                field('ba_height','Height (px)',data.height||'400','number') +
                commonHTML(data)
            );
        } else if (type === 'mars_separator_text') {
            body.html(
                field('st_text','Text',data.text||'') +
                field('st_icon','Icon (if no text)',data.icon||'','text','e.g. dashicons-star-filled') +
                '<div class="mars-form-row">' +
                field('st_color','Line color',data.color||'#e5e7eb','color') +
                field('st_text_color','Text color',data.text_color||'#6b7280','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('st_thickness','Thickness (px)',data.thickness||'1','number') +
                selectField('st_style','Style',[['solid','Solid'],['dashed','Dashed'],['dotted','Dotted']],data.style||'solid') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_countdown') {
            body.html(
                field('cd_date','Target date',data.date||'','text','Format: 2025-12-31 23:59:59') +
                field('cd_title','Title (above timer)',data.title||'') +
                '<div class="mars-form-row">' +
                field('cd_bg','Box background',data.bg_color||'#1f2937','color') +
                field('cd_text_color','Number color',data.text_color||'#ffffff','color') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('cd_label_color','Label color',data.label_color||'#9ca3af','color') +
                field('cd_accent','Accent color',data.accent_color||'#3b82f6','color') +
                '</div>' +
                selectField('cd_size','Size',[['small','Small'],['medium','Medium'],['large','Large']],data.size||'medium') +
                field('cd_expired_text','Expired text',data.expired_text||'Time is up!') +
                commonHTML(data)
            );
        } else if (type === 'mars_stats_counter') {
            body.html(
                '<div class="mars-settings-section"><h4>Statistics (up to 4)</h4>' +
                '<div class="mars-form-row">' +
                field('sc_num1','Number 1',data.number1||'1500') +
                field('sc_label1','Label 1',data.label1||'Clients') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_suffix1','Suffix 1',data.suffix1||'+') +
                field('sc_prefix1','Prefix 1',data.prefix1||'') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_num2','Number 2',data.number2||'') +
                field('sc_label2','Label 2',data.label2||'') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_num3','Number 3',data.number3||'') +
                field('sc_label3','Label 3',data.label3||'') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sc_num4','Number 4',data.number4||'') +
                field('sc_label4','Label 4',data.label4||'') +
                '</div></div>' +
                '<div class="mars-form-row">' +
                field('sc_color','Number color',data.color||'#0073aa','color') +
                field('sc_duration','Animation (ms)',data.duration||'2000','number') +
                '</div>' +
                selectField('sc_columns','Columns',[['2','2'],['3','3'],['4','4']],data.columns||'4') +
                commonHTML(data)
            );
        } else if (type === 'mars_testimonial_carousel') {
            body.html(
                '<div class="mars-settings-section"><h4>Testimonials</h4>' +
                '<div id="mars-testimonial-list">' +
                '</div>' +
                '<button type="button" class="button" id="mars-add-testimonial">+ Add Testimonial</button></div>' +
                '<div class="mars-form-row">' +
                field('tc_autoplay','Autoplay (ms, 0=off)',data.autoplay||'5000','number') +
                selectField('tc_style','Style',[['cards','Cards'],['minimal','Minimal'],['bubble','Bubble']],data.style||'cards') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('tc_bg','Background',data.bg_color||'#f8f9fa','color') +
                field('tc_accent','Accent',data.accent_color||'#f59e0b','color') +
                '</div>' +
                commonHTML(data)
            );
            var items = [];
            if (data._content) { try { items = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
            if (!items.length) items = [{name:"Client",text:"Amazing service!",role:"CEO",rating:"5"}];
            var list = $('#mars-testimonial-list');
            items.forEach(function(it) {
                list.append('<div class="mars-testimonial-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
                    '<div class="mars-form-row">' +
                    '<div class="mars-form-group" style="flex:1;"><label>Name</label><input type="text" class="tc-name" value="'+esc(it.name||'')+'"></div>' +
                    '<div class="mars-form-group" style="flex:1;"><label>Role</label><input type="text" class="tc-role" value="'+esc(it.role||'')+'"></div>' +
                    '</div>' +
                    '<div class="mars-form-group"><label>Text</label><textarea class="tc-text" rows="2" style="width:100%;">'+esc(it.text||'')+'</textarea></div>' +
                    '<div class="mars-form-row">' +
                    '<div class="mars-form-group" style="flex:1;"><label>Rating (1-5)</label><input type="number" class="tc-rating" min="1" max="5" value="'+(it.rating||5)+'"></div>' +
                    '<div class="mars-form-group" style="flex:1;"><label>Photo URL</label><input type="text" class="tc-image" value="'+esc(it.image||'')+'"></div>' +
                    '</div>' +
                    '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-testimonial-item\x27).remove();" style="color:#dc2626;">✕ Remove</button>' +
                    '</div>');
            });
        } else if (type === 'mars_gallery_grid') {
            body.html(
                '<div class="mars-form-group"><label>Images</label><div class="mars-upload-wrapper"><input type="text" id="gg_images" value="'+esc(data.images||'')+'"><button type="button" class="button mars-media-btn mars-gallery-upload">📷 Multi-select</button></div><small>Select one or more images</small></div>' +
                '<div class="mars-form-row">' +
                selectField('gg_columns','Columns',[['2','2'],['3','3'],['4','4'],['5','5']],data.columns||'3') +
                field('gg_gap','Gap (px)',data.gap||'10','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('gg_lightbox','Lightbox',[['true','Yes'],['false','No']],data.lightbox||'true') +
                selectField('gg_hover','Hover effect',[['zoom','Zoom'],['fade','Fade'],['none','None']],data.hover_effect||'zoom') +
                '</div>' +
                selectField('gg_ratio','Aspect ratio',[['square','Square'],['landscape','Landscape'],['portrait','Portrait'],['auto','Auto']],data.ratio||'square') +
                commonHTML(data)
            );
        } else if (type === 'mars_faq') {
            body.html(
                '<div class="mars-settings-section"><h4>Questions & Answers</h4>' +
                '<div id="mars-faq-list"></div>' +
                '<button type="button" class="button" id="mars-add-faq">+ Add Question</button></div>' +
                '<div class="mars-form-row">' +
                selectField('fq_style','Style',[['default','Default'],['bordered','Bordered'],['separated','Separated']],data.style||'default') +
                field('fq_accent','Accent color',data.accent_color||'#0073aa','color') +
                '</div>' +
                selectField('fq_schema','SEO Schema (JSON-LD)',[['true','Yes'],['false','No']],data.schema||'true') +
                commonHTML(data)
            );
            var faqItems = [];
            if (data._content) { try { faqItems = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
            if (!faqItems.length) faqItems = [{q:"Question 1?",a:"Answer 1"}];
            var faqList = $('#mars-faq-list');
            faqItems.forEach(function(it) {
                faqList.append('<div class="mars-faq-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
                    '<div class="mars-form-group"><label>Question</label><input type="text" class="fq-question" value="'+esc(it.q||'')+'" style="width:100%;"></div>' +
                    '<div class="mars-form-group"><label>Answer</label><textarea class="fq-answer" rows="2" style="width:100%;">'+esc(it.a||'')+'</textarea></div>' +
                    '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-faq-item\x27).remove();" style="color:#dc2626;">✕ Remove</button>' +
                    '</div>');
            });
        } else if (type === 'mars_animated_text') {
            body.html(
                field('at_prefix','Prefix (before animated text)',data.prefix||'We are') +
                field('at_words','Words (comma-separated)',data.words||'Innovative,Creative,Powerful') +
                field('at_suffix','Suffix (after animated text)',data.suffix||'') +
                '<div class="mars-form-row">' +
                field('at_color','Animated text color',data.color||'#0073aa','color') +
                field('at_font_size','Font size',data.font_size||'42px') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('at_speed','Speed (ms)',data.speed||'100','number') +
                field('at_pause','Pause (ms)',data.pause||'2000','number') +
                '</div>' +
                selectField('at_align','Alignment',[['center','Center'],['left','Left'],['right','Right']],data.align||'center') +
                commonHTML(data)
            );
        } else if (type === 'mars_logo_carousel') {
            body.html(
                '<div class="mars-form-group"><label>Logo images</label><div class="mars-upload-wrapper"><input type="text" id="lc_images" value="'+esc(data.images||'')+'"><button type="button" class="button mars-media-btn mars-gallery-upload">📷 Multi-select</button></div><small>Select client/partner logos</small></div>' +
                '<div class="mars-form-row">' +
                field('lc_height','Height',data.height||'80px') +
                field('lc_speed','Speed',data.speed||'30','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                selectField('lc_grayscale','Grayscale',[['true','Yes'],['false','No']],data.grayscale||'true') +
                field('lc_bg','Background',data.bg_color||'','color') +
                '</div>' +
                commonHTML(data)
            );
        } else if (type === 'mars_star_rating') {
            body.html(
                '<div class="mars-form-row">' +
                field('sr_rating','Rating (1–5)',data.rating||'5','number') +
                field('sr_max','Maximum',data.max||'5','number') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('sr_color','Color',data.color||'#fbbf24','color') +
                field('sr_size','Size (px)',data.size||'24','number') +
                '</div>' +
                field('sr_label','Label (optional)',data.label||'') +
                selectField('sr_interactive','Interactive',[['false','No'],['true','Yes']],data.interactive||'false') +
                selectField('sr_align','Alignment',[['center','Center'],['flex-start','Left'],['flex-end','Right']],data.align||'center') +
                commonHTML(data)
            );
        } else if (type === 'mars_image_hotspot') {
            body.html(
                '<div class="mars-form-group"><label>Background image</label><div class="mars-upload-wrapper"><input type="text" id="ih_image" value="'+esc(data.image||'')+'"><button type="button" class="button mars-media-btn">📷 Select</button></div></div>' +
                '<p style="color:#666;font-size:12px;">Hotspot points: JSON array, e.g. [{"x":30,"y":50,"title":"Title","text":"Description","color":"#0073aa"}]</p>' +
                commonHTML(data)
            );
            $("#mars-tinymce-container").show();
            setTimeout(function() {
                var txt = data._content ? b64_to_utf8(data._content) : '[{"x":30,"y":40,"title":"Point 1","text":"Description here","color":"#0073aa"},{"x":70,"y":60,"title":"Point 2","text":"Other description","color":"#ef4444"}]';
                if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
                else $("#mars_hidden_editor").val(txt);
            }, 100);
        } else if (type === 'mars_toc') {
            body.html(
                field('toc_title','Heading',data.title||'Table of Contents') +
                '<div class="mars-form-row">' +
                selectField('toc_style','Style',[['boxed','Boxed'],['minimal','Minimal'],['sidebar','Sidebar']],data.style||'boxed') +
                selectField('toc_collapsible','Collapsible',[['true','Yes'],['false','No']],data.collapsible||'true') +
                '</div>' +
                '<div class="mars-form-row">' +
                field('toc_bg','Background',data.bg_color||'#f8f9fa','color') +
                field('toc_accent','Accent',data.accent_color||'#0073aa','color') +
                '</div>' +
                commonHTML(data)
            );
        }

        // Delegate to extra settings handlers (new elements)
        if (window.marsExtraSettings && window.marsExtraSettings[type]) {
            body.empty(); $('#mars-tinymce-container').hide();
            window.marsExtraSettings[type](body, data, commonHTML, field, selectField, opt);
        }

        $('#mars-modal-settings').css('display','flex');
    }

    function getRepeaterRowHtml(title, content) {
        return '<div class="mars-repeater-item">' +
            '<button type="button" class="mars-repeater-remove">&times; Remove</button>' +
            '<div class="mars-form-group"><label>Title</label><input type="text" class="rep-title" value="'+esc(title||'')+'"></div>' +
            '<div class="mars-form-group"><label>Content</label><textarea class="rep-content" rows="3" style="width:100%;">'+esc(content||'')+'</textarea></div>' +
            '</div>';
    }

    $(document).on('click', '.add-repeater-item', function() { $('#mars-repeater-list').append(getRepeaterRowHtml('New Item','')); initSortables(); });
    $(document).on('click', '.mars-repeater-remove', function() { $(this).closest('.mars-repeater-item').remove(); });

    /* ============================
       MEDIA UPLOADER
       ============================ */
    var wpMediaUploader;
    $(document).on('click', '.mars-media-btn', function(e) {
        e.preventDefault();
        var inputField = $(this).siblings('input');
        var isMultiple = $(this).hasClass('mars-gallery-upload');
        wpMediaUploader = wp.media({ title: 'Select Image', multiple: isMultiple });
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
            attsStr = 'height="'+v('gmap_height')+'" '+common;
            contentStr = utf8_to_b64(v('gmap_url'));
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


        // ── Delegate to extra save handlers FIRST (new v14 elements) ──
        if (window.marsExtraSave && window.marsExtraSave[type]) {
            var extraResult = window.marsExtraSave[type]();
            attsStr    = (extraResult.atts   || '') + ' ' + common;
            contentStr = extraResult.content || '';
        }

        // ── Apply to DOM ──────────────────────────────────────────────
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

        // ── Save & Close (Fix 4) ───────────────────────────────────
        $('.mars-modal-overlay').hide();
        autoSyncBuilder();
        renderRowSeparators();
    });

    /* ==== ADD TESTIMONIAL/FAQ ITEMS ==== */
    $(document).on('click', '#mars-add-testimonial', function() {
        $('#mars-testimonial-list').append('<div class="mars-testimonial-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
            '<div class="mars-form-row"><div class="mars-form-group" style="flex:1;"><label>Name</label><input type="text" class="tc-name" value=""></div><div class="mars-form-group" style="flex:1;"><label>Role</label><input type="text" class="tc-role" value=""></div></div>' +
            '<div class="mars-form-group"><label>Text</label><textarea class="tc-text" rows="2" style="width:100%;"></textarea></div>' +
            '<div class="mars-form-row"><div class="mars-form-group" style="flex:1;"><label>Rating (1-5)</label><input type="number" class="tc-rating" min="1" max="5" value="5"></div><div class="mars-form-group" style="flex:1;"><label>Photo URL</label><input type="text" class="tc-image" value=""></div></div>' +
            '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-testimonial-item\x27).remove();" style="color:#dc2626;">✕ Remove</button></div>');
    });

    $(document).on('click', '#mars-add-faq', function() {
        $('#mars-faq-list').append('<div class="mars-faq-item" style="background:#f9fafb;padding:12px;border-radius:8px;margin-bottom:10px;border:1px solid #e5e7eb;">' +
            '<div class="mars-form-group"><label>Question</label><input type="text" class="fq-question" value="" style="width:100%;"></div>' +
            '<div class="mars-form-group"><label>Answer</label><textarea class="fq-answer" rows="2" style="width:100%;"></textarea></div>' +
            '<button type="button" class="button" onclick="jQuery(this).closest(\x27.mars-faq-item\x27).remove();" style="color:#dc2626;">✕ Remove</button></div>');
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
        if (!confirm('Delete this element? This cannot be undone.')) return;
        $(this).closest('.mars-admin-row, .mars-admin-element').remove();
        autoSyncBuilder();
        renderRowSeparators();
    });

    /* ============================
       INIT
       ============================ */
    if (builderActive) { parseContentToBuilder(); toggleModes(); }
    else { toggleModes(); }
});

/* ====================================================
   NEW FEATURES - MarsBuilder Pro v14
   ==================================================== */
jQuery(document).ready(function($) {

    /* ── Undo / Redo ───────────────────────────────── */
    var undoStack = [], redoStack = [];
    function pushUndo() {
        undoStack.push($('#mars-canvas').html());
        if (undoStack.length > 50) undoStack.shift();
        redoStack = [];
        $('#mars-undo-btn').prop('disabled', false);
        $('#mars-redo-btn').prop('disabled', true);
    }
    function marsUndo() {
        if (!undoStack.length) return;
        redoStack.push($('#mars-canvas').html());
        $('#mars-canvas').html(undoStack.pop());
        initSortablesNew();
        autoSyncBuilderNew();
        $('#mars-redo-btn').prop('disabled', false);
        if (!undoStack.length) $('#mars-undo-btn').prop('disabled', true);
    }
    function marsRedo() {
        if (!redoStack.length) return;
        undoStack.push($('#mars-canvas').html());
        $('#mars-canvas').html(redoStack.pop());
        initSortablesNew();
        autoSyncBuilderNew();
        $('#mars-undo-btn').prop('disabled', false);
        if (!redoStack.length) $('#mars-redo-btn').prop('disabled', true);
    }
    $('#mars-undo-btn').on('click', marsUndo);
    $('#mars-redo-btn').on('click', marsRedo);
    $(document).on('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); marsUndo(); }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); marsRedo(); }
    });

    // Hook pushUndo before saves — patch autoSyncBuilder from main block
    var _origSync = window.marsAutoSync || function(){};
    $(document).on('mars:before-sync', function() { pushUndo(); });

    /* ── Device Preview ────────────────────────────── */
    $('#mars-device-preview').on('change', function() {
        var dev = $(this).val();
        var canvas = $('#mars-canvas');
        var wrapper = $('#mars-device-frame');

        // Remove existing frame
        if (wrapper.length) {
            canvas.unwrap();
        }

        canvas.removeClass('mars-preview-tablet mars-preview-mobile mars-preview-desktop');

        if (dev === 'desktop') {
            canvas.css({ maxWidth: '', margin: '', border: '', borderRadius: '', transition: '' });
        } else {
            var w = dev === 'tablet' ? '768px' : '375px';
            var label = dev === 'tablet' ? '📱 Tablet — 768px' : '📲 Mobile — 375px';

            // Wrap canvas in device frame
            canvas.wrap('<div id="mars-device-frame" style="background:#1e293b;padding:20px;border-radius:12px;transition:all .3s;"></div>');
            canvas.css({
                maxWidth: w,
                margin: '0 auto',
                border: '1px solid #334155',
                borderRadius: '8px',
                background: '#fff',
                transition: 'max-width .3s ease',
                overflow: 'hidden',
            });
            // Add device label
            $('#mars-device-frame').prepend('<div style="text-align:center;color:#94a3b8;font-size:12px;font-weight:600;margin-bottom:12px;letter-spacing:.5px;">' + label + '</div>');
            canvas.addClass('mars-preview-' + dev);
        }
    });

    /* ── Find & Replace ────────────────────────────── */
    $('#mars-find-replace-btn').on('click', function() { $('#mars-modal-find-replace').css('display','flex'); });
    $('#mars-fr-cancel').on('click', function() { $('#mars-modal-find-replace').hide(); });

    function doFindReplace(apply) {
        var find    = $('#mars-find-input').val();
        var replace = $('#mars-replace-input').val();
        var caseSensitive = $('#mars-fr-case').is(':checked');
        if (!find) return;
        var content = $('#mars-canvas').html();
        var flags   = caseSensitive ? 'g' : 'gi';
        var escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var re      = new RegExp(escaped, flags);
        var count   = (content.match(re) || []).length;
        if (apply) {
            pushUndo();
            $('#mars-canvas').html(content.replace(re, replace));
            initSortablesNew();
            autoSyncBuilderNew();
            $('#mars-fr-result').text(count + ' replacement(s) made.');
        } else {
            $('#mars-fr-result').text(count + ' match(es) found.');
        }
    }
    $('#mars-fr-preview').on('click', function() { doFindReplace(false); });
    $('#mars-fr-apply').on('click', function() { doFindReplace(true); });

    /* ── Templates ─────────────────────────────────── */
    $('#mars-templates-btn').on('click', function() {
        $('#mars-modal-templates').css('display','flex');
        loadTemplates();
    });
    $('#mars-save-template-btn').on('click', function() {
        var name = $('#mars-template-name').val().trim();
        if (!name) { alert('Enter a template name.'); return; }
        var content = marsGetBuilderContent();
        $.post(marsConfig.ajax_url, { action:'mars_save_template', nonce:marsConfig.nonce, name:name, content:content }, function(res) {
            if (res.success) { loadTemplates(); $('#mars-template-name').val(''); }
        });
    });
    function loadTemplates() {
        $.post(marsConfig.ajax_url, { action:'mars_get_templates', nonce:marsConfig.nonce }, function(res) {
            var list = $('#mars-templates-list').empty();
            if (!res.success || !res.data.length) {
                list.html('<p style="color:#888;grid-column:1/-1;">No saved templates yet.</p>');
                return;
            }
            res.data.forEach(function(t) {
                list.append('<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;">' +
                    '<div style="font-weight:600;margin-bottom:4px;">' + $('<div>').text(t.name).html() + '</div>' +
                    '<div style="font-size:11px;color:#888;margin-bottom:10px;">' + t.date + '</div>' +
                    '<div style="display:flex;gap:6px;">' +
                    '<button class="button button-primary button-small" onclick="marsLoadTemplate(\'' + t.content.replace(/\\/g,'\\\\').replace(/'/g,"\\'") + '\')">Load</button>' +
                    '<button class="button button-small" onclick="marsDeleteTemplate(\'' + t.id + '\')">Delete</button>' +
                    '</div></div>');
            });
        });
    }
    window.marsLoadTemplate = function(content) {
        if (!confirm('Load this template? Current content will be replaced.')) return;
        pushUndo();
        window.mars_initial_content = content;
        if (typeof parseContentToBuilder === 'function') parseContentToBuilder();
        $('#mars-modal-templates').hide();
    };
    window.marsDeleteTemplate = function(id) {
        if (!confirm('Delete this template?')) return;
        $.post(marsConfig.ajax_url, { action:'mars_delete_template', nonce:marsConfig.nonce, id:id }, function() { loadTemplates(); });
    };

    /* ── Revisions ─────────────────────────────────── */
    $('#mars-revisions-btn').on('click', function() {
        $('#mars-modal-revisions').css('display','flex');
        $.post(marsConfig.ajax_url, { action:'mars_get_revisions', nonce:marsConfig.nonce, post_id:marsConfig.post_id }, function(res) {
            var list = $('#mars-revisions-list').empty();
            if (!res.success || !res.data.length) {
                list.html('<p style="color:#888;">No revisions yet. Revisions are saved automatically when you save the page.</p>');
                return;
            }
            res.data.forEach(function(r, i) {
                list.append('<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #f0f0f0;">' +
                    '<div><div style="font-weight:600;">' + r.date + '</div><div style="font-size:12px;color:#888;">by ' + r.user + '</div></div>' +
                    '<button class="button button-small" onclick="marsRestoreRevision(' + i + ')">Restore</button></div>');
            });
        });
    });
    window.marsRestoreRevision = function(index) {
        if (!confirm('Restore this revision? Current content will be replaced.')) return;
        $.post(marsConfig.ajax_url, { action:'mars_restore_revision', nonce:marsConfig.nonce, post_id:marsConfig.post_id, index:index }, function(res) {
            if (res.success) {
                pushUndo();
                window.mars_initial_content = res.data;
                if (typeof parseContentToBuilder === 'function') parseContentToBuilder();
                $('#mars-modal-revisions').hide();
            }
        });
    };

    // Auto-save revision on WP save
    $('#publish, #save-post').on('click', function() {
        var content = marsGetBuilderContent();
        $.post(marsConfig.ajax_url, { action:'mars_save_revision', nonce:marsConfig.nonce, post_id:marsConfig.post_id, content:content });
    });

    /* ── Saved Sections (Rows) ─────────────────────── */
    var savedRows = JSON.parse(localStorage.getItem('mars_saved_rows') || '[]');
    $('#mars-saved-rows-btn').on('click', function() {
        $('#mars-modal-saved-rows').css('display','flex');
        renderSavedRows();
    });
    function renderSavedRows() {
        var list = $('#mars-saved-rows-list').empty();
        if (!savedRows.length) {
            list.html('<p style="color:#888;grid-column:1/-1;">No saved sections yet. Right-click a row to save it.</p>');
            return;
        }
        savedRows.forEach(function(r, i) {
            list.append('<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;">' +
                '<div style="font-weight:600;margin-bottom:8px;">' + $('<div>').text(r.name).html() + '</div>' +
                '<div style="display:flex;gap:6px;">' +
                '<button class="button button-primary button-small" onclick="marsInsertSavedRow(' + i + ')">Insert</button>' +
                '<button class="button button-small" style="color:#dc2626;" onclick="marsDeleteSavedRow(' + i + ')">Delete</button>' +
                '</div></div>');
        });
    }
    window.marsInsertSavedRow = function(i) {
        if (!savedRows[i]) return;
        pushUndo();
        $('#mars-canvas').append(savedRows[i].html);
        initSortablesNew();
        autoSyncBuilderNew();
        $('#mars-modal-saved-rows').hide();
    };
    window.marsDeleteSavedRow = function(i) {
        savedRows.splice(i, 1);
        localStorage.setItem('mars_saved_rows', JSON.stringify(savedRows));
        renderSavedRows();
    };

    // Right-click context menu on rows to save
    $(document).on('contextmenu', '.mars-admin-row', function(e) {
        e.preventDefault();
        var $row = $(this);
        $('#mars-row-context').remove();
        var menu = $('<div id="mars-row-context" style="position:fixed;background:#fff;border:1px solid #ddd;border-radius:6px;box-shadow:0 4px 20px rgba(0,0,0,.15);z-index:9999;overflow:hidden;">' +
            '<div class="mars-ctx-item" style="padding:10px 18px;cursor:pointer;font-size:13px;border-bottom:1px solid #f0f0f0;">⭐ Save Section</div>' +
            '<div class="mars-ctx-item mars-ctx-clone" style="padding:10px 18px;cursor:pointer;font-size:13px;border-bottom:1px solid #f0f0f0;">⊞ Duplicate Row</div>' +
            '<div class="mars-ctx-item mars-ctx-delete" style="padding:10px 18px;cursor:pointer;font-size:13px;color:#dc2626;">🗑 Delete Row</div>' +
            '</div>').css({ left: e.clientX, top: e.clientY }).appendTo('body');
        menu.find('.mars-ctx-item').first().on('click', function() {
            var name = prompt('Section name:');
            if (!name) { menu.remove(); return; }
            savedRows.unshift({ name: name, html: $row[0].outerHTML });
            localStorage.setItem('mars_saved_rows', JSON.stringify(savedRows));
            menu.remove();
            alert('Section saved!');
        });
        menu.find('.mars-ctx-clone').on('click', function() {
            $row.clone(true).insertAfter($row);
            initSortablesNew(); autoSyncBuilderNew(); menu.remove();
        });
        menu.find('.mars-ctx-delete').on('click', function() {
            if (confirm('Delete row?')) { $row.remove(); autoSyncBuilderNew(); }
            menu.remove();
        });
        $(document).one('click', function() { menu.remove(); });
    });

    /* ── Row Visibility ────────────────────────────── */
    // When editing a row, visibility checkboxes are in the settings modal (added via openSettingsModal patch)
    $(document).on('change', '.mars-visibility-check', function() {
        var $row = $(this).closest('.mars-admin-row');
        var hide_desktop = $row.find('[data-vis="desktop"]').is(':checked');
        var hide_tablet  = $row.find('[data-vis="tablet"]').is(':checked');
        var hide_mobile  = $row.find('[data-vis="mobile"]').is(':checked');
        var vis = [];
        if (hide_desktop) vis.push('hide_desktop'); if (hide_tablet) vis.push('hide_tablet'); if (hide_mobile) vis.push('hide_mobile');
        $row.attr('data-visibility', vis.join(','));
        autoSyncBuilderNew();
    });

    /* ── Element Search ────────────────────────────── */
    $('#mars-element-search').on('input', function() {
        var q = $(this).val().toLowerCase();
        $('.mars-el-card').each(function() {
            var matches = $(this).text().toLowerCase().includes(q);
            $(this).toggle(!q || matches);
        });
        $('.mars-elements-category').each(function() {
            var hasVisible = $(this).find('.mars-el-card:visible').length > 0;
            $(this).toggle(!q || hasVisible);
        });
    });

    /* ── Settings tabs ─────────────────────────────── */
    $(document).on('click', '.mars-stab', function() {
        $('.mars-stab').removeClass('active');
        $(this).addClass('active');
        var tab = $(this).data('stab');
        $('.mars-stab-panel').hide();
        $('#mars-stab-' + tab).show();
    });

    /* ── New settings for new elements ────────────── */
    // These extend openSettingsModal from the main admin.js block
    // We hook into the existing modal system by adding cases via the global patcher
    window.marsExtraSettings = window.marsExtraSettings || {};

    window.marsExtraSettings['mars_blog_posts'] = function(body, data, commonHTML, field, selectField, opt) {
        body.html(
            '<div class="mars-settings-section"><h4>Query</h4>' +
            '<div class="mars-form-row">' +
            field('bp_posts_per_page','Posts per page', data.posts_per_page||'6','number') +
            field('bp_columns','Columns', data.columns||'3','number') +
            '</div>' +
            '<div class="mars-form-row">' +
            field('bp_category','Category ID (leave empty for all)', data.category||'','text') +
            selectField('bp_orderby','Order by',[['date','Date'],['title','Title'],['rand','Random'],['comment_count','Popularity']],data.orderby||'date') +
            '</div>' +
            field('bp_btn_text','Button text',data.btn_text||'Read More') +
            '</div>' +
            '<div class="mars-settings-section"><h4>Display</h4>' +
            '<div class="mars-form-row">' +
            selectField('bp_show_excerpt','Show excerpt',[['true','Yes'],['false','No']],data.show_excerpt||'true') +
            selectField('bp_show_date','Show date',[['true','Yes'],['false','No']],data.show_date||'true') +
            '</div>' +
            '<div class="mars-form-row">' +
            selectField('bp_show_author','Show author',[['false','No'],['true','Yes']],data.show_author||'false') +
            selectField('bp_show_category','Show category',[['true','Yes'],['false','No']],data.show_category||'true') +
            '</div>' +
            field('bp_image_height','Image height',data.image_height||'200px') +
            field('bp_excerpt_length','Excerpt word count',data.excerpt_length||'20','number') +
            selectField('bp_style','Card style',[['card','Card'],['minimal','Minimal'],['horizontal','Horizontal']],data.style||'card') +
            '</div>' +
            commonHTML(data)
        );
    };

    window.marsExtraSettings['mars_number_ticker'] = function(body, data, commonHTML, field, selectField) {
        body.html(
            field('nt_value','Target value',data.value||'9999') +
            field('nt_label','Label below',data.label||'') +
            '<div class="mars-form-row">' +
            field('nt_prefix','Prefix',data.prefix||'','text','e.g. $') +
            field('nt_suffix','Suffix',data.suffix||'','text','e.g. +') +
            '</div>' +
            '<div class="mars-form-row">' +
            field('nt_color','Color',data.color||'#0073aa','color') +
            field('nt_font_size','Font size',data.font_size||'48px') +
            '</div>' +
            '<div class="mars-form-row">' +
            field('nt_speed','Tick speed (ms)',data.speed||'80','number') +
            selectField('nt_align','Align',[['center','Center'],['left','Left'],['right','Right']],data.align||'center') +
            '</div>' +
            commonHTML(data)
        );
    };

    window.marsExtraSettings['mars_timeline'] = function(body, data, commonHTML, field, selectField) {
        body.html(
            '<div class="mars-settings-section"><h4>Items</h4>' +
            '<div id="mars-timeline-list"></div>' +
            '<button type="button" class="button" id="mars-add-timeline-item">+ Add Item</button></div>' +
            '<div class="mars-form-row">' +
            selectField('tl_layout','Layout',[['vertical','Vertical (alternating)'],['vertical-left','Vertical (left)'],['horizontal','Horizontal']],data.layout||'vertical') +
            selectField('tl_style','Style',[['default','Default'],['minimal','Minimal'],['boxed','Boxed']],data.style||'default') +
            '</div>' +
            '<div class="mars-form-row">' +
            field('tl_accent','Accent color',data.accent_color||'#0073aa','color') +
            field('tl_line','Line color',data.line_color||'#e5e7eb','color') +
            '</div>' +
            commonHTML(data)
        );
        // Populate items
        var items = [];
        if (data._content) { try { items = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
        if (!items.length) items = [{title:'Milestone 1',text:'Description here',date:'2024',icon:''}];
        var list = $('#mars-timeline-list');
        items.forEach(function(it) {
            list.append(getTimelineItemHtml(it));
        });
    };
    $(document).on('click', '#mars-add-timeline-item', function() {
        $('#mars-timeline-list').append(getTimelineItemHtml({title:'',text:'',date:'',icon:''}));
    });
    function getTimelineItemHtml(it) {
        return '<div class="mars-repeater-item">' +
            '<button type="button" class="mars-repeater-remove">&times; Remove</button>' +
            '<div class="mars-form-row">' +
            '<div class="mars-form-group"><label>Title</label><input type="text" class="tl-title" value="' + escAttr(it.title||'') + '"></div>' +
            '<div class="mars-form-group"><label>Date / Label</label><input type="text" class="tl-date" value="' + escAttr(it.date||'') + '"></div>' +
            '</div>' +
            '<div class="mars-form-group"><label>Description</label><textarea class="tl-text" rows="2" style="width:100%;">' + escAttr(it.text||'') + '</textarea></div>' +
            '<div class="mars-form-group"><label>Icon (optional)</label><input type="text" class="tl-icon" value="' + escAttr(it.icon||'') + '" placeholder="dashicons-star-filled"></div>' +
            '</div>';
    }

    window.marsExtraSettings['mars_content_toggle'] = function(body, data, commonHTML, field, selectField) {
        body.html(
            '<div class="mars-form-row">' +
            field('ct_label_a','Label A',data.label_a||'Monthly') +
            field('ct_label_b','Label B',data.label_b||'Yearly') +
            '</div>' +
            selectField('ct_active','Default active',[['a','Panel A'],['b','Panel B']],data.active||'a') +
            field('ct_accent','Accent color',data.accent_color||'#0073aa','color') +
            selectField('ct_style','Switch style',[['pill','Pill'],['button','Button'],['tab','Tab']],data.style||'pill') +
            '<div class="mars-settings-section"><h4>Panel A Content</h4><div id="mars-ct-panel-a"></div></div>' +
            '<div class="mars-settings-section"><h4>Panel B Content</h4><div id="mars-ct-panel-b"></div></div>' +
            commonHTML(data)
        );
        // Populate panels from data
        var items = [{content:''},{content:''}];
        if (data._content) { try { items = JSON.parse(b64_to_utf8(data._content)); } catch(e){} }
        $('#mars-ct-panel-a').html('<textarea class="ct-content-a" rows="4" style="width:100%;">' + escAttr(items[0]&&items[0].content||'') + '</textarea><small>Shortcodes and HTML allowed</small>');
        $('#mars-ct-panel-b').html('<textarea class="ct-content-b" rows="4" style="width:100%;">' + escAttr(items[1]&&items[1].content||'') + '</textarea>');
    };

    window.marsExtraSettings['mars_pdf_embed'] = function(body, data, commonHTML, field, selectField) {
        body.html(
            '<div class="mars-form-group"><label>PDF URL</label>' +
            '<div class="mars-upload-wrapper">' +
            '<input type="text" id="pdf_url" value="' + escAttr(data.url||'') + '" placeholder="https://example.com/file.pdf">' +
            '<button type="button" class="button mars-pdf-upload-btn">📄 Select File</button>' +
            '</div><small style="color:#888;">Upload a PDF to the Media Library, then copy its URL here, or paste any public PDF URL.</small></div>' +
            field('pdf_height','Embed height',data.height||'600px') +
            selectField('pdf_viewer','PDF Viewer',[['native','Native (same-domain PDFs)'],['google','Google Docs Viewer (external PDFs)'],['office','Office Viewer']],(data.viewer||'google')) +
            selectField('pdf_toolbar','Show toolbar (native only)',[['true','Yes'],['false','No']],data.show_toolbar||'true') +
            commonHTML(data)
        );
        // PDF upload via WP Media Library (any file type)
        $(document).off('click','.mars-pdf-upload-btn').on('click','.mars-pdf-upload-btn', function(e) {
            e.preventDefault();
            var frame = wp.media({ title: 'Select PDF', multiple: false, library: { type: 'application/pdf' } });
            frame.on('select', function() {
                var att = frame.state().get('selection').first().toJSON();
                $('#pdf_url').val(att.url);
            });
            frame.open();
        });
    };

    window.marsExtraSettings['mars_popup'] = function(body, data, commonHTML, field, selectField) {
        body.html(
            selectField('pp_trigger','Trigger',[['button','Button click'],['delay','Time delay'],['scroll','Scroll %'],['exit','Exit intent']],data.trigger||'button') +
            field('pp_trigger_text','Button text',data.trigger_text||'Open Popup') +
            field('pp_trigger_color','Button color',data.trigger_color||'#0073aa','color') +
            '<div class="mars-form-row">' +
            field('pp_delay','Delay (ms)',data.delay||'3000','number','For time delay trigger') +
            field('pp_scroll_pct','Scroll %',data.scroll_pct||'50','number','For scroll trigger') +
            '</div>' +
            field('pp_width','Popup width',data.width||'600px') +
            field('pp_overlay_color','Overlay color',data.overlay_color||'rgba(0,0,0,0.7)') +
            selectField('pp_animation','Animation',[['fadeInUp','Fade In Up'],['fadeIn','Fade In'],['zoomIn','Zoom In'],['slideInDown','Slide In Down']],data.animation||'fadeInUp') +
            commonHTML(data)
        );
        // Popup content via TinyMCE
        $('#mars-tinymce-container').show();
        setTimeout(function() {
            var txt = data._content ? b64_to_utf8(data._content) : '<h3>Popup Title</h3><p>Your popup content here.</p>';
            if (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor')) tinymce.get('mars_hidden_editor').setContent(txt);
            else $('#mars_hidden_editor').val(txt);
        }, 100);
    };

    /* ── Save patches for new elements ────────────── */
    window.marsExtraSave = window.marsExtraSave || {};
    function v(id) { return $('#'+id).val() || ''; }

    window.marsExtraSave['mars_blog_posts'] = function() {
        return { atts: 'posts_per_page="'+v('bp_posts_per_page')+'" columns="'+v('bp_columns')+'" category="'+v('bp_category')+'" orderby="'+v('bp_orderby')+'" show_excerpt="'+v('bp_show_excerpt')+'" show_date="'+v('bp_show_date')+'" show_author="'+v('bp_show_author')+'" show_category="'+v('bp_show_category')+'" image_height="'+v('bp_image_height')+'" excerpt_length="'+v('bp_excerpt_length')+'" btn_text="'+v('bp_btn_text')+'" style="'+v('bp_style')+'"', content: '' };
    };
    window.marsExtraSave['mars_number_ticker'] = function() {
        return { atts: 'value="'+v('nt_value')+'" label="'+v('nt_label')+'" prefix="'+v('nt_prefix')+'" suffix="'+v('nt_suffix')+'" color="'+v('nt_color')+'" font_size="'+v('nt_font_size')+'" speed="'+v('nt_speed')+'" align="'+v('nt_align')+'"', content: '' };
    };
    window.marsExtraSave['mars_timeline'] = function() {
        var items = [];
        $('#mars-timeline-list .mars-repeater-item').each(function() {
            items.push({ title:$(this).find('.tl-title').val(), text:$(this).find('.tl-text').val(), date:$(this).find('.tl-date').val(), icon:$(this).find('.tl-icon').val() });
        });
        return { atts: 'layout="'+v('tl_layout')+'" style="'+v('tl_style')+'" accent_color="'+v('tl_accent')+'" line_color="'+v('tl_line')+'"', content: utf8_to_b64(JSON.stringify(items)) };
    };
    window.marsExtraSave['mars_content_toggle'] = function() {
        var items = [ {content: $('.ct-content-a').val()}, {content: $('.ct-content-b').val()} ];
        return { atts: 'label_a="'+v('ct_label_a')+'" label_b="'+v('ct_label_b')+'" active="'+v('ct_active')+'" accent_color="'+v('ct_accent')+'" style="'+v('ct_style')+'"', content: utf8_to_b64(JSON.stringify(items)) };
    };
    window.marsExtraSave['mars_pdf_embed'] = function() {
        return { atts: 'url="'+v('pdf_url')+'" height="'+v('pdf_height')+'" viewer="'+v('pdf_viewer')+'" show_toolbar="'+v('pdf_toolbar')+'"', content: '' };
    };
    window.marsExtraSave['mars_popup'] = function() {
        var html = (typeof tinymce !== 'undefined' && tinymce.get('mars_hidden_editor') && !tinymce.get('mars_hidden_editor').isHidden()) ? tinymce.get('mars_hidden_editor').getContent() : $('#mars_hidden_editor').val();
        return { atts: 'trigger="'+v('pp_trigger')+'" trigger_text="'+v('pp_trigger_text')+'" trigger_color="'+v('pp_trigger_color')+'" delay="'+v('pp_delay')+'" scroll_pct="'+v('pp_scroll_pct')+'" width="'+v('pp_width')+'" overlay_color="'+v('pp_overlay_color')+'" animation="'+v('pp_animation')+'"', content: utf8_to_b64(html) };
    };

    /* ── Helper: get builder content ───────────────── */
    function marsGetBuilderContent() {
        var out = '';
        $('.mars-admin-row').each(function() {
            var vis = $(this).attr('data-visibility') || '';
            out += '[mars_row ' + ($(this).attr('data-atts') || '') + (vis ? ' visibility="'+vis+'"' : '') + ']\n';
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
        return out;
    }
    function autoSyncBuilderNew() { if (typeof autoSyncBuilder === 'function') autoSyncBuilder(); }
    function initSortablesNew()   { if (typeof initSortables === 'function') initSortables(); }

    /* ── Utility ────────────────────────────────────── */
    function escAttr(s) { return String(s).replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

});

/* ====================================================
   TABLE BUILDER — MarsBuilder Pro v14.1
   ==================================================== */
jQuery(document).ready(function($) {

    /* ── Settings form ───────────────────────────────── */
    window.marsExtraSettings = window.marsExtraSettings || {};
    window.marsExtraSettings['mars_table'] = function(body, data, commonHTML, field, selectField) {

        // Parse existing table data
        var tblData = { headers: [], rows: [] };
        if (data._content) {
            try { tblData = JSON.parse(b64_to_utf8(data._content)); } catch(e) {}
        }
        // Defaults: 3 cols, 3 rows
        if (!tblData.headers || !tblData.headers.length) {
            tblData.headers = [
                { label: 'Column 1', align: 'left' },
                { label: 'Column 2', align: 'left' },
                { label: 'Column 3', align: 'left' }
            ];
        }
        if (!tblData.rows || !tblData.rows.length) {
            tblData.rows = [
                ['Row 1, Cell 1', 'Row 1, Cell 2', 'Row 1, Cell 3'],
                ['Row 2, Cell 1', 'Row 2, Cell 2', 'Row 2, Cell 3'],
                ['Row 3, Cell 1', 'Row 3, Cell 2', 'Row 3, Cell 3']
            ];
        }

        body.html(
            // ── Style options ─────────────────────────────
            '<div class="mars-settings-section">' +
            '<h4 style="margin-bottom:12px;">Table Style</h4>' +
            '<div class="mars-form-row">' +
            field('tbl_header_bg',    'Header background', data.header_bg    || '#0073aa', 'color') +
            field('tbl_header_color', 'Header text color', data.header_color || '#ffffff', 'color') +
            '</div>' +
            '<div class="mars-form-row">' +
            selectField('tbl_stripe',   'Striped rows',    [['true','Yes'],['false','No']], data.stripe  || 'true') +
            selectField('tbl_border',   'Borders',         [['true','Yes'],['false','No']], data.border  || 'true') +
            '</div>' +
            '<div class="mars-form-row">' +
            selectField('tbl_hover',    'Hover highlight', [['true','Yes'],['false','No']], data.hover   || 'true') +
            selectField('tbl_responsive','Responsive mode',[['scroll','Horizontal scroll'],['stack','Stack (mobile)'],['card','Card layout']], data.responsive_mode || 'scroll') +
            '</div>' +
            '<div class="mars-form-row">' +
            selectField('tbl_searchable','Search bar',    [['false','No'],['true','Yes']], data.searchable || 'false') +
            selectField('tbl_sortable',  'Sortable columns',[['false','No'],['true','Yes']], data.sortable   || 'false') +
            '</div>' +
            field('tbl_caption', 'Caption (optional)', data.caption || '', 'text') +
            '</div>' +

            // ── Table editor ──────────────────────────────
            '<div class="mars-settings-section">' +
            '<h4 style="margin-bottom:12px;">Table Data</h4>' +

            // Toolbar
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
            '<button type="button" class="button button-small" id="mars-tbl-add-col">+ Column</button>' +
            '<button type="button" class="button button-small" id="mars-tbl-del-col" style="color:#dc2626;">− Column</button>' +
            '<button type="button" class="button button-small" id="mars-tbl-add-row">+ Row</button>' +
            '<button type="button" class="button button-small" id="mars-tbl-del-row" style="color:#dc2626;">− Row</button>' +
            '<button type="button" class="button button-small" id="mars-tbl-import-csv">📋 Paste CSV</button>' +
            '</div>' +

            // Table grid
            '<div id="mars-tbl-editor-wrap" style="overflow-x:auto;border:1px solid #e5e7eb;border-radius:6px;">' +
            '<table id="mars-tbl-editor" style="border-collapse:collapse;width:100%;min-width:400px;font-size:13px;">' +
            '</table>' +
            '</div>' +
            '<p style="font-size:11px;color:#9ca3af;margin-top:6px;">Click any cell to edit. Tab to move between cells.</p>' +
            '</div>' +

            commonHTML(data)
        );

        // ── Render the editor table ────────────────────────
        function renderEditorTable() {
            var $tbl = $('#mars-tbl-editor').empty();
            var numCols = tblData.headers.length;

            // Header row
            var $thead = $('<thead>');
            var $hr = $('<tr>').css('background','#f8f9fa');

            // Row-number gutter
            $hr.append('<th style="width:32px;background:#f0f0f0;border:1px solid #e5e7eb;padding:6px;font-size:10px;color:#9ca3af;">#</th>');

            tblData.headers.forEach(function(h, ci) {
                var $th = $('<th>').css({
                    border: '1px solid #e5e7eb',
                    padding: '0',
                    minWidth: '100px',
                    position: 'relative',
                    background: '#f0f7ff'
                });
                var $inp = $('<input type="text">')
                    .val(h.label || '')
                    .attr('placeholder', 'Column ' + (ci+1))
                    .css({
                        width: '100%', border: 'none', background: 'transparent',
                        padding: '7px 8px', fontWeight: '700', fontSize: '12px',
                        color: '#1f2937', outline: 'none', boxSizing: 'border-box'
                    })
                    .on('input', function() { tblData.headers[ci].label = $(this).val(); });
                // Align selector
                var $sel = $('<select>').css({ fontSize:'10px', border:'none', background:'transparent', padding:'2px' })
                    .on('change', function() { tblData.headers[ci].align = $(this).val(); });
                ['left','center','right'].forEach(function(a) {
                    $sel.append($('<option>').val(a).text(a).prop('selected', h.align===a));
                });
                $th.append($inp).append($sel);
                $hr.append($th);
            });
            $thead.append($hr);
            $tbl.append($thead);

            // Body rows
            var $tbody = $('<tbody>');
            tblData.rows.forEach(function(row, ri) {
                var $tr = $('<tr>').css('background', ri%2===0?'#fff':'#f9fafb');
                // Row number gutter
                $tr.append('<td style="border:1px solid #e5e7eb;padding:4px 6px;font-size:10px;color:#9ca3af;text-align:center;background:#f9f9f9;">' + (ri+1) + '</td>');
                for (var ci = 0; ci < numCols; ci++) {
                    (function(row, ri, ci) {
                        var $td = $('<td>').css({ border:'1px solid #e5e7eb', padding:'0' });
                        var $inp = $('<input type="text">')
                            .val(row[ci] !== undefined ? row[ci] : '')
                            .attr('placeholder', '—')
                            .css({
                                width: '100%', border: 'none', background: 'transparent',
                                padding: '6px 8px', fontSize: '12px', color: '#374151',
                                outline: 'none', boxSizing: 'border-box'
                            })
                            .on('input', function() {
                                if (!tblData.rows[ri]) tblData.rows[ri] = [];
                                tblData.rows[ri][ci] = $(this).val();
                            })
                            .on('keydown', function(e) {
                                // Tab navigation between cells
                                if (e.key === 'Tab') {
                                    e.preventDefault();
                                    var $inputs = $('#mars-tbl-editor input[type=text]');
                                    var idx = $inputs.index(this);
                                    var next = e.shiftKey ? idx - 1 : idx + 1;
                                    if (next >= 0 && next < $inputs.length) $inputs.eq(next).focus();
                                }
                            });
                        $td.append($inp);
                        $tr.append($td);
                    })(row, ri, ci);
                }
                $tbody.append($tr);
            });
            $tbl.append($tbody);
        }

        renderEditorTable();

        // ── Toolbar actions ────────────────────────────────
        $('#mars-tbl-add-col').on('click', function() {
            tblData.headers.push({ label: 'Column ' + (tblData.headers.length + 1), align: 'left' });
            tblData.rows.forEach(function(r) { r.push(''); });
            renderEditorTable();
        });

        $('#mars-tbl-del-col').on('click', function() {
            if (tblData.headers.length <= 1) return;
            tblData.headers.pop();
            tblData.rows.forEach(function(r) { r.pop(); });
            renderEditorTable();
        });

        $('#mars-tbl-add-row').on('click', function() {
            var emptyRow = new Array(tblData.headers.length).fill('');
            tblData.rows.push(emptyRow);
            renderEditorTable();
        });

        $('#mars-tbl-del-row').on('click', function() {
            if (tblData.rows.length <= 1) return;
            tblData.rows.pop();
            renderEditorTable();
        });

        // ── CSV paste / import ─────────────────────────────
        $('#mars-tbl-import-csv').on('click', function() {
            var csv = prompt('Paste CSV data (first row = headers):\n\nExample:\nName,Age,City\nAlice,30,Sofia\nBob,25,Plovdiv');
            if (!csv) return;

            var lines = csv.trim().split('\n');
            if (lines.length < 1) return;

            // Parse CSV (handles quoted fields)
            function parseCSVLine(line) {
                var result = [], current = '', inQuotes = false;
                for (var i = 0; i < line.length; i++) {
                    var ch = line[i];
                    if (ch === '"') { inQuotes = !inQuotes; }
                    else if (ch === ',' && !inQuotes) { result.push(current.trim()); current = ''; }
                    else { current += ch; }
                }
                result.push(current.trim());
                return result;
            }

            var headerRow = parseCSVLine(lines[0]);
            tblData.headers = headerRow.map(function(h) { return { label: h, align: 'left' }; });
            tblData.rows = [];
            for (var i = 1; i < lines.length; i++) {
                if (!lines[i].trim()) continue;
                var cells = parseCSVLine(lines[i]);
                // Pad to header count
                while (cells.length < tblData.headers.length) cells.push('');
                tblData.rows.push(cells.slice(0, tblData.headers.length));
            }
            renderEditorTable();
            alert('✅ Imported ' + tblData.headers.length + ' columns × ' + tblData.rows.length + ' rows.');
        });

        // Store tblData reference for the save handler
        window._marsCurrentTableData = tblData;
    };

    /* ── Save handler ────────────────────────────────── */
    window.marsExtraSave = window.marsExtraSave || {};
    window.marsExtraSave['mars_table'] = function() {
        var tblData = window._marsCurrentTableData || { headers: [], rows: [] };

        // Flush current input values into tblData synchronously before save
        var $headerInputs = $('#mars-tbl-editor thead tr:first th input[type=text]');
        $headerInputs.each(function(ci) {
            if (!tblData.headers[ci]) tblData.headers[ci] = { label: '', align: 'left' };
            tblData.headers[ci].label = $(this).val();
        });
        var $headerSelects = $('#mars-tbl-editor thead tr:first th select');
        $headerSelects.each(function(ci) {
            if (!tblData.headers[ci]) tblData.headers[ci] = { label: '', align: 'left' };
            tblData.headers[ci].align = $(this).val();
        });
        $('#mars-tbl-editor tbody tr').each(function(ri) {
            if (!tblData.rows[ri]) tblData.rows[ri] = [];
            $(this).find('td input[type=text]').each(function(ci) {
                tblData.rows[ri][ci] = $(this).val();
            });
        });

        var v = function(id) { return $('#' + id).val() || ''; };
        var atts = 'header_bg="'      + v('tbl_header_bg')    + '"'
                 + ' header_color="'  + v('tbl_header_color') + '"'
                 + ' stripe="'        + v('tbl_stripe')        + '"'
                 + ' border="'        + v('tbl_border')        + '"'
                 + ' hover="'         + v('tbl_hover')         + '"'
                 + ' responsive_mode="' + v('tbl_responsive')  + '"'
                 + ' searchable="'    + v('tbl_searchable')    + '"'
                 + ' sortable="'      + v('tbl_sortable')      + '"'
                 + ' caption="'       + v('tbl_caption')       + '"';

        return {
            atts:    atts,
            content: utf8_to_b64(JSON.stringify(tblData))
        };
    };

});
