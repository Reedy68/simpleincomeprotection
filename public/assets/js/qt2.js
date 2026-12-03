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
    if (fill) { fill.style.setProperty('--qt-pct', (n / TOTAL * 100) + '%'); fill.setAttribute('aria-valuenow', String(n)); var pills = fill.children; for (var k = 0; k < pills.length; k++) pills[k].className = k < n ? 'on' : ''; }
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

  // employment: two tiles, Self-employed first; Employed is pre-selected as on the reference. The select stays in the form and carries the value; Continue is used as normal.
  function addTaps() {
    var sel = document.querySelector('select[name="employment_status"]');
    if (!sel || sel.getAttribute('data-qt')) return;
    sel.setAttribute('data-qt', '1');
    var box = document.createElement('div'); box.className = 'qt-tap'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Employment status');
    var opts = [].slice.call(sel.options).filter(function (o) { return o.value; });
    opts.sort(function (x, y) { return (y.value === 'self_employed') - (x.value === 'self_employed'); });
    function choose(o, b) {
      sel.value = o.value;
      if (window.jQuery) window.jQuery(sel).trigger('change'); else sel.dispatchEvent(new Event('change', { bubbles: true }));
      var all = box.querySelectorAll('button'); for (var j = 0; j < all.length; j++) { all[j].classList.toggle('on', all[j] === b); all[j].setAttribute('aria-pressed', all[j] === b ? 'true' : 'false'); }
    }
    var pre = null;
    opts.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.text; b.setAttribute('data-v', o.value);
      b.addEventListener('click', function () { choose(o, b); });
      box.appendChild(b); if (o.value === 'employed') pre = [o, b];
    });
    var ctl = sel.closest('.vmform-control');
    if (ctl && ctl.parentNode) ctl.parentNode.insertBefore(box, ctl);
    if (pre) choose(pre[0], pre[1]);
  }
  addTaps();
  new MutationObserver(addTaps).observe(document.body, { childList: true, subtree: true });
  setStep(1);
})();
