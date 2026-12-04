/* Competitor-style test pages (/test-page-a/ and /test-page-b/).
   It only watches and drives the form's own buttons and fields; it never changes what is submitted.
   Page A: the form's six steps are the page's six steps.
   Page B: seven page steps; "gender" (before) and "company director" (between employment and smoker) are page-only
   questions with no field name, so nothing for them reaches the buyer. */
(function () {
  'use strict';
  var root = document.querySelector('.sip.tp');
  if (!root) return;
  var isB = root.classList.contains('tpb');
  var fill = document.getElementById('tp-fill');
  var txt = document.getElementById('tp-step');
  var backLink = document.getElementById('tp-back');
  var uiGender = document.getElementById('tp-ui-gender');
  var uiDirector = document.getElementById('tp-ui-director');
  var bar = fill && fill.parentNode;
  var TOTAL = isB ? 7 : 6;
  var PAGE_STEP_OF = isB ? [2, 4, 5, 6, 7] : [1, 2, 3, 4, 5, 6];

  function $(s) { return document.querySelector(s); }
  function vmIndex() {
    var a = $('.vmform-step.vmform-step-active');
    var i = a ? parseInt(a.getAttribute('data-vmform-step'), 10) : 0;
    return isNaN(i) ? 0 : i;
  }
  // the form's Continue button answers a full mouse sequence (a bare click() is ignored)
  function clickNext() {
    var b = $('.vmform-actions .vmform-button-next'); if (!b) return;
    ['mousedown', 'mouseup', 'click'].forEach(function (t) { b.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })); });
  }
  function clickBack() { var b = $('.vmform-actions .vmform-button-back'); if (b) b.click(); }
  function setSelect(sel, value) {
    sel.value = value;
    if (window.jQuery) window.jQuery(sel).trigger('change'); else sel.dispatchEvent(new Event('change', { bubbles: true }));
  }

  var mode = isB ? 'gender' : 'vm';   // B only: 'gender' | 'vm' | 'director'
  var directorDone = false;

  function pageStep() {
    if (isB && mode === 'gender') return 1;
    if (isB && mode === 'director') return 3;
    return PAGE_STEP_OF[vmIndex()] || 1;
  }
  function render() {
    var n = pageStep();
    if (txt) txt.textContent = 'Step ' + n + ' of ' + TOTAL;
    if (fill) fill.style.width = (n / TOTAL * 100).toFixed(2) + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(n));
    root.classList.toggle('tp-hideform', isB && mode !== 'vm');
    if (uiGender) uiGender.hidden = mode !== 'gender';
    if (uiDirector) uiDirector.hidden = mode !== 'director';
    if (backLink) backLink.hidden = n === 1;
    root.setAttribute('data-tp-step', String(n));
  }
  // The form focuses the first field of each new step, which opens the phone keyboard by itself. Take focus off unless the
  // person tapped that field, and bring the progress bar and question into view (the form's own scroll can overshoot).
  var lastTap = null;
  ['pointerdown', 'touchstart', 'mousedown'].forEach(function (t) { document.addEventListener(t, function (e) { lastTap = e.target; }, true); });
  var lastIdx = null;
  function onStepChange() {
    var prog = document.querySelector('.tp-prog');
    [60, 250, 600, 1000, 1500].forEach(function (ms) {
      setTimeout(function () {
        var a = document.activeElement;
        if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a !== lastTap && !(lastTap && a.contains && a.contains(lastTap))) a.blur();
        if (ms >= 250 && prog) { var top = prog.getBoundingClientRect().top; if (top < 0 || top > window.innerHeight * 0.4) window.scrollTo(0, Math.max(0, top + window.pageYOffset - 12)); }
      }, ms);
    });
  }
  function sync() {
    var i = vmIndex();
    if (lastIdx !== null && i !== lastIdx) onStepChange();
    lastIdx = i;
    if (isB && mode === 'vm' && vmIndex() === 1 && !directorDone) mode = 'director';
    render();
  }

  if (backLink) backLink.addEventListener('click', function (e) {
    e.preventDefault();
    if (!isB) { clickBack(); return; }
    if (mode === 'director') { directorDone = false; mode = 'vm'; render(); clickBack(); return; }
    if (mode === 'vm' && vmIndex() === 0) { mode = 'gender'; render(); return; }
    if (mode === 'vm' && vmIndex() === 1) { mode = 'director'; render(); return; }
    clickBack();
  });

  if (isB) {
    [].forEach.call(document.querySelectorAll('#tp-ui-gender .tp-tile'), function (b) {
      b.addEventListener('click', function () { mode = 'vm'; render(); });
    });
    [].forEach.call(document.querySelectorAll('#tp-ui-director .tp-tile'), function (b) {
      b.addEventListener('click', function () { directorDone = true; mode = 'vm'; render(); });
    });
  } else {
    // page-only questions on page A: nothing to wire (they have no field name and are not sent)
  }

  // tap tiles: employment on page B (the select stays in the form and carries the value), smoker on page B moves on by itself
  function addTiles() {
    var sel = document.querySelector('select[name="employment_status"]');
    if (!isB || !sel || sel.getAttribute('data-tp')) return;
    sel.setAttribute('data-tp', '1');
    var box = document.createElement('div'); box.className = 'tp-tiles tp-emp'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Employment Status');
    var opts = [].slice.call(sel.options).filter(function (o) { return o.value; });
    opts.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tp-tile'; b.setAttribute('data-v', o.value);
      var s = document.createElement('span'); s.textContent = o.text; b.appendChild(s);
      b.addEventListener('click', function () {
        setSelect(sel, o.value);
        [].forEach.call(box.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
        setTimeout(clickNext, 200);
      });
      box.appendChild(b);
    });
    var ctl = sel.closest('.vmform-control');
    if (ctl && ctl.parentNode) ctl.parentNode.insertBefore(box, ctl);
  }
  addTiles();
  document.addEventListener('click', function (e) {
    if (!isB) return;
    var item = e.target.closest && e.target.closest('.vmform-field-key-smoker .vmform-radio-item');
    if (item) setTimeout(clickNext, 250);
  });

  var steps = document.querySelector('.vmform-steps');
  function watch() {
    steps = document.querySelector('.vmform-steps');
    if (steps) new MutationObserver(sync).observe(steps, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }
  watch();
  new MutationObserver(function () { addTiles(); }).observe(document.body, { childList: true, subtree: true });
  render();
})();
