/* Competitor-style test pages (/test-page-a/ and /test-page-b/).
   It only watches and drives the form's own buttons and fields; it never changes what is submitted.
   The page's steps are the form's steps (A: 5, B: 4). Employment is two tap buttons that move on by themselves. */
(function () {
  'use strict';
  var root = document.querySelector('.sip.tp') || document.querySelector('[data-tp-home]');
  if (!root) return;
  var isB = root.classList.contains('tpb');   // the home card ([data-tp-home]) and /quote/ use the 5-step order of page A
  var fill = document.getElementById('tp-fill');
  var txt = document.getElementById('tp-step');
  var backLink = document.getElementById('tp-back');
  var bar = fill && fill.parentNode;
  var TOTAL = isB ? 4 : 5;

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

  // The form focuses the first field of each new step, which opens the phone keyboard by itself. Take focus off unless the
  // person tapped that field, and bring the progress bar and question into view (the form's own scroll can overshoot).
  // The form scrolls the page itself (a half-second animation) to the top of each new step, which is below the progress bar,
  // and the check further down used to pull it back with a jump. Aim the form's own scroll at the progress bar instead.
  (function () {
    var jq = window.jQuery;
    if (!jq || !jq.fn || !jq.fn.animate || jq.fn.animate.__tp) return;
    var orig = jq.fn.animate;
    jq.fn.animate = function (props) {
      var prog = document.querySelector('.tp-prog');
      if (prog && props && typeof props === 'object' && 'scrollTop' in props && this.length && (this[0] === document.documentElement || this[0] === document.body)) {
        props = jq.extend({}, props, { scrollTop: Math.max(0, prog.getBoundingClientRect().top + window.pageYOffset - 12) });
      }
      return orig.apply(this, [props].concat([].slice.call(arguments, 1)));
    };
    jq.fn.animate.__tp = 1;
  })();
  var lastTap = null;
  ['pointerdown', 'touchstart', 'mousedown'].forEach(function (t) { document.addEventListener(t, function (e) { lastTap = e.target; }, true); });
  var lastIdx = null;
  function onStepChange() {
    var prog = document.querySelector('.tp-prog');
    [60, 250, 700, 1100, 1500].forEach(function (ms) {
      setTimeout(function () {
        var a = document.activeElement;
        if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a !== lastTap && !(lastTap && a.contains && a.contains(lastTap))) a.blur();
        if (ms >= 700 && prog) { var top = prog.getBoundingClientRect().top; if (top < 0 || top > window.innerHeight * 0.4) window.scrollTo(0, Math.max(0, top + window.pageYOffset - 12)); }
      }, ms);
    });
  }

  function render() {
    var n = vmIndex() + 1;
    if (txt) txt.textContent = 'Step ' + n + ' of ' + TOTAL;
    if (fill) fill.style.width = (n / TOTAL * 100).toFixed(2) + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(n));
    if (backLink) backLink.hidden = n === 1;
    root.setAttribute('data-tp-step', String(n));
  }
  function sync() {
    var i = vmIndex();
    if (lastIdx !== null && i !== lastIdx) onStepChange();
    lastIdx = i;
    render();
  }

  if (backLink) backLink.addEventListener('click', function (e) { e.preventDefault(); clickBack(); });

  // employment: two tap buttons (the select stays in the form and carries the value); a tap moves on
  function addTiles() {
    var sel = document.querySelector('select[name="employment_status"]');
    if (!sel || sel.getAttribute('data-tp')) return;
    sel.setAttribute('data-tp', '1');
    var box = document.createElement('div'); box.className = 'tp-tiles tp-emp'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Employment Status');
    var pulse = null;
    var opts = [].slice.call(sel.options).filter(function (o) { return o.value; });
    opts.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tp-tile'; b.setAttribute('data-v', o.value);
      var s = document.createElement('span'); s.textContent = o.text; b.appendChild(s);
      if (o.defaultSelected) { b.classList.add('tp-pulse'); pulse = b; }
      b.addEventListener('click', function () {
        setSelect(sel, o.value);
        [].forEach.call(box.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
        setTimeout(clickNext, 200);
      });
      box.appendChild(b);
    });
    if (pulse) {
      if (!document.getElementById('tp-pulse-css')) {
        var st = document.createElement('style'); st.id = 'tp-pulse-css';
        st.textContent = '@keyframes tpPulse{0%{box-shadow:0 0 0 0 rgba(14,73,109,.35)}70%{box-shadow:0 0 0 12px rgba(14,73,109,0)}100%{box-shadow:0 0 0 0 rgba(14,73,109,0)}}.tp-tile.tp-pulse{animation:tpPulse 2.2s ease-out infinite}@media (prefers-reduced-motion:reduce){.tp-tile.tp-pulse{animation:none}}';
        document.head.appendChild(st);
      }
      var stop = function () { pulse.classList.remove('tp-pulse'); };
      box.addEventListener('pointerenter', stop); box.addEventListener('touchstart', stop, { passive: true }); box.addEventListener('click', stop);
    }
    var ctl = sel.closest('.vmform-control');
    if (ctl && ctl.parentNode) ctl.parentNode.insertBefore(box, ctl);
  }
  addTiles();

  var steps = document.querySelector('.vmform-steps');
  if (steps) new MutationObserver(sync).observe(steps, { attributes: true, subtree: true, attributeFilter: ['class'] });
  new MutationObserver(function () { addTiles(); }).observe(document.body, { childList: true, subtree: true });
  render();
})();
