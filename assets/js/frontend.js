document.addEventListener('DOMContentLoaded', function () {

    /* === ANIMATION ON SCROLL === */
    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('mars-animated');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.mars-animate').forEach(function (el) { observer.observe(el); });
    } else {
        document.querySelectorAll('.mars-animate').forEach(function (el) {
            el.style.opacity = 1; el.style.visibility = 'visible';
        });
    }

    /* === COUNTER === */
    function animateCounter(el) {
        var target = parseInt(el.getAttribute('data-target'), 10) || 0;
        var duration = parseInt(el.getAttribute('data-duration'), 10) || 2000;
        var valueEl = el.querySelector('.mars-counter-value');
        if (!valueEl) return;
        var startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
            var current = Math.floor(eased * target);
            valueEl.textContent = current.toLocaleString();
            if (progress < 1) requestAnimationFrame(step);
            else valueEl.textContent = target.toLocaleString();
        }
        requestAnimationFrame(step);
    }

    if ('IntersectionObserver' in window) {
        var counterObserver = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        document.querySelectorAll('.mars-counter-number').forEach(function (el) { counterObserver.observe(el); });
    } else {
        document.querySelectorAll('.mars-counter-number').forEach(animateCounter);
    }

    /* === ACCORDION === */
    document.querySelectorAll('.mars-acc-header').forEach(function (header) {
        header.addEventListener('click', function () {
            var item = this.parentElement;
            var isActive = item.classList.contains('active');
            item.parentElement.querySelectorAll('.mars-acc-item').forEach(function (el) {
                el.classList.remove('active');
                el.querySelector('.mars-acc-content').style.display = 'none';
            });
            if (!isActive) {
                item.classList.add('active');
                item.querySelector('.mars-acc-content').style.display = 'block';
            }
        });
    });

    /* === TABS === */
    document.querySelectorAll('.mars-tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var container = this.closest('.mars-tabs');
            var idx = this.getAttribute('data-index');
            container.querySelectorAll('.mars-tab-btn').forEach(function (el) { el.classList.remove('active'); });
            container.querySelectorAll('.mars-tab-panel').forEach(function (el) { el.classList.remove('active'); el.style.display = 'none'; });
            this.classList.add('active');
            var panel = container.querySelector('.mars-tab-panel[data-index="' + idx + '"]');
            if (panel) { panel.classList.add('active'); panel.style.display = 'block'; }
        });
    });

    /* === SLIDER === */
    document.querySelectorAll('.mars-slider').forEach(function (slider) {
        var track = slider.querySelector('.mars-slider-track');
        var nextBtn = slider.querySelector('.mars-slider-next');
        var prevBtn = slider.querySelector('.mars-slider-prev');
        var dots = slider.querySelectorAll('.mars-dot');
        if (!track) return;

        var current = 0;
        var slides = slider.querySelectorAll('.mars-slide');
        var total = slides.length;

        function goTo(index) {
            current = (index + total) % total;
            track.scrollTo({ left: current * track.clientWidth, behavior: 'smooth' });
            dots.forEach(function (d, i) { d.classList.toggle('active', i === current); });
        }

        if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); });
        if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); });
        dots.forEach(function (dot, i) { dot.addEventListener('click', function () { goTo(i); }); });

        if (slider.getAttribute('data-autoplay') === 'true') {
            setInterval(function () { goTo(current + 1); }, 4000);
        }
    });

    /* === PROGRESS BAR ANIMATION === */
    if ('IntersectionObserver' in window) {
        var progressObserver = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var fill = entry.target.querySelector('.mars-progress-fill');
                    if (fill) {
                        var val = fill.getAttribute('data-value') || '0';
                        setTimeout(function() { fill.style.width = val + '%'; }, 100);
                    }
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        document.querySelectorAll('.mars-progress-bar-wrap').forEach(function (el) { progressObserver.observe(el); });
    }

    /* === FLIP BOX === */
    document.querySelectorAll('.mars-flipbox').forEach(function (box) {
        var inner = box.querySelector('.mars-flipbox-inner');
        if (inner) {
            var rotate = inner.getAttribute('data-rotate') || 'rotateY(180deg)';
            box.style.setProperty('--mars-flip-rotate', rotate);
        }
    });

    /* === BEFORE/AFTER SLIDER === */
    document.querySelectorAll('.mars-before-after').forEach(function (container) {
        var slider = container.querySelector('.mars-ba-slider');
        var before = container.querySelector('.mars-ba-before');
        if (!slider || !before) return;

        var img = before.querySelector('img');

        // Ensure before-image always fills container width (fixes PHP hardcoded width)
        function syncImageWidth() {
            if (img) img.style.width = container.offsetWidth + 'px';
        }
        syncImageWidth();
        window.addEventListener('resize', syncImageWidth);

        var isDragging = false;
        function updatePosition(x) {
            var rect = container.getBoundingClientRect();
            var pos = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
            var pct = pos * 100;
            before.style.width = pct + '%';
            slider.style.left = pct + '%';
            syncImageWidth();
        }
        slider.addEventListener('mousedown', function(e) { isDragging = true; e.preventDefault(); });
        document.addEventListener('mousemove', function(e) { if (isDragging) updatePosition(e.clientX); });
        document.addEventListener('mouseup', function() { isDragging = false; });
        slider.addEventListener('touchstart', function(e) { isDragging = true; e.preventDefault(); }, {passive: false});
        document.addEventListener('touchmove', function(e) { if (isDragging) { e.preventDefault(); updatePosition(e.touches[0].clientX); } }, {passive: false});
        document.addEventListener('touchend', function() { isDragging = false; });
    });

    /* === COUNTDOWN TIMER === */
    document.querySelectorAll('.mars-countdown').forEach(function(el) {
        var target = new Date(el.getAttribute('data-date')).getTime();
        var expired = el.getAttribute('data-expired') || 'Времето изтече!';
        function update() {
            var now = Date.now();
            var diff = target - now;
            if (diff <= 0) {
                el.innerHTML = '<div style="text-align:center;font-size:22px;font-weight:700;padding:30px;color:#ef4444;">' + expired + '</div>';
                return;
            }
            var d = Math.floor(diff / 86400000);
            var h = Math.floor((diff % 86400000) / 3600000);
            var m = Math.floor((diff % 3600000) / 60000);
            var s = Math.floor((diff % 60000) / 1000);
            var dEl = el.querySelector('.mars-cd-days');
            var hEl = el.querySelector('.mars-cd-hours');
            var mEl = el.querySelector('.mars-cd-minutes');
            var sEl = el.querySelector('.mars-cd-seconds');
            if (dEl) dEl.textContent = d < 10 ? '0' + d : d;
            if (hEl) hEl.textContent = h < 10 ? '0' + h : h;
            if (mEl) mEl.textContent = m < 10 ? '0' + m : m;
            if (sEl) sEl.textContent = s < 10 ? '0' + s : s;
        }
        update();
        setInterval(update, 1000);
    });

    /* === STATS COUNTER (ANIMATE ON SCROLL) === */
    if ('IntersectionObserver' in window) {
        var statsObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                if (el.getAttribute('data-animated')) return;
                el.setAttribute('data-animated', '1');
                var wrapper = el.closest('.mars-stats-counter');
                var prefix = wrapper ? (wrapper.getAttribute('data-prefix') || '') : '';
                var suffix = wrapper ? (wrapper.getAttribute('data-suffix') || '') : '';
                var target = parseInt(el.getAttribute('data-target')) || 0;
                var duration = parseInt(el.getAttribute('data-duration')) || 2000;
                var startTime = null;
                function step(ts) {
                    if (!startTime) startTime = ts;
                    var progress = Math.min((ts - startTime) / duration, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    var current = Math.floor(eased * target);
                    el.textContent = prefix + current.toLocaleString() + suffix;
                    if (progress < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            });
        }, { threshold: 0.3 });
        document.querySelectorAll('.mars-stat-num').forEach(function(el) { statsObserver.observe(el); });
    }

    /* === TESTIMONIAL CAROUSEL === */
    document.querySelectorAll('.mars-testimonial-carousel').forEach(function(carousel) {
        var slides = carousel.querySelectorAll('.mars-tc-slide');
        var dots = carousel.querySelectorAll('.mars-tc-dot');
        var prevBtn = carousel.querySelector('.mars-tc-prev');
        var nextBtn = carousel.querySelector('.mars-tc-next');
        if (!slides.length) return;
        var current = 0;
        var total = slides.length;
        var autoplay = parseInt(carousel.getAttribute('data-autoplay')) || 0;

        function show(idx) {
            current = ((idx % total) + total) % total;
            slides.forEach(function(s, i) { s.style.display = (i === current) ? 'block' : 'none'; s.className = 'mars-tc-slide' + (i === current ? ' active' : ''); });
            dots.forEach(function(d, i) { d.classList.toggle('active', i === current); });
        }
        if (prevBtn) prevBtn.addEventListener('click', function() { show(current - 1); });
        if (nextBtn) nextBtn.addEventListener('click', function() { show(current + 1); });
        dots.forEach(function(d, i) { d.addEventListener('click', function() { show(i); }); });
        show(0);
        if (autoplay > 0) setInterval(function() { show(current + 1); }, autoplay);
    });

    /* === GALLERY LIGHTBOX === */
    document.querySelectorAll('.mars-gg-item[data-lightbox="true"]').forEach(function(item) {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            var src = this.getAttribute('data-full') || this.querySelector('img').src;
            var gallery = this.closest('.mars-gallery-grid');
            var items = gallery ? gallery.querySelectorAll('.mars-gg-item[data-lightbox="true"]') : [this];
            var currentIdx = Array.from(items).indexOf(this);

            var overlay = document.createElement('div');
            overlay.className = 'mars-lightbox-overlay';
            var img = document.createElement('img');
            img.src = src;
            var closeBtn = document.createElement('span');
            closeBtn.className = 'mars-lightbox-close';
            closeBtn.textContent = '×';
            var prevNav = document.createElement('span');
            prevNav.className = 'mars-lightbox-nav mars-lightbox-prev';
            prevNav.textContent = '‹';
            var nextNav = document.createElement('span');
            nextNav.className = 'mars-lightbox-nav mars-lightbox-next';
            nextNav.textContent = '›';

            overlay.appendChild(img);
            overlay.appendChild(closeBtn);
            if (items.length > 1) { overlay.appendChild(prevNav); overlay.appendChild(nextNav); }
            document.body.appendChild(overlay);

            function showImg(idx) {
                currentIdx = ((idx % items.length) + items.length) % items.length;
                img.src = items[currentIdx].getAttribute('data-full') || items[currentIdx].querySelector('img').src;
            }
            closeBtn.addEventListener('click', function() { overlay.remove(); });
            overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.remove(); });
            prevNav.addEventListener('click', function(e) { e.stopPropagation(); showImg(currentIdx - 1); });
            nextNav.addEventListener('click', function(e) { e.stopPropagation(); showImg(currentIdx + 1); });
            document.addEventListener('keydown', function handler(e) {
                if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', handler); }
                if (e.key === 'ArrowLeft') showImg(currentIdx - 1);
                if (e.key === 'ArrowRight') showImg(currentIdx + 1);
            });
        });
    });

    /* === FAQ TOGGLE === */
    /* FAQ uses inline onclick handlers in PHP shortcode output - no JS needed here */

    /* === ANIMATED TEXT (TYPING EFFECT) === */
    document.querySelectorAll('.mars-animated-text').forEach(function(el) {
        var words = JSON.parse(el.getAttribute('data-words') || '[]');
        if (!words.length) return;
        var typingEl = el.querySelector('.mars-typing-text');
        if (!typingEl) return;
        var speed = parseInt(el.getAttribute('data-speed')) || 100;
        var pause = parseInt(el.getAttribute('data-pause')) || 2000;
        var wordIdx = 0, charIdx = 0, deleting = false;

        function tick() {
            var word = words[wordIdx];
            if (deleting) {
                charIdx--;
                typingEl.textContent = word.substring(0, charIdx);
                if (charIdx === 0) {
                    deleting = false;
                    wordIdx = (wordIdx + 1) % words.length;
                    setTimeout(tick, speed / 2);
                } else {
                    setTimeout(tick, speed / 2);
                }
            } else {
                charIdx++;
                typingEl.textContent = word.substring(0, charIdx);
                if (charIdx === word.length) {
                    deleting = true;
                    setTimeout(tick, pause);
                } else {
                    setTimeout(tick, speed);
                }
            }
        }
        tick();
    });

    /* === LOGO CAROUSEL === */
    document.querySelectorAll('.mars-logo-carousel').forEach(function(carousel) {
        var track = carousel.querySelector('.mars-logo-track');
        if (!track) return;
        var speed = parseInt(carousel.getAttribute('data-scroll-speed')) || 30;
        var clone = track.innerHTML;
        track.innerHTML += clone;
        var pos = 0;
        var isPaused = false;
        requestAnimationFrame(function() {
            var halfWidth = track.scrollWidth / 2;
            var step = Math.max(0.2, speed / 60);
            function animate() {
                if (!isPaused) {
                    pos -= step;
                    if (Math.abs(pos) >= halfWidth) pos = 0;
                    track.style.transform = 'translateX(' + pos + 'px)';
                }
                requestAnimationFrame(animate);
            }
            animate();
        });
        carousel.addEventListener('mouseenter', function() { isPaused = true; });
        carousel.addEventListener('mouseleave', function() { isPaused = false; });
    });

    /* === IMAGE HOTSPOT === */
    document.querySelectorAll('.mars-hotspot-point').forEach(function(point) {
        var tooltip = point.querySelector('.mars-hotspot-tooltip');
        if (!tooltip) return;
        point.addEventListener('mouseenter', function() { tooltip.style.display = 'block'; });
        point.addEventListener('mouseleave', function() { tooltip.style.display = 'none'; });
        point.addEventListener('click', function() {
            var isVisible = tooltip.style.display === 'block';
            tooltip.style.display = isVisible ? 'none' : 'block';
        });
    });

    /* === STAR RATING === */
    document.querySelectorAll('.mars-star-rating[data-interactive="true"]').forEach(function(rating) {
        var stars = rating.querySelectorAll('.mars-rate-star');
        var input = rating.querySelector('.mars-rating-value');
        stars.forEach(function(star, i) {
            star.addEventListener('click', function() {
                var val = i + 1;
                if (input) input.value = val;
                stars.forEach(function(s, j) {
                    s.classList.toggle('active', j < val);
                });
            });
            star.addEventListener('mouseenter', function() {
                stars.forEach(function(s, j) {
                    s.classList.toggle('hover', j <= i);
                });
            });
            star.addEventListener('mouseleave', function() {
                stars.forEach(function(s) { s.classList.remove('hover'); });
            });
        });
    });

    /* === TABLE OF CONTENTS - Collapsible + hover + smooth scroll === */
    document.querySelectorAll('.mars-toc').forEach(function(toc) {
        var header = toc.querySelector('.mars-toc-header');
        var nav    = toc.querySelector('.mars-toc-list');
        var toggle = toc.querySelector('.mars-toc-toggle');
        if (header && nav && toc.getAttribute('data-collapsible') === 'true') {
            header.addEventListener('click', function() {
                var hidden = nav.style.display === 'none';
                nav.style.display = hidden ? 'block' : 'none';
                if (toggle) toggle.innerHTML = hidden ? '&#9660;' : '&#9654;';
            });
        }
    });

    document.querySelectorAll('.mars-toc-link').forEach(function(link) {
        var accent  = link.getAttribute('data-accent') || '#0073aa';
        var indent  = link.getAttribute('data-indent') || '0px';
        var indentH = link.getAttribute('data-indent-hover') || '8px';
        link.addEventListener('mouseenter', function() {
            this.style.color = accent;
            this.style.paddingLeft = indentH;
        });
        link.addEventListener('mouseleave', function() {
            this.style.color = '#374151';
            this.style.paddingLeft = indent;
        });
        link.addEventListener('click', function(e) {
            var target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                var top = target.getBoundingClientRect().top + window.pageYOffset - 80;
                window.scrollTo({ top: top, behavior: 'smooth' });
            }
        });
    });

}); /* END DOMContentLoaded */
