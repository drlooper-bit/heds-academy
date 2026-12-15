(function () {
  var URL = 'https://calendar.app.google/8R2rX7THVQffsytT8';

  function standardLink() {
    var a = document.createElement('a');
    a.className = 'cta-btn';
    a.setAttribute('href', URL);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
    // Keep "Discovery Call" on one line so the label wraps as "Book a / Discovery Call" on a phone.
    var lab = document.createElement('span');
    lab.appendChild(document.createTextNode('Book a '));
    var nb = document.createElement('span');
    nb.style.whiteSpace = 'nowrap';
    nb.textContent = 'Discovery Call';
    lab.appendChild(nb);
    a.appendChild(lab);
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
    // Beside the header: inside the sticky header group on the home page, otherwise at the top of the page.
    var grp = document.querySelector('.site-header-group');
    if (grp) { if (bar.parentNode !== grp) grp.appendChild(bar); }
    else if (bar.parentNode !== document.body) document.body.appendChild(bar);
  }

  function stripOthers() {
    var links = document.querySelectorAll('a[href*="calendar.app.google"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.closest && a.closest('[data-heds-book-bar]')) continue;
      // Preview branch only: keep the Book a Discovery Call button in the featured Fractional Executive card.
      if (a.classList && a.classList.contains('ff-book')) continue;
      // Keep an inline text link in a blog article body whose label is the URL itself (a cited link, not a second booking button).
      if (a.closest && a.closest('.article-body') && /^https?:\/\//.test((a.textContent || '').trim())) continue;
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
