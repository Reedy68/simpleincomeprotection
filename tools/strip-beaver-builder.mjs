// One-off clean-up: removes Beaver Builder from the static pages in public/.
// Run from the repository root:  node tools/strip-beaver-builder.mjs
//
// Simple pages (BB only wrapped our own HTML or plain text): the wrapper divs, the BB stylesheet rules, the body
// classes and the builder markers are removed. The 20px margin BB put around an HTML module is kept as one small rule
// so the pages look the same.
// Layout pages (income-protection-cover, self-employed: BB columns, photos, buttons, FAQ): the structure is kept as
// plain site layout under the prefix "lx-" (no Beaver Builder name, markers or scripts), and the FAQ becomes a working
// <details> list (the BB accordion had no script on the static site, so it did not open).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUB = path.join(ROOT, 'public');
const LAYOUT_PAGES = new Set(['income-protection-cover/index.html', 'self-employed/index.html']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!/^(wp-content|wp-includes|assets)$/.test(e.name) || dir !== PUB) walk(p, out); } else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

// ---------- div unwrapping ----------
function unwrapDivs(html, shouldUnwrap) {
  const re = /<div\b[^>]*>|<\/div>/g; const stack = []; const cut = []; let m;
  while ((m = re.exec(html))) {
    if (m[0] === '</div>') { const o = stack.pop(); if (o && o.unwrap) { cut.push([o.s, o.e]); cut.push([m.index, m.index + 6]); } }
    else { const cls = (/\bclass="([^"]*)"/.exec(m[0]) || [])[1] || ''; stack.push({ s: m.index, e: m.index + m[0].length, unwrap: shouldUnwrap(cls.split(/\s+/), m[0]) }); }
  }
  cut.sort((a, b) => a[0] - b[0]);
  let out = '', pos = 0; for (const [s, e] of cut) { out += html.slice(pos, s); pos = e; } return out + html.slice(pos);
}

// ---------- CSS ----------
const BB_SEL = /\.(fl-[a-z0-9_-]+|bb-[a-z0-9_-]+|fa[sbr]?\b)|\bfl-builder|FLBuilder/;
function splitTop(css) {  // top-level rules, brace aware
  const rules = []; let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '{') depth++; else if (c === '}') { depth--; if (depth === 0) { rules.push(css.slice(start, i + 1)); start = i + 1; } }
    else if (c === ';' && depth === 0) { rules.push(css.slice(start, i + 1)); start = i + 1; }
  }
  if (css.slice(start).trim()) rules.push(css.slice(start));
  return rules;
}
function splitSelectors(sel) {  // split on commas outside brackets/parens
  const parts = []; let d = 0, s = 0;
  for (let i = 0; i < sel.length; i++) { const c = sel[i]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (c === ',' && d === 0) { parts.push(sel.slice(s, i)); s = i + 1; } }
  parts.push(sel.slice(s)); return parts;
}
function filterCss(css) {
  const out = [];
  for (const r of splitTop(css)) {
    const b = r.indexOf('{'); if (b < 0) { out.push(r); continue; }
    const head = r.slice(0, b).trim(), body = r.slice(b + 1, r.lastIndexOf('}'));
    if (head.startsWith('@media') || head.startsWith('@supports')) { const inner = filterCss(body); if (inner.trim()) out.push(head + '{' + inner + '}'); continue; }
    if (head.startsWith('@')) { if (!BB_SEL.test(head + body)) out.push(r); continue; }  // @font-face, @keyframes
    const keep = splitSelectors(head).filter(s => !BB_SEL.test(s));
    if (keep.length) out.push(keep.join(',') + '{' + body + '}');
  }
  return out.join('');
}
const isBbStyle = css => /\.fl-|\.fa[sbr]?\b|\.bb-/.test(css);

// ---------- page transforms ----------
function commonClean(h) {
  h = h.replace(/<body class="([^"]*)"/, (m, c) => '<body class="' + c.split(/\s+/).filter(t => t && !/^fl-/.test(t)).join(' ') + '"');
  h = h.replace(/In Beaver Builder also set the Row to Full Width \/ Content Full Width, and the page template to full width \(no sidebar\)\./g, '');
  h = h.replace(/Beaver Builder HTML module/gi, 'page').replace(/Beaver Builder/gi, 'the page editor');
  h = h.replace(/\bsp-bb\b/g, 'sp-layout');
  h = h.replace(/\sdata-(node|post-id)="[^"]*"/g, '');
  return h;
}

// BB puts a 20px margin around its HTML and text modules (a node's own rule can change it). Keep each module's
// real margin as an inline style on a plain div so spacing stays exactly the same.
function moduleMargin(css, node) {
  const m = { t: 20, r: 20, b: 20, l: 20 };
  const re = new RegExp('\\.fl-node-' + node + '(?:\\.fl-module[a-z-]*)*\\s*\\{([^}]*)\\}', 'g'); let r;
  while ((r = re.exec(css))) {
    const body = r[1];
    const sh = /(?:^|;)\s*margin:\s*([^;}]+)/.exec(body);
    if (sh) { const v = sh[1].trim().replace(/!important/, '').split(/\s+/); const p = v.map(x => parseFloat(x) || 0); const [t, rr = t, bb = t, ll = rr] = p; Object.assign(m, { t, r: rr, b: bb, l: ll }); }
    for (const [k, n] of [['t', 'top'], ['r', 'right'], ['b', 'bottom'], ['l', 'left']]) { const x = new RegExp('margin-' + n + ':\\s*([\\d.]+)px').exec(body); if (x) m[k] = parseFloat(x[1]); }
  }
  return m;
}
function simplePage(h, column) {
  h = commonClean(h);
  const allCss = [...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(x => x[1]).join(' ');
  // BB lays modules out in a flex column, so margins never collapse; display:flow-root and padding reproduce that.
  h = h.replace(/<div\s+class="(fl-module fl-module-(?:html|rich-text)[^"]*)"([^>]*)>/g, (mm, cls, rest, off) => {
    const idAttr = (/\sid="[^"]*"/.exec(rest) || [''])[0];
    if (/fl-module-rich-text/.test(cls)) {
      // an empty text module still keeps its BB margin; filled ones sit flush (as they did)
      if (/^\s*(?:<\/p>)?\s*<\/div>/.test(h.slice(off + mm.length, off + mm.length + 60))) {
        const nid = (/fl-node-([a-z0-9]+)/.exec(cls) || [])[1]; const mm2 = nid ? moduleMargin(allCss, nid) : { t: 20, b: 20 };
        return `<div${idAttr} class="rt" style="display:flow-root;padding:${mm2.t}px 0 ${mm2.b}px">`;
      }
      return `<div${idAttr} class="rt" style="display:flow-root">`;
    }
    const id = (/fl-node-([a-z0-9]+)/.exec(cls) || [])[1]; const m = id ? moduleMargin(allCss, id) : { t: 20, r: 20, b: 20, l: 20 };
    return `<div${idAttr} style="display:flow-root;padding:${m.t}px ${m.r}px ${m.b}px ${m.l}px">`;
  });
  // Plain text pages in a fixed-width BB row (thank-you pages): same 1100px column and 40px inner spacing.
  if (column && /<div class="fl-row fl-row-fixed-width[^"]*"[^>]*>/.test(h)) {
    h = h.replace(/<div class="fl-row fl-row-fixed-width[^"]*"[^>]*>/, '<div class="ty-col">');
    h = h.replace('</head>', '<style>.ty-col{max-width:1100px;margin:0 auto;padding:40px}@media(max-width:768px){.ty-col{padding:40px 20px}}</style></head>');
  }
  h = unwrapDivs(h, cls => cls.some(t => /^(fl-builder-content|fl-row|fl-row-content-wrap|fl-row-content|fl-col-group|fl-col|fl-col-content|fl-module|fl-module-content|fl-html|fl-rich-text)$/.test(t)));
  if (h.includes('class="rt"')) h = h.replace('</head>', '<style>.rt>p:last-child{margin-bottom:0}</style></head>');
  h = h.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (m, a, css) => { if (!isBbStyle(css)) return m; const f = filterCss(css); return f.trim() ? `<style${a}>${f}</style>` : ''; });
  h = h.replace(/\sclass="([^"]*)"/g, (m, c) => { const t = c.split(/\s+/).filter(x => x && !/^fl-/.test(x)); return t.length ? ` class="${t.join(' ')}"` : ''; });
  return h;
}

function accordionToDetails(h) {
  const items = /<div class="fl-accordion-item[^"]*"[^>]*>\s*<div class="fl-accordion-button">[\s\S]*?<h2[^>]*class="fl-accordion-button-label"[^>]*>([\s\S]*?)<\/h2>[\s\S]*?<div class="fl-accordion-content[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/g;
  const start = h.indexOf('<div class="fl-module fl-module-accordion'); if (start < 0) return h;
  const re = /<div\b[^>]*>|<\/div>/g; re.lastIndex = start; let d = 0, m, end = -1;
  while ((m = re.exec(h))) { if (m[0] === '</div>') { d--; if (d === 0) { end = m.index + 6; break; } } else d++; }
  const block = h.slice(start, end);
  const list = [...block.matchAll(items)].map(x => `<details class="lx-faq-item"><summary><h2>${x[1].trim()}</h2></summary><div class="lx-faq-body">${x[2].trim()}</div></details>`).join('\n');
  return h.slice(0, start) + `<div class="lx-faq">\n${list}\n</div>` + h.slice(end);
}

function layoutPage(h) {
  h = commonClean(h);
  h = accordionToDetails(h);
  h = h.replace('</head>', `<style>.lx-faq{max-width:1000px;margin:0 auto}.lx-faq-item{border:1px solid #E8EEF7;border-radius:12px;margin-bottom:15px;overflow:hidden;box-shadow:0 4px 15px rgba(11,61,145,.05);background:#fff}.lx-faq-item summary{display:flex;justify-content:space-between;align-items:center;gap:12px;cursor:pointer;list-style:none;padding:22px 25px;color:#0B3D91}.lx-faq-item summary::-webkit-details-marker{display:none}.lx-faq-item summary h2{margin:0;font-family:'Poppins',sans-serif;font-size:20px;font-weight:600;line-height:1.3;color:inherit}.lx-faq-item summary::after{content:'+';flex:none;font-size:24px;line-height:1;opacity:.5}.lx-faq-item[open] summary::after{content:'−'}.lx-faq-item summary:hover::after{opacity:1}.lx-faq-body{padding:0 25px 25px;font-size:16px;line-height:1.8;color:#555;background:#fff}.lx-faq-body p{margin:0 0 .8em}.lx-faq-body p:last-child{margin-bottom:0}</style></head>`);
  // remove CSS that only served the accordion/builder UI, then rename fl- to lx-
  h = h.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (m, a, css) => {
    if (!isBbStyle(css)) return m;
    css = css.replace(/\.fl-node-[a-z0-9]+ \.fl-accordion[^{}]*\{[^{}]*\}/g, '');
    css = css.replace(/[^{}]*\.fl-accordion[^{}]*\{[^{}]*\}/g, '');
    return `<style${a}>${css}</style>`;
  });
  h = h.replace(/\[data-node\]/g, '');
  h = h.replace(/\bfl-builder-content\b/g, 'lx-page').replace(/\bfl-node-content\b/g, 'lx-content');
  h = h.replace(/\.fl-builder-content\s+/g, '').replace(/\.fl-page\s+/g, '');
  h = h.replace(/\bfl-node-([a-z0-9]{6,})/g, 'n-$1');
  h = h.replace(/\bfl-/g, 'lx-');
  h = h.replace(/\blx-builder[a-z0-9-]*/g, '').replace(/\blx-no-js\b/g, '');
  h = h.replace(/\sitemscope itemtype="https:\/\/schema\.org\/ImageObject"/g, '');
  return h;
}

let changed = 0;
for (const f of walk(PUB)) {
  const rel = path.relative(PUB, f).replace(/\\/g, '/');
  const src = fs.readFileSync(f, 'utf8');
  if (!/\bfl-|Beaver/.test(src)) continue;
  const out = LAYOUT_PAGES.has(rel) ? layoutPage(src) : simplePage(src, /^(quote-test\/)?thank-you(-2)?\/index\.html$/.test(rel));
  fs.writeFileSync(f, out); changed++;
  const left = (out.match(/\bfl-[a-z0-9_-]+|FLBuilder|Beaver/g) || []).length;
  console.log(rel.padEnd(42), LAYOUT_PAGES.has(rel) ? 'layout' : 'simple', 'left:', left);
}
// theme stylesheets: the wrapper class sp-bb becomes sp-layout; the files get new hashed names so cached copies are not reused
import crypto from 'node:crypto';
const cssDir = path.join(PUB, 'assets', 'css'); const renames = new Map();
for (const f of fs.readdirSync(cssDir)) {
  const fp = path.join(cssDir, f); if (!f.endsWith('.css')) continue;
  const t = fs.readFileSync(fp, 'utf8'); if (!/\bsp-bb\b|\bfl-/.test(t)) continue;
  // filterCss also drops the rules that only reset BB padding on the full-width pages
  const nt = filterCss(t.replace(/\bsp-bb\b/g, 'sp-layout')); const hash = crypto.createHash('sha1').update(nt).digest('hex').slice(0, 10);
  const nn = f.replace(/[0-9a-f]{10}(?=\.css$)/, hash); fs.writeFileSync(path.join(cssDir, nn), nt); fs.rmSync(fp); renames.set(f, nn);
}
if (renames.size) for (const f of walk(PUB)) { let t = fs.readFileSync(f, 'utf8'), c = t; for (const [o, n] of renames) c = c.split(o).join(n); if (c !== t) fs.writeFileSync(f, c); }
console.log('css renamed:', [...renames].map(([o, n]) => o + ' -> ' + n).join('; '));
// builder cache scripts (not linked from any page)
const cache = path.join(PUB, 'wp-content', 'uploads', 'bb-plugin');
if (fs.existsSync(cache)) { fs.rmSync(cache, { recursive: true, force: true }); console.log('removed wp-content/uploads/bb-plugin'); }
console.log('pages changed:', changed);
