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
        var start = 0;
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
            if (panel) panel.style.display = 'block';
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

        // Autoplay
        if (slider.getAttribute('data-autoplay') === 'true') {
            setInterval(function () { goTo(current + 1); }, 4000);
        }
    });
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

        var isDragging = false;
        function updatePosition(x) {
            var rect = container.getBoundingClientRect();
            var pos = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
            var pct = pos * 100;
            before.style.width = pct + '%';
            slider.style.left = pct + '%';
            var img = before.querySelector('img');
            if (img) img.style.width = rect.width + 'px';
        }
        slider.addEventListener('mousedown', function(e) { isDragging = true; e.preventDefault(); });
        document.addEventListener('mousemove', function(e) { if (isDragging) updatePosition(e.clientX); });
        document.addEventListener('mouseup', function() { isDragging = false; });
        slider.addEventListener('touchstart', function(e) { isDragging = true; });
        document.addEventListener('touchmove', function(e) { if (isDragging) updatePosition(e.touches[0].clientX); });
        document.addEventListener('touchend', function() { isDragging = false; });
    });
