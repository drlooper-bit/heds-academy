/* HEDS page sections. Groups a root into short sections at [data-slide] markers and lays them out as one
   vertical scroll. There are no Back and Next bars. Old slide links (#tab/3, #2, or an id) scroll to the section. */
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
  // Height of a header that stays stuck at the top of the window, or 0 when it scrolls away.
  function stuckHeader() {
    var hdr = document.querySelector('.site-header-group');
    if (!hdr) return 0;
    var pos = window.getComputedStyle(hdr).position;
    if (pos !== 'sticky' && pos !== 'fixed') return 0;
    var r = hdr.getBoundingClientRect();
    return (r.top <= 1 && r.bottom > 0) ? r.bottom : 0;
  }
  function headerOffset() { return stuckHeader() + 8; }
  // Scroll so el sits just below any stuck header. A second pass corrects for a header that sticks only after the jump.
  function scrollToEl(el, smooth) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    var extra = stuckHeader();
    if (extra) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - extra - 8), behavior: 'instant' });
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
    var self = this;
    this.slides = groups.map(function (g, k) {
      var s = document.createElement('div'); s.className = 'slide flow-sec'; s.setAttribute('data-slide-index', k + 1);
      g.nodes[0].parentNode.insertBefore(s, g.nodes[0]);
      g.nodes.forEach(function (n) { s.appendChild(n); });
      return s;
    });
    this.titles = groups.map(function (g) { return g.title; });
    this.root.classList.add('slides-on', 'flow-on');
  };
  // Records the current section. Scrolling is separate so a tab can open at its top.
  Engine.prototype.show = function (n) {
    if (!this.built) return;
    this.i = Math.max(0, Math.min(this.slides.length - 1, n));
  };
  Engine.prototype.scrollToSlide = function (n, smooth) {
    if (!this.built) return;
    this.show(n);
    scrollToEl(this.slides[this.i], smooth);
  };
  Engine.prototype.go = function (n, user) {
    if (!this.built || n < 0 || n >= this.slides.length) return;
    var prev = this.i;
    this.scrollToSlide(n, !!user);
    if (this.opts.onChange && n !== prev) this.opts.onChange(this, n);
  };
  Engine.prototype.indexOfEl = function (el) {
    if (!el || !this.built) return -1;
    for (var k = 0; k < this.slides.length; k++) if (this.slides[k] === el || this.slides[k].contains(el)) return k;
    return -1;
  };
  window.hedsSlides = {
    init: function (root, opts) {
      var e = new Engine(root, opts); engines.push(e); e.build(); return e;
    },
    forRoot: function (root) { for (var k = 0; k < engines.length; k++) if (engines[k].root === root) return engines[k]; return null; },
    engines: engines,
    headerOffset: headerOffset,
    scrollToEl: scrollToEl,
    bootStandalone: function (root, opts) {
      opts = opts || {};
      var eng = this.init(root, { onChange: opts.onChange });
      function fromHash() {
        if (!eng || !eng.built) return;
        var h = (location.hash || '').replace(/^#/, '');
        if (!h) return;
        if (/^\d+$/.test(h)) { eng.scrollToSlide(parseInt(h, 10) - 1); return; }
        var el = document.getElementById(h);
        if (el) scrollToEl(el, false);
      }
      setTimeout(fromHash, 60);
      window.addEventListener('hashchange', fromHash);
      return eng;
    }
  };
})();
