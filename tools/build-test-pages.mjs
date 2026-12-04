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
// Employment is two tap buttons. Gender, company director, title and smoker are not asked; smoker stays hidden and is sent as "No".
// Nothing here is linked, in the sitemap, or indexed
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
const ASSET_V = '7';   // new file names whenever an asset changes (assets are cached for a day)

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
    key: 'a', look: 'a', dir: 'test-page-a', event: 'tpa_form_submit_success', title: 'Test page A',
    // smoker stays in the first step as a hidden field (sent as the default, "No"), exactly as on the live form
    steps: [['amount_of_cover', 'cover_term'], ['smoker', 'employment_status'], ['dob', 'postcode', 'address_line_1'], ['first_name', 'last_name', 'full_name'], ['telephone_1', 'email']],
    total: 5,
  },
  {
    key: 'b', look: 'b', dir: 'test-page-b', event: 'tpb_form_submit_success', title: 'Test page B',
    steps: [['smoker', 'employment_status'], ['amount_of_cover', 'cover_term'], ['first_name', 'last_name', 'full_name', 'dob'], ['telephone_1', 'email', 'postcode', 'address_line_1']],
    total: 4,
  },
  {
    // the live /quote/ page: page A's form and look, but a real page (GTM, the live conversion event name, real leads)
    key: 'q', look: 'a', dir: 'quote', event: 'form_submit_success', title: 'Get your income protection quote', live: true,
    steps: [['amount_of_cover', 'cover_term'], ['smoker', 'employment_status'], ['dob', 'postcode', 'address_line_1'], ['first_name', 'last_name', 'full_name'], ['telephone_1', 'email']],
    total: 5,
  },
];

const srcCfg = read(SRC_CFG);
const oldLayout = (() => { const c = {}; vm.createContext(c); vm.runInContext(srcCfg, c); return c.all_campaign_layout[275]; })();
const fieldObjs = {}; let rowCustom = null; const stepCustom = Object.values(oldLayout)[0].custom;
for (const st of Object.values(oldLayout)) for (const row of st.content) { rowCustom = rowCustom || row.custom; for (const f of row.content) fieldObjs[f.name] = f; }

const srcPage = read(SRC_PAGE);

// the home page's FAQ list, for /quote/: same questions, each answer ends with a "Get your free quote" button that scrolls to the form
const homeSrc = read(P('index.html'));
const faqStart = homeSrc.indexOf('<section class="se-faq">');
if (faqStart < 0) throw new Error('home FAQ not found');
const FAQ_HTML = homeSrc.slice(faqStart, homeSrc.indexOf('</section>', faqStart) + 10)
  .replace('class="se-faq"', 'class="tp-faq"').replace('class="se-faqw"', 'class="tp-faqw"')
  .replace(/<a class="tp-faq-cta"[^>]*>[^<]*<\/a>/g, '')   // the home page's own buttons (they go to /quote/)
  .replace(/<\/p><\/details>/g, '</p><a class="tp-faq-cta" href="#tp-quote-form">Get your free quote</a></details>');
if ((FAQ_HTML.match(/tp-faq-cta/g) || []).length < 5) throw new Error('FAQ buttons not added');



function build(pg) {
  const CFG_NAME = `vmcfg-t${pg.key}${ASSET_V}.js`;
  // ----- config -----
  let cfg = srcCfg;
  const layout = pg.steps.map((rows, i) => ({
    type: 'step', custom: { ...stepCustom, step_back_text: i > 0 ? 'Back' : '' },
    content: rows.map(n => { if (!fieldObjs[n]) throw new Error('no field ' + n); return { type: 'row', content: [fieldObjs[n]], custom: rowCustom }; }),
  }));
  cfg = replaceJson(cfg, 'all_campaign_layout[275] =', () => layout);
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
  }
  const extra = {};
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
    .replace('/assets/js/vmcfg-d631f62568.js', '/assets/js/' + CFG_NAME)
    .replace('</head>', `<link rel="stylesheet" href="/assets/css/tp-${pg.look}-${ASSET_V}.css"><script defer src="/assets/js/tp-${ASSET_V}.js"></script></head>`);
  if (pg.live) {
    // a real, indexable page: keep GTM, the structured data (pointed at this address) and the social tags
    const url = `https://simpleincomeprotection.co.uk/${pg.dir}/`;
    page = page
      .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="index,follow,max-image-preview:large">')
      .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}">`)
      .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}">`)
      .split('https://simpleincomeprotection.co.uk/income-protection/get-quote/').join(url);
  } else {
    page = page
      .replace(/<meta name="description"[^>]*>/, '')
      .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex,nofollow">')
      .replace(/<link rel="canonical"[^>]*>/, '')
      .replace(/<meta property="og:[^>]*>/g, '').replace(/<meta name="twitter:[^>]*>/g, '')
      .replace(/<link rel="dns-prefetch" href="\/\/www\.googletagmanager\.com">/, '')
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
      .replace(/<script>\(function\(\)\{var done=0[\s\S]*?<\/script>/, '')
      .replace(/<noscript><iframe src="https:\/\/www\.googletagmanager\.com[^>]*><\/iframe><\/noscript>/, '');
    if (/googletagmanager\.com\/gtm|GTM-P2MH4BCL/.test(page.replace(form, ''))) throw new Error('GTM still referenced');
  }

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

  const progress = pg.look === 'a'
    ? `<div class="tp-prog"><div class="tp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${pg.total}" aria-valuenow="1" aria-labelledby="tp-step"><div class="tp-fill" id="tp-fill" style="width:${(100 / pg.total).toFixed(2)}%"></div></div><p class="tp-step" id="tp-step" aria-live="polite">Step 1 of ${pg.total}</p></div>`
    : `<div class="tp-prog"><div class="tp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${pg.total}" aria-valuenow="1" aria-label="Progress"><div class="tp-fill" id="tp-fill" style="width:${(100 / pg.total).toFixed(2)}%"></div></div><span class="tp-sr" id="tp-step" aria-live="polite">Step 1 of ${pg.total}</span></div>`;
  const ui = '';
  const backRow = '<div class="tp-back-row"><a href="#" class="tp-back" id="tp-back" hidden>&lt; Back</a></div>';
  const card = sipFormNew.replace('<div class="sip-form">', `<div class="sip-form">${progress}${ui}`).replace(/<\/div>$/, backRow + '</div>');

  const logos = ['Liverpool-Victoria-300x176.jpg', 'legalgeneral.png', 'Zurich_Insurance-300x188.png', 'Aviva_Logo-300x216.png']
    .map(f => `<img src="/wp-content/uploads/2026/06/${f}" alt="" width="120" height="80" decoding="async">`).join('');
  const body = pg.look === 'a'
    ? `<div class="tp-hero"><div class="tp-wrap"><div class="tp-logos" aria-label="Insurers we compare">${logos}</div><h1>Compare Income Protection Quotes</h1><p class="tp-sub">Income Protection provides cover if you can&rsquo;t work due to accident or illness. It does not cover redundancy or unemployment.</p></div></div>
<div class="tp-main" id="tp-quote-form"><div class="tp-wrap">${card}${fsecRest}</div></div>${pg.live ? FAQ_HTML : ''}`
    : `<div class="tp-hero"><div class="tp-wrap tp-grid"><div class="tp-left"><h1>Protect your income with <span>Income Protection</span></h1><p class="tp-sub">Compare quotes in a few minutes. Free to use, with no obligation.</p><ul class="tp-ticks"><li>Free comparison service</li><li>Quick online form</li><li>No obligation to buy</li></ul></div><div class="tp-right"><h4>Compare Income Protection Quotes</h4>${card}${fsecRest}</div></div></div>`;
  page = page.slice(0, heroStart) + body + page.slice(fsecEnd);
  page = page.replace('<div class="sip" id="top">', `<div class="sip tp tp${pg.look}" id="top">`);
  page = page.replace(/<a class="sp-cta"[^>]*>[^<]*<\/a>/, '');
  // logo: no "Income protection" line under the name; the name sits level with the middle of the badge; thin line under "Simple"
  page = page.split('<b>Simple <i>Income Protection</i></b><small>Income protection</small>').join('<b><span class="se-sw">Simple</span> <i>Income Protection</i></b>');
  if (page.includes('<small>Income protection</small>')) throw new Error('logo tagline still present');
  page = page.replace('</body>', (page.includes('sip-wait-v2') ? '' : '<script defer src="/assets/js/sip-wait-v2.js"></script>') + '<script defer src="/assets/js/sip-address-auto-v1.js"></script><script defer src="/assets/js/sip-form-help-v1.js"></script></body>');
  write(P(pg.dir, 'index.html'), page);

  // thank-you pages (the live /quote/ uses the site's own)
  for (const dst of (pg.live ? [] : ['thank-you', 'thank-you-2'])) {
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
  return { CFG_NAME, newForm, progress, backRow };
}

// the stylesheet and script are written by hand (public/assets/css/tp-?-<ASSET_V>.css, public/assets/js/tp-<ASSET_V>.js); the build only names them
const built = {};
for (const pg of PAGES) { built[pg.key] = build(pg); console.log('built public/' + pg.dir + '/ with public/assets/js/' + built[pg.key].CFG_NAME); }

// ---------- home page: swap the form in the hero card for page A's form, and send both quote buttons to /quote/ ----------
// public/index.html is edited in place, so this step runs only once on a page that still has the old form (marker below).
function buildHome() {
  const f = P('index.html'); let h = read(f);
  const q = built.q;
  // each FAQ answer on the home page ends with a "Get your free quote" button to the form on /quote/
  const fs0 = h.indexOf('<section class="se-faq">');
  if (fs0 < 0) throw new Error('home FAQ not found');
  const fe0 = h.indexOf('</section>', fs0) + 10;
  let faq = h.slice(fs0, fe0);
  if (!faq.includes('tp-faq-cta')) faq = faq.replace(/<\/p><\/details>/g, '</p><a class="tp-faq-cta" href="/quote/#tp-quote-form">Get your free quote</a></details>');
  h = h.slice(0, fs0) + faq + h.slice(fe0);
  const homeCss = `/* GENERATED by tools/build-test-pages.mjs from tp-a-${ASSET_V}.css: the same form styling, scoped to the home page hero card */\n` +
    read(P('assets', 'css', `tp-a-${ASSET_V}.css`)).split('\n')
      .filter(l => !/\.sip\.tpa\{|\.top\{|\.se-wt|\.tp-wrap|\.tp-hero|\.tp-logos|\.tp-sub|\.tp-main|\.fhead|\.se-wm|\.se-sw|^\s*\}?$|^@media\(max-width:600px\)\{$/.test(l) || /vmform|tp-prog|tp-bar|tp-fill|tp-step|tp-back|tp-tile|tp-select|tp-field|tp-label/.test(l) && !/\.tp-hero|\.tp-logos|\.tp-sub|\.se-wt|\.se-sw|\.se-wm|\.top\{/.test(l))
      .join('\n')
      .split('html body .sip.tpa[data-tp-step').join('html body .sip .se-card[data-tp-step')
      .split('html body .sip.tpa').join('html body .sip .se-card');
  write(P('assets', 'css', `tp-h-${ASSET_V}.css`), homeCss + `\nhtml body .sip .se-card .sip-form{padding:0!important;margin:0 auto!important;max-width:none!important}\nhtml body .sip .se-card .sip-form .vmform-label-text,html body .sip .se-card .tp-label{font-size:20px!important}\n` +
    `html body .sip .se-faq .tp-faq-cta{display:inline-block;background:#0e496d;color:#fff!important;font-size:16px;font-weight:700;text-decoration:none;border-radius:10px;padding:12px 22px;margin:0 0 18px}\n` +
    `html body .sip .se-faq .tp-faq-cta:hover{background:#012950}\n@media(max-width:600px){html body .sip .se-faq .tp-faq-cta{display:block;text-align:center}}\n`);
  if (h.includes('data-tp-home')) {
    // already converted: only point it at this build's asset names
    h = h.replace(/tp-h-\d+\.css/, `tp-h-${ASSET_V}.css`).replace(/\/assets\/js\/tp-\d+\.js/, `/assets/js/tp-${ASSET_V}.js`).replace(/vmcfg-tq\d+\.js/, q.CFG_NAME);
    write(f, h); console.log('home page already has the new form; asset names updated');
    return;
  }
  const fStart = h.lastIndexOf('<div', h.indexOf('id="vmform-wrapper-275"'));
  const oldForm = h.slice(fStart, endOfDiv(h, fStart));
  if (!h.includes('vmform-field-key-smoker')) throw new Error('home page already converted?');
  const sfStart = h.lastIndexOf('<div class="sip-form">', fStart);
  const sipOld = h.slice(sfStart, endOfDiv(h, sfStart));
  const sipNew = sipOld.replace(oldForm, q.newForm).replace('<div class="sip-form">', `<div class="sip-form">${q.progress}`).replace(/<\/div>$/, q.backRow + '</div>');
  if (sipNew === sipOld) throw new Error('home form not swapped');
  h = h.replace(sipOld, sipNew);
  h = h.replace('<div class="se-card" id="se-form">', '<div class="se-card" id="se-form" data-tp-home="1">');
  if (!h.includes('data-tp-home')) throw new Error('home card marker not set');
  h = h.replace('/assets/js/vmcfg-d631f62568.js', '/assets/js/' + q.CFG_NAME);
  h = h.replace('</head>', `<link rel="stylesheet" href="/assets/css/tp-h-${ASSET_V}.css"><script defer src="/assets/js/tp-${ASSET_V}.js"></script></head>`);
  h = h.replace('</body>', (h.includes('sip-wait-v2') ? '' : '<script defer src="/assets/js/sip-wait-v2.js"></script>') + '<script defer src="/assets/js/sip-address-auto-v1.js"></script><script defer src="/assets/js/sip-form-help-v1.js"></script></body>');
  // both quote buttons go to /quote/
  h = h.replace('<a href="#se-form">Get an employed quote &rarr;</a>', '<a href="/quote/">Get an employed quote &rarr;</a>').replace('<a href="/self-employed-quote/">Get a self&#8209;employed quote &rarr;</a>', '<a href="/quote/">Get a self&#8209;employed quote &rarr;</a>');
  if (h.includes('Get an employed quote &rarr;</a>') && !h.includes('href="/quote/">Get an employed')) throw new Error('employed link not changed');
  write(f, h);
  console.log('home page form swapped; quote buttons -> /quote/');
}
buildHome();
