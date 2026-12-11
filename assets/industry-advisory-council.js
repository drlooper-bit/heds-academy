/* Renders the HEDS Industry Advisory Council from js/industry-advisory-council-data.js.
   Cards link to #advisor-<id>. The matching profile panel opens with CSS :target,
   so the back button works and every control is a normal link (keyboard accessible). */
(function () {
  'use strict';
  var data = window.HEDS_INDUSTRY_ADVISORY_COUNCIL || [];
  var grid = document.getElementById('iac-grid');
  var profiles = document.getElementById('iac-profiles');
  if (!grid || !profiles) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https?:\/\/|\/|#)/i.test(u) || /^[a-z0-9_.\/-]+(\.html?)?([#?][^\s]*)?$/i.test(u)) return u;
    return '';
  }
  function initials(name) {
    var clean = String(name || '').replace(/\[PLACEHOLDER\]/gi, '').trim();
    var parts = clean.split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    var s = parts[0].charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '');
    return s.toUpperCase();
  }
  function avatar(a) {
    var wrap = el('span', 'iac-avatar');
    wrap.setAttribute('aria-hidden', 'true');
    if (a.headshot) {
      var img = document.createElement('img');
      img.src = a.headshot;
      img.alt = '';
      img.loading = 'lazy';
      wrap.appendChild(img);
      return wrap;
    }
    var ini = initials(a.name);
    if (ini && !/placeholder/i.test(a.name)) {
      wrap.appendChild(el('span', 'iac-initials', ini));
    } else {
      // Neutral silhouette for placeholders and names with no letters.
      wrap.innerHTML = '<svg viewBox="0 0 64 64" focusable="false" aria-hidden="true"><circle cx="32" cy="24" r="12" fill="#94a3b8"/><path d="M10 58c2-13 11-20 22-20s20 7 22 20z" fill="#94a3b8"/></svg>';
    }
    return wrap;
  }
  function yearsText(a) {
    if (a.years === '' || a.years == null) return 'Years in the industry [PLACEHOLDER]';
    return a.years + (Number(a.years) === 1 ? ' year' : ' years') + ' in the industry';
  }
  function linkedin(a) {
    var u = safeUrl(a.linkedin);
    if (!u || u === '#') return null;
    var l = el('a', 'iac-linkedin', 'LinkedIn profile');
    l.href = u;
    l.target = '_blank';
    l.rel = 'noopener';
    var sr = el('span', 'sr-only', ' for ' + a.name + ' (opens in a new tab)');
    l.appendChild(sr);
    return l;
  }
  function meta(a) {
    var box = el('div', 'iac-meta');
    if (a.specialty) box.appendChild(el('span', 'iac-tag', a.specialty));
    box.appendChild(el('span', 'iac-years', yearsText(a)));
    if (a.showEmployer === true && a.employer) box.appendChild(el('span', 'iac-employer', a.employer));
    return box;
  }

  function card(a) {
    var li = el('li', 'iac-card');
    li.appendChild(avatar(a));
    var h = el('h3', 'iac-name');
    var link = el('a', 'iac-open', a.name);
    link.href = '#advisor-' + a.id;
    var sr = el('span', 'sr-only', ', view profile');
    link.appendChild(sr);
    h.appendChild(link);
    li.appendChild(h);
    li.appendChild(el('p', 'iac-title', a.title || ''));
    li.appendChild(meta(a));
    var more = el('span', 'iac-more', 'View profile');
    more.setAttribute('aria-hidden', 'true');
    li.appendChild(more);
    var ln = linkedin(a);
    if (ln) { ln.classList.add('iac-card-linkedin'); li.appendChild(ln); }
    return li;
  }

  function listPart(heading, items, emptyText, idPrefix) {
    var sec = el('div', 'iac-part');
    var h = el('h3', 'iac-part-title', heading);
    sec.appendChild(h);
    items = Array.isArray(items) ? items : [];
    if (!items.length) {
      sec.appendChild(el('p', 'iac-empty', emptyText));
      return sec;
    }
    var ul = el('ul', 'iac-list');
    items.forEach(function (it) {
      var li = el('li');
      var u = safeUrl(it.url);
      if (u) {
        var a = el('a', null, it.title || '');
        a.href = u;
        li.appendChild(a);
      } else {
        li.appendChild(document.createTextNode(it.title || ''));
      }
      if (it.role) li.appendChild(el('span', 'iac-role', ' (' + it.role + ')'));
      ul.appendChild(li);
    });
    sec.appendChild(ul);
    return sec;
  }

  function profile(a) {
    var s = el('section', 'iac-profile block');
    s.id = 'advisor-' + a.id;
    s.setAttribute('tabindex', '-1');
    s.setAttribute('aria-labelledby', 'advisor-' + a.id + '-name');
    var head = el('div', 'iac-profile-head');
    head.appendChild(avatar(a));
    var txt = el('div');
    var h = el('h2', 'iac-profile-name', a.name);
    h.id = 'advisor-' + a.id + '-name';
    txt.appendChild(h);
    txt.appendChild(el('p', 'iac-title', a.title || ''));
    txt.appendChild(meta(a));
    var ln = linkedin(a);
    if (ln) txt.appendChild(ln);
    head.appendChild(txt);
    s.appendChild(head);

    var bio = el('div', 'iac-part');
    bio.appendChild(el('h3', 'iac-part-title', 'Biography'));
    String(a.bio || '').split(/\n\s*\n/).forEach(function (p) {
      if (p.trim()) bio.appendChild(el('p', 'lead', p.trim()));
    });
    s.appendChild(bio);
    s.appendChild(listPart('Their Content', a.articles, 'No articles are listed yet.', 'a'));
    s.appendChild(listPart('Case Study Participation', a.caseStudies, 'No case studies are listed yet.', 'c'));

    var back = el('a', 'iac-back', 'Back to all Industry Advisors');
    back.href = '#advisors';
    s.appendChild(back);
    return s;
  }

  data.forEach(function (a) {
    if (!a || !a.id) return;
    grid.appendChild(card(a));
    profiles.appendChild(profile(a));
  });

  // Move keyboard focus to the opened profile, without adding a history entry.
  function focusTarget() {
    var id = (location.hash || '').slice(1);
    if (!/^advisor-/.test(id)) return;
    var t = document.getElementById(id);
    if (t) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
  }
  window.addEventListener('hashchange', focusTarget);
  if (document.readyState === 'complete') focusTarget();
  else window.addEventListener('load', focusTarget);
})();
