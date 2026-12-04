// Builds two hidden competitor-style test pages from the live quote page:
//   /test-page-a/  step sequence and colours of the "plans" reference form (6 steps)
//   /test-page-b/  step sequence and colours of the "experts" reference form (7 steps)
// plus a thank-you pair for each. Run from the repository root:  node tools/build-test-pages.mjs
//
// What stays the same as the live form: form 275, campaign 374, hash 28F4F, site id 2160, field names, validation,
// disclaimer, certificate settings and the VM script. Our newer address helper (sip-address-auto-v1.js) and email help
// (sip-form-help-v1.js) are loaded on both pages. Each page gets its own copy of the form config with the regrouped
// steps and its own Google event name; no GTM is loaded, so no Google Ads tag can fire from these pages.
//
// Questions our form does not have (gender, company director, title) are shown as page-only questions. They have no
// field name, so nothing for them is sent to the buyer. Nothing here is linked, in the sitemap, or indexed
// (robots meta + X-Robots-Tag in _headers). The worker sends only TEST leads from these paths (see src/worker.js).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const P = (...a) => path.join(ROOT, 'public', ...a);
const read = f => fs.readFileSync(f, 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

const SRC_PAGE = P('income-protection', 'get-quote', 'index.html');
const SRC_CFG = P('assets', 'js', 'vmcfg-d631f62568.js');
const ASSET_V = '3';   // new file names whenever an asset changes (assets are cached for a day)

// ---------- helpers ----------
function endOfDiv(html, start) {
  const re = /<(\/?)div\b/g; re.lastIndex = start; let depth = 0, m;
  while ((m = re.exec(html))) {
    if (m[1] === '') depth++; else { depth--; if (depth === 0) return html.indexOf('>', m.index) + 1; }
  }
  throw new Error('unbalanced div at ' + start);
}
function endOfJson(text, start) {
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true; else if (c === '{' || c === '[') depth++; else if (c === '}' || c === ']') { depth--; if (depth === 0) return i + 1; }
  }
  throw new Error('unbalanced json');
}
function replaceJson(text, label, fn) {
  const at = text.indexOf(label); if (at < 0) throw new Error('missing ' + label);
  const from = at + label.length, s = text.slice(from).search(/[[{]/) + from, e = endOfJson(text, s);
  const obj = fn(JSON.parse(text.slice(s, e)));
  return text.slice(0, s) + JSON.stringify(obj) + text.slice(e);
}

// ---------- the two pages ----------
const PAGES = [
  {
    key: 'a', dir: 'test-page-a', event: 'tpa_form_submit_success', title: 'Test page A',
    // our form's steps in the order the reference asks them (page-only questions are added in the markup)
    steps: [['amount_of_cover', 'cover_term'], ['employment_status'], ['smoker'], ['dob', 'postcode', 'address_line_1'], ['first_name', 'last_name', 'full_name'], ['telephone_1', 'email']],
    total: 6, pageStepOf: [1, 2, 3, 4, 5, 6],
  },
  {
    key: 'b', dir: 'test-page-b', event: 'tpb_form_submit_success', title: 'Test page B',
    steps: [['employment_status'], ['smoker'], ['amount_of_cover', 'cover_term'], ['first_name', 'last_name', 'full_name', 'dob'], ['telephone_1', 'email', 'postcode', 'address_line_1']],
    total: 7, pageStepOf: [2, 4, 5, 6, 7],
  },
];

const srcCfg = read(SRC_CFG);
const oldLayout = (() => { const c = {}; vm.createContext(c); vm.runInContext(srcCfg, c); return c.all_campaign_layout[275]; })();
const fieldObjs = {}; let rowCustom = null; const stepCustom = Object.values(oldLayout)[0].custom;
for (const st of Object.values(oldLayout)) for (const row of st.content) { rowCustom = rowCustom || row.custom; for (const f of row.content) fieldObjs[f.name] = f; }

const srcPage = read(SRC_PAGE);

// small own artwork for the page-only gender question
const ICON_M = '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="20" r="11" fill="currentColor"/><path d="M10 58c0-13 9-22 22-22s22 9 22 22z" fill="currentColor"/></svg>';
const ICON_F = '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="19" r="11" fill="currentColor"/><path d="M32 33c-8 0-14 4-16 12l-5 13h42l-5-13c-2-8-8-12-16-12z" fill="currentColor"/></svg>';

const uiSelect = (id, label, opts, sel) =>
  `<div class="tp-field" data-ui-only="${id}"><label class="tp-label" for="tp-${id}">${label}</label><div class="tp-selwrap"><select id="tp-${id}" class="tp-select">${opts.map(o => `<option value="${o}"${o === sel ? ' selected' : ''}>${o}</option>`).join('')}</select></div></div>`;

// The live form keeps the smoker question hidden and optional (it always sends the default, "No"). Both reference forms ask it, so on
// these test pages it is shown and the visitor's own answer is sent. Nothing else in a field's definition changes.
const shown = f => f.name === 'smoker' ? { ...f, content: { ...f.content, hidden: 0, required: 1 }, custom: { ...f.custom, hide_optional: 0 } } : f;

function build(pg) {
  const CFG_NAME = `vmcfg-t${pg.key}${ASSET_V}.js`;
  // ----- config -----
  let cfg = srcCfg;
  const layout = pg.steps.map((rows, i) => ({
    type: 'step', custom: { ...stepCustom, step_back_text: i > 0 ? 'Back' : '' },
    content: rows.map(n => { if (!fieldObjs[n]) throw new Error('no field ' + n); return { type: 'row', content: [shown(fieldObjs[n])], custom: rowCustom }; }),
  }));
  cfg = replaceJson(cfg, 'all_campaign_layout[275] =', () => layout);
  // the form also keeps a field table in all_campaign_data (a JS literal, not strict JSON); its smoker entry carries the same hidden flag
  { const k = cfg.indexOf('"smoker":{"id":183,"key":"smoker","type":"radio","label":"Do you smoke"'); if (k < 0) throw new Error('smoker field table not found');
    const flags = '"required":0,"hidden":1', h = cfg.indexOf(flags, k); if (h < 0 || h - k > 2500) throw new Error('smoker hidden flag not found');
    cfg = cfg.slice(0, h) + '"required":1,"hidden":0' + cfg.slice(h + flags.length);
    // a step whose fields are all optional is skipped by the form, so the (preselected) smoker answer is marked required, as in its validation table
    const vr = '"smoker":{"id":183,"key":"smoker","type":"radio","text_format":"","required":0', v = cfg.indexOf(vr); if (v < 0) throw new Error('smoker validation entry not found');
    cfg = cfg.slice(0, v) + vr.replace('"required":0', '"required":1') + cfg.slice(v + vr.length); }
  cfg = replaceJson(cfg, 'all_campaign_settings[275] =', s => { s.gtag_events = [pg.event]; s.show_back_button = 1; return s; });
  cfg = cfg.split('icon-no-smoking.svg').join('icon-no-smoking-2.svg');   // renamed file (icons are cached for a month)
  write(P('assets', 'js', CFG_NAME), `/* GENERATED by tools/build-test-pages.mjs from vmcfg-d631f62568.js: same form 275, regrouped steps for ${pg.title}, own event name. */\n` + cfg);

  // ----- page -----
  let page = srcPage;
  const nextAt = page.indexOf('<section class="next">');
  if (nextAt > 0) page = page.slice(0, nextAt) + page.slice(page.indexOf('<!-- FOOTER'));

  const fStart = page.lastIndexOf('<div', page.indexOf('id="vmform-wrapper-275"'));
  const form = page.slice(fStart, endOfDiv(page, fStart));
  const stepRe = /<div\s+class="vmform-step\s+vmform-step-(\d)[^>]*>/g;
  const starts = [...form.matchAll(stepRe)].map(m => m.index);
  if (starts.length !== 4) throw new Error('expected 4 source steps, got ' + starts.length);
  const before = form.slice(0, starts[0]);
  const after = form.slice(endOfDiv(form, starts[3]));
  const fieldHtml = {};
  for (const n of Object.keys(fieldObjs)) {
    const hit = new RegExp('vmform-field-key-' + n + '\\s').exec(form);
    if (!hit) { if (n === 'full_name') continue; throw new Error('no html for ' + n); }
    const s = form.lastIndexOf('<div', hit.index);
    fieldHtml[n] = form.slice(s, endOfDiv(form, s));
    if (n === 'smoker') fieldHtml[n] = fieldHtml[n].replace(/(<div class="vmform-field [^"]*?) vmform-hidden(")/, '$1$2').replace(' vmform-field-hide-optional', '');   // shown on these pages (see shown())
  }
  // page-only questions, placed beside the real fields of the step they belong to
  const extra = pg.key === 'a'
    ? { 1: [uiSelect('director', 'Are you a Company Director?', ['No', 'Yes'], 'No')], 4: [uiSelect('title', 'Title', ['Mr', 'Mrs', 'Miss', 'Ms'], 'Mr')] }
    : {};
  const newSteps = pg.steps.map((rows, i) =>
    `<div class="vmform-step vmform-step-${i}${i === 0 ? ' vmform-step-active' : ''} " data-step-change-action="click" data-vmform-hide-next-button="" data-vmform-step="${i}" data-vmform-step-ajax-action="" data-vmform-step-ajax-action-sending-text="" ><div class="vmform-step-content">` +
    rows.filter(n => fieldHtml[n]).map(n => `<div class="vmform-row vmform-cf "><div class="vmform-row-content">${fieldHtml[n]}</div></div>`).join('') +
    (extra[i] || []).join('') +
    '</div></div>').join('');
  let newForm = (before + newSteps + after).split('icon-no-smoking.svg').join('icon-no-smoking-2.svg');
  newForm = newForm.replace('data-gtag-events="form_submit_success"', `data-gtag-events="${pg.event}"`);
  if (!newForm.includes(pg.event)) throw new Error('event name not set');
  newForm = newForm.replace('vmform-apply-address-lookup vmform-apply-address-lookup-postcode', 'vmform-apply-address-lookup vmform-apply-address-lookup-postcode vmform-apply-address-lookup-allow-manually');
  if (!newForm.includes('allow-manually')) throw new Error('postcode class not set');
  newForm = newForm.replace('placeholder="Enter Your Postcode"', 'placeholder="Postcode"').replace('data-vm-placeholder="Enter Your Postcode"', 'data-vm-placeholder="Postcode"');
  // the reference's last button reads "Compare Quotes Now"
  newForm = newForm.replace('data-text="Compare Quotes"', 'data-text="Compare Quotes Now"').replace('>Compare Quotes</span>', '>Compare Quotes Now</span>').replace('By clicking "Compare Quotes"', 'By clicking "Compare Quotes Now"');
  newForm = newForm.replace(/(<button id="vmform_submit_btn"[\s\S]*?<\/button>)/, '$1<button type="button" name="vmform_back" value="1" class="vmform-button vmform-button-back vmform-button-prev" style="display:none"><span class="vmform-button-text">Back</span></button>');
  if (!newForm.includes('vmform-button-back')) throw new Error('back button not added');

  // head
  page = page
    .replace(/<title>[^<]*<\/title>/, `<title>${pg.title} | Simple Income Protection</title>`)
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex,nofollow">')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace(/<meta property="og:[^>]*>/g, '').replace(/<meta name="twitter:[^>]*>/g, '')
    .replace(/<link rel="dns-prefetch" href="\/\/www\.googletagmanager\.com">/, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/<script>\(function\(\)\{var done=0[\s\S]*?<\/script>/, '')
    .replace(/<noscript><iframe src="https:\/\/www\.googletagmanager\.com[^>]*><\/iframe><\/noscript>/, '')
    .replace('/assets/js/vmcfg-d631f62568.js', '/assets/js/' + CFG_NAME)
    .replace('</head>', `<link rel="stylesheet" href="/assets/css/tp-${pg.key}-${ASSET_V}.css"><script defer src="/assets/js/tp-${ASSET_V}.js"></script></head>`);
  if (/googletagmanager\.com\/gtm|GTM-P2MH4BCL/.test(page.replace(form, ''))) throw new Error('GTM still referenced');

  // body: replace the dark hero + the form section with the reference layout
  const heroStart = page.indexOf('<div class="fhero">');
  const fsecStart = page.indexOf('<div class="fsec">');
  if (heroStart < 0 || fsecStart < 0) throw new Error('hero or form section not found');
  const fsecEnd = endOfDiv(page, fsecStart);
  const fsec = page.slice(fsecStart, fsecEnd);
  const sfStart = fsec.indexOf('<div class="sip-form">');
  const sipFormOld = fsec.slice(sfStart, endOfDiv(fsec, sfStart));
  const fsecRest = fsec.slice(sfStart + sipFormOld.length).replace(/\s*<\/div>\s*<\/div>\s*$/, '');
  const sipFormNew = sipFormOld.replace(form, newForm);
  if (sipFormNew === sipFormOld) throw new Error('form not swapped');

  const progress = pg.key === 'a'
    ? `<div class="tp-prog"><div class="tp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${pg.total}" aria-valuenow="1" aria-labelledby="tp-step"><div class="tp-fill" id="tp-fill" style="width:${(100 / pg.total).toFixed(2)}%"></div></div><p class="tp-step" id="tp-step" aria-live="polite">Step 1 of ${pg.total}</p></div>`
    : `<div class="tp-prog"><div class="tp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${pg.total}" aria-valuenow="1" aria-label="Progress"><div class="tp-fill" id="tp-fill" style="width:${(100 / pg.total).toFixed(2)}%"></div></div><span class="tp-sr" id="tp-step" aria-live="polite">Step 1 of ${pg.total}</span></div>`;
  const ui = pg.key === 'b'
    ? `<div class="tp-ui" id="tp-ui-gender"><p class="tp-q">Male or Female</p><div class="tp-tiles"><button type="button" class="tp-tile" data-v="Male">${ICON_M}<span>Male</span></button><button type="button" class="tp-tile" data-v="Female">${ICON_F}<span>Female</span></button></div></div>` +
      `<div class="tp-ui" id="tp-ui-director" hidden><p class="tp-q">Are you a Company Director</p><div class="tp-tiles"><button type="button" class="tp-tile" data-v="No"><span>No</span></button><button type="button" class="tp-tile" data-v="Yes"><span>Yes</span></button></div></div>`
    : '';
  const backRow = '<div class="tp-back-row"><a href="#" class="tp-back" id="tp-back" hidden>&lt; Back</a></div>';
  const card = sipFormNew.replace('<div class="sip-form">', `<div class="sip-form">${progress}${ui}`).replace(/<\/div>$/, backRow + '</div>');

  const logos = ['Liverpool-Victoria-300x176.jpg', 'legalgeneral.png', 'Zurich_Insurance-300x188.png', 'Aviva_Logo-300x216.png']
    .map(f => `<img src="/wp-content/uploads/2026/06/${f}" alt="" width="120" height="80" decoding="async">`).join('');
  const body = pg.key === 'a'
    ? `<div class="tp-hero"><div class="tp-wrap"><div class="tp-logos" aria-label="Insurers we compare">${logos}</div><h1>Compare Income Protection Quotes</h1><p class="tp-sub">Income Protection provides cover if you can&rsquo;t work due to accident or illness. It does not cover redundancy or unemployment.</p></div></div>
<div class="tp-main"><div class="tp-wrap">${card}${fsecRest}</div></div>`
    : `<div class="tp-hero"><div class="tp-wrap tp-grid"><div class="tp-left"><h1>Protect your income with <span>Income Protection</span></h1><p class="tp-sub">Compare quotes in a few minutes. Free to use, with no obligation.</p><ul class="tp-ticks"><li>Free comparison service</li><li>Quick online form</li><li>No obligation to buy</li></ul></div><div class="tp-right"><h4>Compare Income Protection Quotes</h4>${card}${fsecRest}</div></div></div>`;
  page = page.slice(0, heroStart) + body + page.slice(fsecEnd);
  page = page.replace('<div class="sip" id="top">', `<div class="sip tp tp${pg.key}" id="top">`);
  page = page.replace(/<a class="sp-cta"[^>]*>[^<]*<\/a>/, '');
  // logo: no "Income protection" line under the name; the name sits level with the middle of the badge; thin line under "Simple"
  page = page.split('<b>Simple <i>Income Protection</i></b><small>Income protection</small>').join('<b><span class="se-sw">Simple</span> <i>Income Protection</i></b>');
  if (page.includes('<small>Income protection</small>')) throw new Error('logo tagline still present');
  page = page.replace('</body>', '<script defer src="/assets/js/sip-address-auto-v1.js"></script><script defer src="/assets/js/sip-form-help-v1.js"></script></body>');
  write(P(pg.dir, 'index.html'), page);

  // thank-you pages
  for (const dst of ['thank-you', 'thank-you-2']) {
    let t = read(P(dst, 'index.html'));
    t = t
      .replace(/<title>[^<]*<\/title>/, `<title>Thank you (${pg.title.toLowerCase()}) | Simple Income Protection</title>`)
      .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex,nofollow">')
      .replace(/<link rel="canonical"[^>]*>/, '')
      .replace(/<link rel="dns-prefetch" href="\/\/www\.googletagmanager\.com">/, '')
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
      .replace(/<script>\(function\(w,d,s,l,i\)\{[\s\S]*?<\/script>/, '')
      .replace(/<noscript><iframe src="https:\/\/www\.googletagmanager\.com[^>]*><\/iframe><\/noscript>/, '');
    if (/GTM-P2MH4BCL|googletagmanager\.com\/gtm/.test(t)) throw new Error('GTM still in ' + dst);
    write(P(pg.dir, dst, 'index.html'), t);
  }
  return CFG_NAME;
}

// the stylesheet and script are written by hand (public/assets/css/tp-?-<ASSET_V>.css, public/assets/js/tp-<ASSET_V>.js); the build only names them
for (const pg of PAGES) console.log('built public/' + pg.dir + '/ with public/assets/js/' + build(pg));
