/* Reference-style test page (/quote-test/): the page's gate is step 1 of 6; the VM form's five steps are steps 2 to 6.
   It only watches and drives the form's own buttons and fields. It never sends or changes what is submitted. */
(function () {
  'use strict';
  var TOTAL = 6;
  var root = document.querySelector('.sip.qt');
  var gate = document.getElementById('qt-gate');
  var sec = document.getElementById('qt-formsec');
  var startBtn = document.getElementById('qt-start');
  var fill = document.getElementById('qt-fill');
  var txt = document.getElementById('qt-step');
  if (!root || !gate || !sec || !startBtn) return;

  function setStep(n) {
    if (txt) txt.textContent = 'Step ' + n + ' of ' + TOTAL;
    if (fill) fill.style.width = (n / TOTAL * 100) + '%';
    var bar = fill && fill.parentNode; if (bar) bar.setAttribute('aria-valuenow', String(n));
    for (var i = 1; i <= TOTAL; i++) root.classList.toggle('qt-s' + i, i === n);
  }
  function activeFormStep() {
    var a = document.querySelector('.vmform-step.vmform-step-active');
    if (!a) return null;
    var i = parseInt(a.getAttribute('data-vmform-step'), 10);
    return isNaN(i) ? null : i;
  }
  var started = false;
  function sync() { if (!started) return; var i = activeFormStep(); if (i !== null) setStep(i + 2); }

  startBtn.addEventListener('click', function () {
    started = true;
    gate.hidden = true; sec.hidden = false;
    sync();
    var first = sec.querySelector('select,input:not([type=hidden])');
    sec.scrollIntoView({ block: 'start' });
    if (first && first.type !== 'hidden' && first.offsetParent !== null) { try { first.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  });

  // watch the form's steps change
  var steps = document.querySelector('.vmform-steps');
  if (steps) new MutationObserver(sync).observe(steps, { attributes: true, subtree: true, attributeFilter: ['class'] });

  // employment: tap to move on (the select stays in the form and carries the value)
  function addTaps() {
    var sel = document.querySelector('select[name="employment_status"]');
    if (!sel || sel.getAttribute('data-qt')) return;
    sel.setAttribute('data-qt', '1');
    var box = document.createElement('div'); box.className = 'qt-tap'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Employment status');
    var opts = sel.options;
    for (var i = 0; i < opts.length; i++) (function (o) {
      if (!o.value) return;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.text; b.setAttribute('data-v', o.value);
      b.addEventListener('click', function () {
        sel.value = o.value;
        if (window.jQuery) window.jQuery(sel).trigger('change'); else sel.dispatchEvent(new Event('change', { bubbles: true }));
        var all = box.querySelectorAll('button'); for (var j = 0; j < all.length; j++) all[j].classList.toggle('on', all[j] === b);
        var next = document.querySelector('.vmform-actions .vmform-button-next, button[name="vmform_next"]');
        // the form's Continue button listens for mousedown, not click
        if (next) { if (window.jQuery) window.jQuery(next).trigger('mousedown'); else next.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); }
      });
      box.appendChild(b);
    })(opts[i]);
    var ctl = sel.closest('.vmform-control');
    if (ctl && ctl.parentNode) ctl.parentNode.insertBefore(box, ctl);
  }
  addTaps();
  new MutationObserver(addTaps).observe(document.body, { childList: true, subtree: true });
  setStep(1);
})();
