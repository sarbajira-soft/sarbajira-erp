/* =====================================================
   SARBAJIRA WMS — Onboarding Carousel  v4
   Layout: [left: step card + nav] | [right: preview]
===================================================== */

/* ── Breadcrumbs — inline above page title ──────────── */
(function () {
    'use strict';

    var HOME_ICON =
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>' +
        '<polyline points="9 22 9 12 15 12 15 22"/></svg>';

    /* Find the inner div of the currently visible page's title-area */
    function active_title_inner() {
        /* frappe.container.cur_page.wrapper is the jQuery wrapper of the active page */
        try {
            var wp = frappe.container.cur_page.wrapper;
            if (wp && wp.length) {
                var el = wp.find('.title-area > div')[0];
                if (el) return el;
            }
        } catch (e) {}
        /* fallback: first visible page-container */
        var containers = document.querySelectorAll('.page-container');
        for (var i = 0; i < containers.length; i++) {
            if (window.getComputedStyle(containers[i]).display !== 'none') {
                var inner = containers[i].querySelector('.title-area > div');
                if (inner) return inner;
            }
        }
        return null;
    }

    function inject() {
        /* Remove any stale bars from previous pages */
        document.querySelectorAll('#wms-bc-inline').forEach(function (el) { el.remove(); });

        var title_inner = active_title_inner();
        if (!title_inner) { setTimeout(inject, 250); return; }

        var bar = document.createElement('div');
        bar.id = 'wms-bc-inline';
        bar.innerHTML =
            '<a href="/app" class="wms-bc-home">' + HOME_ICON + '<span>Home</span></a>' +
            '<span class="wms-bc-items"></span>';

        /* Inject inside the h3 flex-row, before the h3 — same line, replaces title */
        var h3_row = title_inner.querySelector('.flex');
        if (h3_row) {
            h3_row.insertBefore(bar, h3_row.firstChild);
        } else {
            title_inner.insertBefore(bar, title_inner.firstChild);
        }

        /* Sync immediately (and again after a short delay to catch late-set breadcrumbs) */
        var nav_bc = document.getElementById('navbar-breadcrumbs');
        if (nav_bc) {
            sync(nav_bc);
            setTimeout(function () { sync(nav_bc); }, 400);
        }
    }

    function sync(source) {
        var bar = document.getElementById('wms-bc-inline');
        if (!bar) return;
        var items_el = bar.querySelector('.wms-bc-items');
        if (!items_el) return;
        items_el.innerHTML = '';

        var lis = source.querySelectorAll('li');
        lis.forEach(function (li) {
            var sep = document.createElement('span');
            sep.className = 'wms-bc-sep';
            sep.textContent = '›';
            items_el.appendChild(sep);

            var wrap = document.createElement('span');
            wrap.className = 'wms-bc-item';
            var a = li.querySelector('a');
            if (a) {
                var link = document.createElement('a');
                link.href = a.href;
                link.textContent = a.textContent.trim();
                wrap.appendChild(link);
            } else {
                wrap.textContent = li.textContent.trim();
            }
            items_el.appendChild(wrap);
        });

        /* Fallback for workspace pages — Frappe never writes navbar breadcrumbs there */
        if (!lis.length) {
            try {
                var route = frappe.get_route();
                /* route = ["Workspaces", "Buying"] on a workspace page */
                if (route && route[0] === 'Workspaces' && route[1]) {
                    var sep = document.createElement('span');
                    sep.className = 'wms-bc-sep';
                    sep.textContent = '›';
                    items_el.appendChild(sep);

                    var wrap = document.createElement('span');
                    wrap.className = 'wms-bc-item';
                    var link = document.createElement('a');
                    link.href = '/app/' + frappe.router.slug(route[1]);
                    link.textContent = __(route[1]);
                    wrap.appendChild(link);
                    items_el.appendChild(wrap);
                }
            } catch (e) {}
        }
    }

    /* Single global observer on #navbar-breadcrumbs — lives for the whole session */
    function setup_observer() {
        var nav_bc = document.getElementById('navbar-breadcrumbs');
        if (!nav_bc) { setTimeout(setup_observer, 500); return; }
        new MutationObserver(function () { sync(nav_bc); })
            .observe(nav_bc, { childList: true, subtree: true, characterData: true });
    }

    $(document).on('page-change', function () { setTimeout(inject, 300); });
    setTimeout(inject, 1000);
    setTimeout(setup_observer, 1200);
})();

(function () {
    'use strict';

    var BTN = 'background:rgba(255,255,255,0.18);border:none;border-radius:50%;width:34px;height:34px;color:#fff;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background 0.15s;';
    var DOT_OFF  = 'width:8px;height:8px;border-radius:50%;border:none;background:rgba(255,255,255,0.3);cursor:pointer;padding:0;transition:all 0.25s;flex-shrink:0;';
    var DOT_ON   = 'width:22px;height:8px;border-radius:4px;border:none;background:#fff;cursor:pointer;padding:0;transition:all 0.25s;flex-shrink:0;';
    var DOT_DONE = 'width:8px;height:8px;border-radius:50%;border:none;background:rgba(255,255,255,0.65);cursor:pointer;padding:0;transition:all 0.25s;flex-shrink:0;';

    function init_carousel(box) {
        if (box.dataset.wmsCarousel) return;

        var steps_wrapper = box.querySelector('.onboarding-steps-wrapper');
        if (!steps_wrapper) return;
        var steps = Array.from(steps_wrapper.querySelectorAll('.onboarding-step'));
        if (!steps.length) return;

        box.dataset.wmsCarousel = '1';
        var total   = steps.length;
        var current = 0;

        /* ── Hide Frappe's original body ──────────── */
        var frappe_body = box.querySelector('.widget-body');
        if (frappe_body) frappe_body.style.display = 'none';

        /* ════════════════════════════════════════════
           ROOT  — horizontal split
           [ LEFT: carousel + nav ]  |  [ RIGHT: preview ]
        ═════════════════════════════════════════════ */
        var root = document.createElement('div');
        root.style.cssText = 'display:flex;gap:0;margin-top:16px;align-items:stretch;';
        box.appendChild(root);

        /* ── LEFT PANEL ─────────────────────────── */
        var left = document.createElement('div');
        left.style.cssText = 'display:flex;flex-direction:column;gap:12px;flex:0 0 42%;min-width:0;padding-right:24px;border-right:1px solid rgba(255,255,255,0.2);';
        root.appendChild(left);

        /* Progress bar */
        var prog_wrap = document.createElement('div');
        prog_wrap.style.cssText = 'height:4px;background:rgba(255,255,255,0.18);border-radius:2px;overflow:hidden;';
        var prog_fill = document.createElement('div');
        prog_fill.style.cssText = 'height:100%;background:#fff;border-radius:2px;width:0%;transition:width 0.4s ease;';
        prog_wrap.appendChild(prog_fill);
        left.appendChild(prog_wrap);

        /* Clip window */
        var clip = document.createElement('div');
        clip.style.cssText = 'overflow:hidden;width:100%;border-radius:12px;';
        var track = document.createElement('div');
        track.style.cssText = 'display:flex;flex-direction:row;transition:transform 0.38s cubic-bezier(0.4,0,0.2,1);';
        clip.appendChild(track);
        left.appendChild(clip);

        /* Cards */
        var cards = steps.map(function (s, i) {
            var title    = (s.querySelector('.step-text') || {}).textContent || ('Step ' + (i + 1));
            var complete = s.classList.contains('complete');
            var skipped  = s.classList.contains('skipped');

            var card = document.createElement('div');
            card.style.cssText = 'flex:0 0 100%;display:flex;align-items:center;gap:12px;background:rgba(255,255,255,0.14);padding:16px 18px;box-sizing:border-box;cursor:pointer;transition:background 0.2s;';

            var badge = document.createElement('span');
            badge.style.cssText = 'display:flex;align-items:center;justify-content:center;flex-shrink:0;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,0.24);color:#fff;font-size:0.88rem;font-weight:700;';
            badge.textContent = complete ? '✓' : (i + 1);

            var lbl = document.createElement('span');
            lbl.style.cssText = 'color:#fff;font-size:0.97rem;font-weight:600;flex:1;line-height:1.3;' + ((complete || skipped) ? 'opacity:0.5;text-decoration:line-through;' : '');
            lbl.textContent = title.trim();

            card.appendChild(badge);
            card.appendChild(lbl);

            card.addEventListener('click', function () {
                s.click();
                go_to(i);
            });

            track.appendChild(card);
            return { el: card, badge: badge, lbl: lbl };
        });

        /* Nav row: ← dots  1/3  → */
        var nav = document.createElement('div');
        nav.style.cssText = 'display:flex;align-items:center;gap:8px;';

        var prev_btn = document.createElement('button');
        prev_btn.innerHTML = '&#8592;';
        prev_btn.style.cssText = BTN;

        var next_btn = document.createElement('button');
        next_btn.innerHTML = '&#8594;';
        next_btn.style.cssText = BTN;

        var dots_wrap = document.createElement('div');
        dots_wrap.style.cssText = 'display:flex;gap:6px;align-items:center;flex:1;';
        var dots = steps.map(function (_, i) {
            var d = document.createElement('button');
            d.style.cssText = DOT_OFF;
            d.addEventListener('click', function () { go_to(i); });
            dots_wrap.appendChild(d);
            return d;
        });

        var counter = document.createElement('span');
        counter.style.cssText = 'color:rgba(255,255,255,0.55);font-size:0.76rem;font-weight:500;white-space:nowrap;';

        nav.appendChild(prev_btn);
        nav.appendChild(dots_wrap);
        nav.appendChild(counter);
        nav.appendChild(next_btn);
        left.appendChild(nav);

        /* ── RIGHT PANEL — preview ──────────────── */
        var right = document.createElement('div');
        right.style.cssText = 'flex:1;min-width:0;padding-left:28px;display:flex;flex-direction:column;justify-content:center;';
        root.appendChild(right);

        function sync_preview() {
            var fp = box.querySelector('.onboarding-step-preview');
            if (!fp) return;
            right.innerHTML = '';

            var body_src   = fp.querySelector('.onboarding-step-body');
            var footer_src = fp.querySelector('.onboarding-step-footer');

            if (body_src) {
                var bc = body_src.cloneNode(true);
                /* Title */
                bc.querySelectorAll('h1,h2,h3,h4').forEach(function (h) {
                    h.style.cssText = 'color:#fff;font-weight:700;margin-bottom:10px;';
                });
                /* Body text */
                bc.querySelectorAll('p,li,span').forEach(function (el) {
                    el.style.color = 'rgba(255,255,255,0.78)';
                });
                bc.querySelectorAll('a').forEach(function (a) {
                    a.style.color = 'rgba(255,255,255,0.7)';
                });
                right.appendChild(bc);
            }

            if (footer_src) {
                var fc     = footer_src.cloneNode(true);
                var orig   = Array.from(footer_src.querySelectorAll('button,.btn,[role="button"]'));
                var cloned = Array.from(fc.querySelectorAll('button,.btn,[role="button"]'));
                cloned.forEach(function (cb, i) {
                    var is_primary = orig[i] && orig[i].classList.contains('btn-primary');
                    cb.style.cssText = is_primary
                        ? 'background:#fff;color:#065084;border:none;border-radius:8px;font-weight:600;padding:9px 24px;cursor:pointer;margin-top:16px;display:inline-block;transition:transform 0.15s;'
                        : 'background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:8px 16px;cursor:pointer;margin-top:16px;margin-left:8px;display:inline-block;';
                    cb.addEventListener('click', function (e) {
                        e.preventDefault();
                        if (orig[i]) orig[i].click();
                    });
                });
                right.appendChild(fc);
            }
        }

        var frappe_preview = box.querySelector('.onboarding-step-preview');
        if (frappe_preview) {
            new MutationObserver(sync_preview).observe(frappe_preview, { childList: true, subtree: true });
        }

        /* ── go_to ─────────────────────────────── */
        function go_to(index) {
            if (index < 0 || index >= total) return;
            current = index;
            track.style.transform = 'translateX(-' + (current * 100) + '%)';
            steps[current].click();
            setTimeout(sync_preview, 80);
            refresh_ui();
        }

        /* ── refresh_ui ────────────────────────── */
        function done_count() {
            return steps.filter(function (s) {
                return s.classList.contains('complete') || s.classList.contains('skipped');
            }).length;
        }

        function refresh_ui() {
            prog_fill.style.width = Math.round((done_count() / total) * 100) + '%';
            counter.textContent   = (current + 1) + ' / ' + total;

            dots.forEach(function (d, i) {
                d.style.cssText = (i === current) ? DOT_ON
                    : (steps[i].classList.contains('complete') || steps[i].classList.contains('skipped')) ? DOT_DONE
                    : DOT_OFF;
                d.onclick = function () { go_to(i); };
            });

            cards.forEach(function (c, i) {
                var active   = (i === current);
                var complete = steps[i].classList.contains('complete');
                var skipped  = steps[i].classList.contains('skipped');
                c.el.style.background = active ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.14)';
                c.badge.textContent   = complete ? '✓' : (i + 1);
                c.badge.style.background = complete ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.24)';
                c.lbl.style.opacity   = (complete || skipped) ? '0.5' : '1';
                c.lbl.style.textDecoration = (complete || skipped) ? 'line-through' : 'none';
            });

            prev_btn.style.opacity = current === 0 ? '0.25' : '1';
            next_btn.style.opacity = current === total - 1 ? '0.25' : '1';
        }

        prev_btn.addEventListener('click', function () { if (current > 0) go_to(current - 1); });
        next_btn.addEventListener('click', function () { if (current < total - 1) go_to(current + 1); });

        /* Frappe auto-advance sync */
        var class_obs = new MutationObserver(function () {
            var ai = steps.findIndex(function (s) { return s.classList.contains('active'); });
            if (ai !== -1 && ai !== current) {
                current = ai;
                track.style.transform = 'translateX(-' + (current * 100) + '%)';
            }
            refresh_ui();
            setTimeout(sync_preview, 80);
        });
        steps.forEach(function (s) {
            class_obs.observe(s, { attributes: true, attributeFilter: ['class'] });
        });

        /* Init */
        var first = steps.findIndex(function (s) {
            return !s.classList.contains('complete') && !s.classList.contains('skipped');
        });
        go_to(first === -1 ? 0 : first);
    }

    function scan() {
        document.querySelectorAll('.onboarding-widget-box').forEach(function (box) {
            if (box.querySelector('.onboarding-steps-wrapper .onboarding-step')) {
                init_carousel(box);
            }
        });
    }

    new MutationObserver(function (ml) {
        ml.forEach(function (m) { if (m.addedNodes.length) scan(); });
    }).observe(document.body, { childList: true, subtree: true });

    $(document).on('page-change', function () { setTimeout(scan, 800); });
    setTimeout(scan, 1200);
})();

/* ── Warehouse: re-enable Is Group on new documents ────
   Upstream warehouse.js unconditionally calls
   frm.toggle_enable(["is_group","company"], false) in refresh,
   which disables the field even on unsaved new docs.
   We run after the upstream handler and undo that for new docs. */
frappe.ui.form.on("Warehouse", {
    refresh: function (frm) {
        if (frm.is_new()) {
            frm.toggle_enable("is_group", true);
        }
    }
});

/* ═══════════════════════════════════════════════════════════════
   WMS DATATABLE — Common paginator for ALL list views
   Replaces Frappe's [20][100][500][2500] / Load More with:
     • Page sizes : [5] [20] [100] [500] [All]  (default = 5)
     • Navigation : [‹ Prev]  Page N of M  [Next ›]
   Patches frappe.views.BaseList.prototype so every list
   (main lists, sub-lists, report lists) inherits it.
═══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    var SIZES       = [5, 20, 100, 500];
    var DEFAULT_SZ  = 20;

    function patch_base_list() {
        if (!frappe || !frappe.views || !frappe.views.BaseList) { return; }

        var proto          = frappe.views.BaseList.prototype;
        var _orig_prepare  = proto.prepare_data;
        var _orig_toggle   = proto.toggle_result_area;

        /* ── setup_paging_area ───────────────────────────────────────── */
        proto.setup_paging_area = function () {
            var me = this;

            /* State */
            me._wms_page    = 0;          /* 0-based current page index */
            me._wms_sz      = DEFAULT_SZ; /* active page size           */
            me._wms_all     = false;      /* "All" mode active          */
            me._wms_replace = false;      /* replace (not append) flag  */

            /* Set page_length before first refresh() runs */
            me.page_length = DEFAULT_SZ;
            me.start       = 0;

            /* Build size-button HTML */
            var sz_btns = SIZES.map(function (v) {
                return '<button type="button" class="btn btn-default btn-sm btn-wms-sz' +
                    (v === DEFAULT_SZ ? ' btn-info' : '') +
                    '" data-value="' + v + '">' + v + '</button>';
            }).join(''); /* DEFAULT_SZ = 20, so [20] starts highlighted */

            me.$paging_area = $([
                '<div class="list-paging-area level wms-paging-area">',
                  '<div class="level-left">',
                    '<div class="btn-group wms-sz-group">' + sz_btns + '</div>',
                    '<button type="button" class="btn btn-default btn-sm btn-wms-all">All</button>',
                  '</div>',
                  '<div class="level-right wms-page-nav">',
                    '<button class="btn btn-default btn-sm btn-wms-prev" disabled>&#8249;</button>',
                    '<span class="wms-pg-info text-muted">Page 1</span>',
                    '<button class="btn btn-default btn-sm btn-wms-next" disabled>&#8250;</button>',
                  '</div>',
                '</div>'
            ].join('')).hide();

            me.$frappe_list.append(me.$paging_area);

            /* Page-size buttons */
            me.$paging_area.on('click', '.btn-wms-sz', function () {
                var v = parseInt($(this).data('value'), 10);
                me.$paging_area.find('.btn-wms-sz, .btn-wms-all').removeClass('btn-info');
                $(this).addClass('btn-info');
                me._wms_all     = false;
                me._wms_sz      = v;
                me._wms_page    = 0;
                me._wms_replace = true;
                me.page_length  = v;
                me.start        = 0;
                me.refresh();
            });

            /* All button — fetch up to 99 999 records */
            me.$paging_area.on('click', '.btn-wms-all', function () {
                me.$paging_area.find('.btn-wms-sz, .btn-wms-all').removeClass('btn-info');
                $(this).addClass('btn-info');
                me._wms_all     = true;
                me._wms_page    = 0;
                me._wms_replace = true;
                me.page_length  = 99999;
                me.start        = 0;
                me.refresh();
            });

            /* Prev button */
            me.$paging_area.on('click', '.btn-wms-prev', function () {
                if (me._wms_page <= 0) { return; }
                me._wms_page--;
                me.start        = me._wms_page * me._wms_sz;
                me.page_length  = me._wms_sz;
                me._wms_replace = true;
                me.refresh();
            });

            /* Next button */
            me.$paging_area.on('click', '.btn-wms-next', function () {
                me._wms_page++;
                me.start        = me._wms_page * me._wms_sz;
                me.page_length  = me._wms_sz;
                me._wms_replace = true;
                me.refresh();
            });
        };

        /* ── prepare_data — replace page instead of appending ───────── */
        proto.prepare_data = function (r) {
            if (this._wms_replace) {
                this._wms_replace = false;
                var data = r.message || {};
                Object.assign(frappe.boot.user_info, data.user_info || {});
                delete data.user_info;
                data = !Array.isArray(data)
                    ? frappe.utils.dict(data.keys, data.values)
                    : data;
                this.data = data.uniqBy(function (d) { return d.name; });
            } else {
                _orig_prepare.call(this, r);
            }
        };

        /* ── toggle_result_area — keep Prev / Next state current ─────── */
        proto.toggle_result_area = function () {
            this.$result.toggle(this.data.length > 0);
            this.$paging_area.toggle(this.data.length > 0);
            this.$no_result.toggle(this.data.length === 0);

            if (!this.$paging_area || this._wms_page === undefined) { return; }

            var $prev = this.$paging_area.find('.btn-wms-prev');
            var $next = this.$paging_area.find('.btn-wms-next');
            var $info = this.$paging_area.find('.wms-pg-info');

            /* All mode — hide nav, show count */
            if (this._wms_all) {
                $prev.hide();
                $next.hide();
                $info.text('All (' + this.data.length + ')');
                return;
            }

            $prev.show().prop('disabled', this._wms_page === 0);

            /* Next is enabled when the returned batch is full —
               meaning there are likely more records on the next page */
            var has_more = this.data.length >= this._wms_sz;
            $next.show().prop('disabled', !has_more);

            /* Page label — include total pages when count is known */
            var page_num = (this._wms_page || 0) + 1;
            var label    = 'Page ' + page_num;
            if (this.total_count && this._wms_sz > 0) {
                var total_pages = Math.ceil(this.total_count / this._wms_sz);
                label = 'Page ' + page_num + ' of ' + total_pages;
            }
            $info.text(label);
        };
    }

    /* Patch immediately if BaseList is ready, else wait for frappe_ready */
    if (typeof frappe !== 'undefined' &&
            frappe.views && frappe.views.BaseList) {
        patch_base_list();
    } else {
        $(document).on('frappe_ready', patch_base_list);
        setTimeout(patch_base_list, 1500);
    }
})();
