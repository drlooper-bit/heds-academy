/* HEDS slide navigation. Splits a root into slides at [data-slide] markers, with Back and Next,
   a step indicator, keyboard arrows, touch swipe and a hash deep link. No markers or no JS: the page stays stacked. */
(function () {
  var engines = [];
  function units(root) {
    var out = [];
    (function walk(el) {
      Array.prototype.forEach.call(el.childNodes, function (n) {
        if (n.nodeType !== 1) return;
        if (!n.hasAttribute('data-slide') && (n.hasAttribute('data-clone') || (n.style && n.style.display === 'contents'))) { walk(n); return; }
        out.push(n);
      });
    })(root);
    return out;
  }
  function Engine(root, opts) {
    this.root = root; this.opts = opts || {}; this.i = 0; this.built = false;
  }
  Engine.prototype.build = function () {
    if (this.built) return;
    var u = units(this.root), groups = [], cur = null;
    u.forEach(function (n) {
      if (n.hasAttribute('data-slides-skip')) return;
      var empty = cur && cur.nodes.every(function (x) { return x.tagName === 'SPAN' && !x.textContent.trim() && !x.children.length; });
      if (n.hasAttribute('data-slide') && empty) { cur.title = n.getAttribute('data-slide'); cur.nodes.push(n); return; }
      if (n.hasAttribute('data-slide') || !cur) { cur = { title: n.getAttribute('data-slide') || 'Overview', nodes: [] }; groups.push(cur); }
      cur.nodes.push(n);
    });
    if (groups.length < 2) return;
    this.built = true;
    var self = this, root = this.root;
    var vp = document.createElement('div'); vp.className = 'slides-viewport';
    var tr = document.createElement('div'); tr.className = 'slides-track';
    this.slides = groups.map(function (g, k) {
      var s = document.createElement('div'); s.className = 'slide'; s.setAttribute('data-slide-index', k + 1);
      s.setAttribute('role', 'group'); s.setAttribute('aria-label', g.title);
      tr.appendChild(s); return s;
    });
    groups.forEach(function (g, k) { g.nodes.forEach(function (n) { self.slides[k].appendChild(n); }); });
    this.titles = groups.map(function (g) { return g.title; });
    vp.appendChild(tr);
    function makeBar(pos) {
      var bar = document.createElement('div'); bar.className = 'slides-bar slides-bar-' + pos; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Page steps (' + pos + ')');
      bar.innerHTML = '<button type="button" class="slides-back">Back</button><div class="slides-status"' + (pos === 'top' ? ' aria-live="polite"' : '') + '><b></b><span></span><div class="slides-dots"></div></div><button type="button" class="slides-next">Next</button>';
      var dots = bar.querySelector('.slides-dots');
      self.titles.forEach(function () { dots.appendChild(document.createElement('i')); });
      bar.querySelector('.slides-back').onclick = function () { self.go(self.i - 1, true); };
      bar.querySelector('.slides-next').onclick = function () { self.go(self.i + 1, true); };
      return bar;
    }
    this.vp = vp; this.tr = tr;
    this.bars = [makeBar('top'), makeBar('bottom')];
    // Insert before the first remaining non-slide child that should follow (footer etc.): append at the end of root.
    root.appendChild(this.bars[0]); root.appendChild(vp); root.appendChild(this.bars[1]);
    root.classList.add('slides-on');
    var sx = 0, sy = 0, ok = false;
    vp.addEventListener('touchstart', function (e) {
      ok = !e.target.closest('.table-container, table, input, select, textarea, [type=range], .no-swipe');
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    vp.addEventListener('touchend', function (e) {
      if (!ok) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) self.go(self.i + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { self.fit(); });
      this.slides.forEach(function (s) { ro.observe(s); });
    }
    this.show(0, true);
  };
  Engine.prototype.fit = function () {
    if (!this.built) return;
    var h = this.slides[this.i].offsetHeight;
    if (h) this.vp.style.height = h + 'px';
  };
  Engine.prototype.prefersReduce = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  Engine.prototype.show = function (n, instant) {
    var self = this;
    var prev = this.i;
    if (this.prefersReduce()) instant = true;
    this.slides[n].classList.remove('slide-off');
    if (!instant && prev !== n) this.slides[prev].classList.remove('slide-off');
    this.slides.forEach(function (s, k) {
      var on = k === n;
      if (on) { s.removeAttribute('inert'); s.setAttribute('aria-hidden', 'false'); }
      else { s.setAttribute('inert', ''); s.setAttribute('aria-hidden', 'true'); }
    });
    clearTimeout(this.t);
    if (instant) {
      this.tr.style.transition = 'none';
      this.slides.forEach(function (s) { s.style.transition = 'none'; s.style.opacity = ''; });
      this.tr.style.transform = 'translateX(-' + (n * 100) + '%)';
      void this.tr.offsetWidth;
      this.tr.style.transition = '';
      this.slides.forEach(function (s) { s.style.transition = ''; });
      this.i = n;
      this.slides.forEach(function (s, k) { if (k !== n) s.classList.add('slide-off'); });
      this.fit();
    } else {
      var incoming = this.slides[n], outgoing = this.slides[prev];
      incoming.style.transition = 'none';
      incoming.style.opacity = '0';
      if (outgoing && outgoing !== incoming) {
        outgoing.style.transition = 'none';
        outgoing.style.opacity = '1';
      }
      void this.tr.offsetWidth;
      incoming.style.transition = 'opacity .35s ease';
      if (outgoing && outgoing !== incoming) outgoing.style.transition = 'opacity .35s ease';
      this.tr.style.transition = 'transform .35s ease';
      this.tr.style.transform = 'translateX(-' + (n * 100) + '%)';
      incoming.style.opacity = '1';
      if (outgoing && outgoing !== incoming) outgoing.style.opacity = '0';
      this.i = n;
      this.fit();
      this.t = setTimeout(function () {
        self.slides.forEach(function (s, k) {
          s.style.opacity = '';
          s.style.transition = '';
          if (k !== self.i) s.classList.add('slide-off');
        });
        self.fit();
      }, 350);
    }
    var self2 = this;
    this.bars.forEach(function (bar) {
      bar.querySelector('.slides-status b').textContent = self2.titles[n];
      bar.querySelector('.slides-status span').textContent = (n + 1) + ' of ' + self2.slides.length;
      bar.querySelector('.slides-back').disabled = n === 0;
      bar.querySelector('.slides-next').disabled = n === self2.slides.length - 1;
      Array.prototype.forEach.call(bar.querySelectorAll('.slides-dots i'), function (d, k) { d.className = k === n ? 'on' : ''; });
    });
  };
  Engine.prototype.go = function (n, user) {
    if (!this.built || n < 0 || n >= this.slides.length) return;
    var prev = this.i;
    this.slides[n].classList.remove('slide-off');
    this.show(n, false);
    if (user) {
      var top = this.root.getBoundingClientRect().top + window.pageYOffset;
      var hdr = document.querySelector('.site-header-group');
      window.scrollTo({ top: Math.max(0, top - (hdr ? hdr.offsetHeight : 0) - 8), behavior: 'smooth' });
    }
    if (this.opts.onChange && n !== prev) this.opts.onChange(this, n);
  };
  Engine.prototype.indexOfEl = function (el) {
    for (var k = 0; k < this.slides.length; k++) if (this.slides[k].contains(el)) return k;
    return -1;
  };
  function active() {
    for (var k = 0; k < engines.length; k++) {
      var e = engines[k];
      if (e.built && e.root.offsetParent !== null) return e;
    }
    return null;
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    var t = ev.target;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || (t && t.isContentEditable)) return;
    var e = active(); if (!e) return;
    e.go(e.i + (ev.key === 'ArrowRight' ? 1 : -1), true);
  });
  window.hedsSlides = {
    init: function (root, opts) {
      var e = new Engine(root, opts); engines.push(e); e.build(); return e;
    },
    forRoot: function (root) { for (var k = 0; k < engines.length; k++) if (engines[k].root === root) return engines[k]; return null; },
    engines: engines
  };
})();
