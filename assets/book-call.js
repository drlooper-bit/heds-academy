(function () {
  var URL = 'https://calendar.app.google/8R2rX7THVQffsytT8';
  var LABEL = 'Book a 30-minute call';

  function standardLink() {
    var a = document.createElement('a');
    a.className = 'cta-btn';
    a.setAttribute('href', URL);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
    a.appendChild(document.createTextNode(LABEL));
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = ' (opens in a new tab)';
    a.appendChild(sr);
    return a;
  }

  function ensureBar() {
    var bar = document.querySelector('[data-heds-book-bar]');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'heds-book-bar';
      bar.setAttribute('data-heds-book-bar', '');
      document.body.appendChild(bar);
    }
    bar.className = 'heds-book-bar';
    bar.setAttribute('data-heds-book-bar', '');
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    bar.appendChild(standardLink());
    if (bar.parentNode !== document.body) document.body.appendChild(bar);
  }

  function stripOthers() {
    var links = document.querySelectorAll('a[href*="calendar.app.google"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.closest && a.closest('[data-heds-book-bar]')) continue;
      var parent = a.parentNode;
      if (!parent) continue;
      var own = (a.textContent || '').replace(/\s*\(opens in a new tab\)\s*/gi, '').replace(/\s+/g, ' ').trim();
      var leftover = (parent.textContent || '').replace(a.textContent || '', '').replace(/\s+/g, ' ').trim();
      if (leftover) {
        parent.replaceChild(document.createTextNode(own), a);
      } else {
        parent.removeChild(a);
        if (parent !== document.body && parent.parentNode && !parent.querySelector('a, button, input, img, svg') && !(parent.textContent || '').trim()) {
          parent.parentNode.removeChild(parent);
        }
      }
    }
  }

  function run() {
    if (!document.body) return;
    ensureBar();
    stripOthers();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 0);
})();
