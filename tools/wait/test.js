// Run: node tools/wait/test.js
// The please-wait box (public/assets/js/sip-wait-v2.js): when it shows, what it says, when it goes, and which pages
// load it. Uses a small stand-in for the page, so no browser is needed.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const w = require('../../public/assets/js/sip-wait-v2.js');

let n = 0;
const ok = (value, label) => { assert.ok(value, label); n++; };
const eq = (a, b, label) => { assert.deepStrictEqual(a, b, label + ': got ' + JSON.stringify(a)); n++; };

function classList(initial) {
  const set = new Set(initial);
  return { contains: c => set.has(c), add: c => set.add(c), remove: c => set.delete(c), toggle: (c, on) => (on ? set.add(c) : set.delete(c)) };
}
// A stand-in page with one form, in the state the real one loads in.
function page(options = {}) {
  const watched = [], timers = new Map(), listeners = {}, made = [];
  let nextTimer = 1;
  const words = { textContent: '' };
  const element = tag => ({ tag, attributes: {}, classList: classList([]), setAttribute(k, v) { this.attributes[k] = v; }, querySelector: () => words });
  const title = { textContent: options.title === undefined ? '\n\t\tConnecting to broker, please wait...\t' : options.title };
  const button = { classList: classList(['vmform-button', 'vmform-button-submit', 'vmform-button-with-validating']) };
  const broker = options.noBroker ? null : { style: { display: 'none' }, querySelector: () => title };
  const win = {
    document: {
      createElement: tag => { const e = element(tag); made.push(e); return e; },
      head: { appendChild() {} }, body: { appendChild() {} }, documentElement: { classList: classList([]) }
    },
    MutationObserver: class { constructor(fn) { this.fn = fn; } observe(target) { watched.push({ target, fn: this.fn }); } },
    setTimeout: (fn, ms) => { timers.set(nextTimer, { fn, ms }); return nextTimer++; },
    clearTimeout: id => timers.delete(id),
    addEventListener: (type, fn) => { listeners[type] = fn; }
  };
  const form = { querySelector: s => (s === '.vmform-button-submit' ? button : s === '.vmform-loading-wrapper' ? broker : null) };
  const update = w.attach(form, win);
  const box = made.find(e => e.tag === 'div');
  const change = target => watched.filter(x => x.target === target).forEach(x => x.fn());
  return {
    win, button, broker, box, words, timers, listeners, update, watched,
    shown: () => !!box && box.classList.contains('on') && win.document.documentElement.classList.contains('sip-waiting'),
    hidden: () => !box.classList.contains('on') && !win.document.documentElement.classList.contains('sip-waiting'),
    validating(on) { button.classList.toggle('vmform-button-validating', on); change(button); },
    connecting(on) { broker.style.display = on ? '' : 'none'; change(broker); }
  };
}

// the ordinary send: press, check, broker box, next page
let p = page();
ok(p.hidden(), 'nothing on load');
eq(p.watched.length, 2, 'watches the button and the broker box');
p.validating(true);
ok(p.shown(), 'shows on the press');
eq(p.words.textContent, 'Checking your details, please wait...', 'first words');
eq([p.box.attributes.role, p.box.attributes['aria-live']], ['status', 'polite'], 'read out to screen readers');
p.connecting(true);
ok(p.shown(), 'stays up for the broker step');
eq(p.words.textContent, 'Connecting to broker, please wait...', 'the form\'s own broker words');
eq(p.timers.size, 1, 'one time limit for the whole wait');

// details rejected: the form drops "validating", the box must go so the error can be read
p = page();
p.validating(true); p.validating(false);
ok(p.hidden(), 'goes when details are rejected');
eq(p.timers.size, 0, 'limit cleared');
p.validating(true);
ok(p.shown(), 'shows again on the next press');

// a send that fails: the form hides its box and drops "validating", in either order
p = page();
p.validating(true); p.connecting(true); p.validating(false);
ok(p.shown(), 'still up while the broker box is up');
p.connecting(false);
ok(p.hidden(), 'goes after a failed send');

// never covers the page for longer than the limit
p = page();
p.validating(true);
const limit = [...p.timers.values()][0];
eq(limit.ms, w.LIMIT_MS, 'limit');
ok(limit.ms >= 45000, 'longer than the form\'s own 20 second limits together');
limit.fn();
ok(p.hidden(), 'removed at the limit');
p.connecting(true);
ok(p.hidden(), 'not brought back for the same send');
p.connecting(false); p.validating(false); p.validating(true);
ok(p.shown(), 'back for a new send');

// back button
p = page();
p.validating(true);
p.button.classList.remove('vmform-button-validating');
p.listeners.pageshow();
ok(p.hidden(), 'cleared when the page is shown again');

// no broker title, or no broker box at all
p = page({ title: '' }); p.connecting(true);
eq(p.words.textContent, 'Connecting to broker, please wait...', 'default broker words');
p = page({ noBroker: true }); p.validating(true);
ok(p.shown(), 'works without a broker box');
eq(w.attach({ querySelector: () => null }, p.win), null, 'a form without a send button is left alone');

// it only watches: no clicks or submits are intercepted and nothing is sent
const source = fs.readFileSync(path.join(__dirname, '../../public/assets/js/sip-wait-v2.js'), 'utf8');
ok(!/preventDefault|stopPropagation|\.click\(|submit\(\)|fetch\(|XMLHttpRequest|sendBeacon|\$\.|jQuery|cookie|localStorage/.test(source), 'passive');

// v2: the bar keeps moving for 75 seconds, the stripes move, and a reassurance line fades in at 12 seconds
ok(/sip-wait-fill 75s/.test(source) && /sip-wait-stripes/.test(source) && /Still working\. This can take a little longer\./.test(source) && /ease 12s/.test(source), 'keeps moving and reassures');
ok(!/14s cubic-bezier/.test(source), 'old 14 second bar is gone');

// every page with the quote form loads the box once, old copies and tag pages included
const root = path.join(__dirname, '../../public');
function walk(d, out) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else if (e.name === 'index.html') out.push(p); } return out; }
let pages = 0;
for (const file of walk(root, [])) {
  const h = fs.readFileSync(file, 'utf8');
  const has = h.split('<script defer src="/assets/js/sip-wait-v2.js"></script>').length - 1;
  const form = h.includes('<form class="vmform');
  eq(has, form ? 1 : 0, path.relative(root, file));
  if (has) pages++;
}
ok(pages >= 10, 'pages: ' + pages);

// a rebuild keeps it: the build copies the script and lists it with the other form scripts, and the source copy matches
const opt = fs.readFileSync(path.join(__dirname, '../optimize.mjs'), 'utf8');
ok(opt.includes("'/assets/js/sip-wait-v2.js',") && opt.includes('assets-src/sip-wait-v2.js'), 'optimize.mjs lists and copies it');
eq(fs.readFileSync(path.join(__dirname, '../assets-src/sip-wait-v2.js'), 'utf8'), source, 'source copy matches public copy');

console.log('ok: ' + n + ' checks passed (' + pages + ' pages carry the please-wait box)');
