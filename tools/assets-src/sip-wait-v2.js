/* Simple Income Protection. Ported from simplehealthcover.com (shc-wait-v2, 4 Dec 2026); Income Protection colours.
 * a "please wait" box from the moment the final form button is pressed.
 *
 * Why: after "Compare Quotes Now" the form first checks the details with the lead buyer, and only then shows its
 * "Connecting to broker" box. For those seconds the only sign was the button text, so a visitor could think nothing
 * had happened. This shows one box with a moving bar from the press until the next page.
 *
 * It only watches the form's own two states (button "validating", broker box shown). It never touches what is sent
 * or when. As soon as the form drops both (details rejected, or a send that failed) the box goes, so errors and
 * notices can be read. If anything here fails, the form behaves as before. The bar is timed: it does not measure
 * real progress.
 */
(function () {
  'use strict';
  var CHECKING = 'Checking your details, please wait...';
  var CONNECTING = 'Connecting to broker, please wait...';
  var LIMIT_MS = 60000;   // the form's own time limits are well under this; never cover the page for longer

  var CSS = '#sip-wait{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(29,47,70,.6)}' +
    '#sip-wait.on{display:flex}' +
    '#sip-wait .sip-wait-box{box-sizing:border-box;width:100%;max-width:360px;background:#fff;border-radius:12px;padding:26px 22px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.3);font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif;color:#1d2f46}' +
    '#sip-wait .sip-wait-spin{width:44px;height:44px;margin:0 auto 14px;border:5px solid #dfe6ec;border-top-color:#1d2f46;border-radius:50%;animation:sip-wait-spin .9s linear infinite}' +
    '#sip-wait .sip-wait-message{font-size:19px;font-weight:700;line-height:1.35;margin:0 0 16px}' +
    '#sip-wait .sip-wait-track{height:13px;border-radius:8px;background:#dfe6ec;overflow:hidden}' +
    '#sip-wait .sip-wait-fill{height:100%;width:6%;border-radius:8px;background:#2563c7 repeating-linear-gradient(45deg,rgba(255,255,255,.28) 0,rgba(255,255,255,.28) 10px,rgba(255,255,255,0) 10px,rgba(255,255,255,0) 20px);background-size:28px 28px;animation:sip-wait-stripes .7s linear infinite}' +
    '#sip-wait.on .sip-wait-fill{animation:sip-wait-fill 75s linear forwards,sip-wait-stripes .7s linear infinite}' +
    '#sip-wait .sip-wait-note{font-size:14px;line-height:1.4;margin:12px 0 0;color:#4a5a6a}' +
    '@keyframes sip-wait-fill{0%{width:6%}8%{width:40%}20%{width:68%}40%{width:84%}70%{width:92%}100%{width:97%}}' +
    '#sip-wait .sip-wait-later{opacity:0;margin-top:6px}#sip-wait.on .sip-wait-later{animation:sip-wait-later .4s ease 12s forwards}' +
    '@keyframes sip-wait-later{to{opacity:1}}' +
    '@keyframes sip-wait-stripes{from{background-position:0 0}to{background-position:28px 0}}' +
    '@keyframes sip-wait-spin{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion:reduce){#sip-wait .sip-wait-spin,#sip-wait .sip-wait-fill,#sip-wait.on .sip-wait-fill{animation-duration:0s}#sip-wait.on .sip-wait-fill{animation:sip-wait-fill 75s steps(20,end) forwards}}' +
    // the form's own plain broker box sits underneath; hide it only while ours is showing
    'html.sip-waiting .vmform-loading-wrapper{visibility:hidden !important}';

  function brokerShown(broker) { return !!broker && broker.style.display !== 'none'; }

  // '' = nothing to show; otherwise the words for the box.
  function messageFor(button, broker) {
    if (brokerShown(broker)) {
      var title = broker.querySelector('.vmform-loading-title');
      return (title && title.textContent.trim()) || CONNECTING;
    }
    return button.classList.contains('vmform-button-validating') ? CHECKING : '';
  }

  function attach(form, win) {
    var doc = win.document;
    var button = form.querySelector('.vmform-button-submit');
    if (!button || !win.MutationObserver) return null;
    var broker = form.querySelector('.vmform-loading-wrapper');

    var style = doc.createElement('style');
    style.textContent = CSS;
    doc.head.appendChild(style);
    var box = doc.createElement('div');
    box.id = 'sip-wait';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    box.innerHTML = '<div class="sip-wait-box"><div class="sip-wait-spin" aria-hidden="true"></div><p class="sip-wait-message"></p><div class="sip-wait-track" aria-hidden="true">' +
      '<div class="sip-wait-fill"></div></div><p class="sip-wait-note">Please keep this page open.</p><p class="sip-wait-note sip-wait-later">Still working. This can take a little longer.</p></div>';
    doc.body.appendChild(box);
    var words = box.querySelector('.sip-wait-message');

    var timer = null, expired = false;
    function show(on) {
      box.classList.toggle('on', on);
      doc.documentElement.classList.toggle('sip-waiting', on);
    }
    function update() {
      var message = messageFor(button, broker);
      if (!message) {
        if (timer) win.clearTimeout(timer);
        timer = null; expired = false;
        show(false);
        return;
      }
      if (expired) return;
      if (words.textContent !== message) words.textContent = message;
      show(true);
      if (!timer) timer = win.setTimeout(function () { expired = true; show(false); }, LIMIT_MS);
    }

    var watcher = new win.MutationObserver(update);
    watcher.observe(button, { attributes: true, attributeFilter: ['class'] });
    if (broker) watcher.observe(broker, { attributes: true, attributeFilter: ['style', 'class'] });
    win.addEventListener('pageshow', update);   // back button
    update();
    return update;
  }

  if (typeof module === 'object' && module.exports) module.exports = { attach: attach, messageFor: messageFor, LIMIT_MS: LIMIT_MS };
  if (typeof document === 'undefined') return;
  function run() {
    try {
      var form = document.querySelector('form.vmform');
      if (form) attach(form, window);
    } catch (e) { if (window.console) console.error('sip-wait:', e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
