/* HEDS quote form. Sends the request on the page to the HEDS Google Form, then shows a thank-you.
   No mail program is needed. Quote form on quote.html (form.quote-form).
   Short contact form on contact.html (form.contact-form), sent through the same Google Form. */
(function () {
  'use strict';
  var GFORM = 'https://docs.google.com/forms/d/e/1FAIpQLScPCb8GgApY22VvkqBPgJkSG4VDWZYXaAfI-SuHNkSpPyMV6A/formResponse';
  var F = {
    name: 'entry.1641681717',
    company: 'entry.1820757238',
    email: 'entry.135616999',
    phone: 'entry.143862841',
    need: 'entry.1059783813',
    message: 'entry.1858496444'
  };
  // The Google Form "What do you need?" question has fixed choices, so each topic maps to the closest one.
  // The exact topic always goes at the top of the message.
  var NEED = { oha: 'Ask about the Operational Health Check', training: 'Ask about training', 'follow-up-coaching': 'Ask about training' };
  var NEED_DEFAULT = 'Something else';
  var ALIAS = {
    oha: 'oha', analysis: 'oha', 'analysis-rental': 'oha', 'analysis-cta': 'oha', ohc: 'oha', review: 'oha',
    'operational-health-analysis': 'oha', 'health-analysis': 'oha',
    pilot: 'pilot', '90-day-pilot': 'pilot',
    audit: 'onsite-audit', 'onsite-audit': 'onsite-audit',
    'single-location-audit': 'single-location-audit', 'full-branch-audit': 'full-branch-audit', 'multi-branch-audit': 'multi-branch-audit',
    'acquisition-due-diligence': 'acquisition-due-diligence', diligence: 'acquisition-due-diligence',
    'fractional-executive': 'fractional-executive', seats: 'fractional-executive', fractional: 'fractional-executive',
    fleet: 'fleet', 'fleet-owners': 'fleet',
    training: 'training', 'follow-up-coaching': 'follow-up-coaching', followup: 'follow-up-coaching',
    other: 'other'
  };

  function param(name) {
    try { return (new URLSearchParams(window.location.search).get(name) || '').trim(); } catch (e) { return ''; }
  }
  function $(form, sel) { return form.querySelector(sel); }
  function val(form, name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; }

  function showHelp(form) {
    var sel = form.elements.topic, help = $(form, '.topic-help');
    if (!sel || !help) return;
    var opt = sel.options[sel.selectedIndex];
    help.textContent = (opt && opt.getAttribute('data-help')) || '';
  }

  function preselect(form) {
    var sel = form.elements.topic;
    var raw = param('topic').toLowerCase().replace(/\s+/g, '-');
    var id = Object.prototype.hasOwnProperty.call(ALIAS, raw) ? ALIAS[raw] : raw;
    if (sel && id) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === id) { sel.value = id; break; }
      }
    }
    var msg = param('msg');
    if (msg && form.elements.message && !form.elements.message.value) form.elements.message.value = msg;
    showHelp(form);
  }

  function contactThanks(form) {
    var box = document.createElement('div');
    box.className = 'quote-thanks';
    box.setAttribute('role', 'status');
    box.setAttribute('tabindex', '-1');
    var h = document.createElement('h3');
    h.textContent = 'Thank you. Your message was sent to HEDS.';
    var p = document.createElement('p');
    p.innerHTML = 'HEDS will reply by email. If it is urgent, call <a href="tel:3527245603">(352) 724-5603</a>.';
    box.appendChild(h); box.appendChild(p);
    form.parentNode.replaceChild(box, form);
    box.focus({ preventScroll: true });
    if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
  }

  function onContactSubmit(ev) {
    ev.preventDefault();
    var form = ev.currentTarget;
    var err = $(form, '.q-error'); if (err) err.textContent = '';
    if (!form.reportValidity()) return;
    var name = val(form, 'name'), email = val(form, 'email'), msg = val(form, 'message');
    if (!name || !email || !msg) return;
    var body = new URLSearchParams();
    body.append(F.name, name);
    body.append(F.company, 'Not given');
    body.append(F.email, email);
    body.append(F.phone, '');
    body.append(F.need, NEED_DEFAULT);
    body.append(F.message, 'Contact message\nSent from: ' + window.location.pathname + '\n\n' + msg);
    var btn = $(form, '.q-submit');
    btn.disabled = true;
    btn.textContent = 'Sending';
    var done = false;
    function ok() { if (!done) { done = true; contactThanks(form); } }
    function bad() {
      if (done) return; done = true;
      btn.disabled = false; btn.textContent = 'Send message';
      if (err) err.textContent = 'The message did not send. Check your connection and try again, or call (352) 724-5603.';
    }
    try { fetch(GFORM, { method: 'POST', mode: 'no-cors', body: body }).then(ok, bad); } catch (e) { bad(); }
  }

  function thanks(form, label) {
    var box = document.createElement('div');
    box.className = 'quote-thanks';
    box.setAttribute('role', 'status');
    box.setAttribute('tabindex', '-1');
    var h = document.createElement('h3');
    h.textContent = 'Thank you. Your request was sent to HEDS.';
    var p = document.createElement('p');
    p.textContent = 'Topic: ' + label + '. HEDS will reply by email or phone to agree the scope and send your quote.';
    var p2 = document.createElement('p');
    p2.innerHTML = 'If it is urgent, call <a href="tel:3527245603">(352) 724-5603</a>.';
    box.appendChild(h); box.appendChild(p); box.appendChild(p2);
    form.parentNode.replaceChild(box, form);
    box.focus({ preventScroll: true });
    if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
  }

  function fail(form, btn) {
    btn.disabled = false;
    btn.textContent = 'Send quote request';
    var e = $(form, '.q-error');
    if (e) e.textContent = 'The request did not send. Check your connection and try again, or call (352) 724-5603.';
  }

  function onSubmit(ev) {
    ev.preventDefault();
    var form = ev.currentTarget;
    var err = $(form, '.q-error'); if (err) err.textContent = '';
    if (!form.reportValidity()) return;
    var name = val(form, 'name'), email = val(form, 'email'), topic = val(form, 'topic');
    if (!name || !email || !topic) return;
    var sel = form.elements.topic;
    var label = sel.options[sel.selectedIndex].getAttribute('data-label') || sel.options[sel.selectedIndex].text;
    var msg = val(form, 'message');
    var startDate = val(form, 'start_date'), finishDate = val(form, 'finish_date');
    var dates = '';
    if (startDate) dates += '\nPlanned start date: ' + startDate;
    if (finishDate) dates += '\nPlanned finish date: ' + finishDate;
    var body = new URLSearchParams();
    body.append(F.name, name);
    body.append(F.company, val(form, 'company') || 'Not given');
    body.append(F.email, email);
    body.append(F.phone, val(form, 'phone'));
    body.append(F.need, NEED[topic] || NEED_DEFAULT);
    body.append(F.message, 'Quote request topic: ' + label + '\nSent from: ' + window.location.pathname + dates + '\n\n' + (msg || 'No message.'));
    var btn = $(form, '.q-submit');
    btn.disabled = true;
    btn.textContent = 'Sending';
    var done = false;
    function ok() { if (!done) { done = true; thanks(form, label); } }
    try {
      fetch(GFORM, { method: 'POST', mode: 'no-cors', body: body }).then(ok, function () { if (!done) { done = true; fail(form, btn); } });
    } catch (e) { fail(form, btn); }
  }

  function start() {
    var forms = document.querySelectorAll('form.quote-form');
    for (var i = 0; i < forms.length; i++) {
      var form = forms[i];
      if (form.classList.contains('contact-form')) { form.addEventListener('submit', onContactSubmit); continue; }
      preselect(form);
      form.elements.topic.addEventListener('change', function (e) { showHelp(e.target.form); });
      var st = form.elements.start_date, fi = form.elements.finish_date;
      if (st && fi) st.addEventListener('change', function () { if (st.value) fi.min = st.value; else fi.removeAttribute('min'); });
      form.addEventListener('submit', onSubmit);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
