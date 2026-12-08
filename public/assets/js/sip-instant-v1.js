/* Simple Income Protection. Instant feedback on the final button.
 *
 * Why: the ContactState certificate call ("send") runs on the main thread and freezes the page for seconds
 * (longer on phones), so the please-wait box could not paint until it finished and people tapped again.
 * This only delays the start of that one call by a moment (two frames, then 60 ms) so the box paints first.
 * What the call sends is unchanged; it still runs well inside the 30 s claim window. Other cscertify calls
 * pass straight through. Taps on the final button while it is already checking are ignored.
 * Must load before the ContactState loader. If anything here fails the form behaves as before.
 */
(function (w) {
  'use strict';
  var DELAY_MS = 60;
  function later(fn) {
    var done = false, go = function () { if (!done) { done = true; fn(); } };
    try {
      if (w.requestAnimationFrame) w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { w.setTimeout(go, DELAY_MS); }); });
    } catch (e) { /* fall through to the timer */ }
    w.setTimeout(go, 400);   // safety net if frames are not running (background tab)
  }
  function install() {
    var real = w.cscertify || function () { (real.q = real.q || []).push(arguments); };   // same stub the loader would make
    var wrapper = function () {
      var args = arguments, self = this;
      if (typeof real !== 'function') return;
      if (args[0] === 'send') { later(function () { real.apply(self, args); }); return; }
      return real.apply(self, args);
    };
    Object.defineProperty(w, 'cscertify', {
      configurable: true, enumerable: true,
      get: function () { return wrapper; },
      set: function (fn) { if (fn !== wrapper) real = fn; }   // the loader re-assigns what it read
    });
    // keep the loader's queue stub working: it reads/writes cscertify.q on whatever it finds
    Object.defineProperty(wrapper, 'q', { configurable: true, get: function () { return real && real.q; }, set: function (v) { if (real) real.q = v; } });
  }
  function guard() {
    var d = w.document;
    d.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest && ev.target.closest('.vmform-button-submit');
      if (b && /vmform-button-validating/.test(b.className)) { ev.preventDefault(); ev.stopPropagation(); }
    }, true);
  }
  if (typeof module === 'object' && module.exports) module.exports = { install: install, later: later };
  try {
    if (w.document && !w.__sipInstant) { w.__sipInstant = true; install(); guard(); }
  } catch (e) { if (w.console) console.error('sipf-instant:', e); }
})(typeof window !== 'undefined' ? window : this);
