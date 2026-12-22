"""One-off, idempotent JSON-LD upgrade for the indexable pages (22 Dec 2026). Run from the repo root: python tools/schema-upgrade.py
Markup only, plus one new author page (/about-us/stephen-reed/) and a "Written by" link in each guide's byline.
Re-run after tools/guides/build.py, which regenerates the guides without these additions."""
import io, json, os, re
from html import escape

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'public'))
SITE = 'https://simpleincomeprotection.co.uk'
ORG, WEB = SITE + '/#organization', SITE + '/#website'
PERSON_URL = SITE + '/about-us/stephen-reed/'
PERSON_ID = PERSON_URL + '#person'
IMG = {"@type": "ImageObject", "url": SITE + "/assets/img/sip-share-1200x630.webp", "width": 1200, "height": 630}
LD = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)
rd = lambda p: io.open(os.path.join(ROOT, p), encoding='utf-8', newline='').read()
def wr(p, t):
    full = os.path.join(ROOT, p); os.makedirs(os.path.dirname(full), exist_ok=True)
    io.open(full, 'w', encoding='utf-8', newline='\n').write(t)

PERSON = {"@type": "Person", "@id": PERSON_ID, "name": "Stephen Reed", "jobTitle": "Director", "url": PERSON_URL,
          "worksFor": {"@id": ORG}, "sameAs": ["https://www.linkedin.com/in/stephenmreed/"]}

def load(path):
    h = rd(path)
    return h, json.loads(LD.search(h).group(1))
def save(path, h, j):
    ld = '<script type="application/ld+json">%s</script>' % json.dumps(j, ensure_ascii=False, separators=(',', ':'))
    wr(path, LD.sub(lambda m: ld, h, count=1))
def node(g, t):
    return next((n for n in g if t in ([n['@type']] if isinstance(n['@type'], str) else n['@type'])), None)
def upsert(g, n):
    g[:] = [x for x in g if x.get('@id') != n['@id']] + [n]
def crumbs(url, items):
    return {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + p} for i, (n, p) in enumerate(items)]}

# --- guides ---
slugs = []
for d in sorted(os.listdir(os.path.join(ROOT, 'guides'))):
    if not os.path.isfile(os.path.join(ROOT, 'guides', d, 'index.html')): continue
    path = 'guides/%s/index.html' % d
    h, j = load(path); g = j['@graph']
    url = SITE + '/guides/%s/' % d
    wp = node(g, 'WebPage'); art = node(g, 'Article')
    wp['primaryImageOfPage'] = IMG
    wp['breadcrumb'] = {"@id": url + "#breadcrumb"}
    art['@id'] = url + '#article'
    art['author'] = {"@id": PERSON_ID}
    art['image'] = IMG
    art['isPartOf'] = {"@id": url + "#webpage"}
    wp['mainEntity'] = {"@id": url + "#article"}
    wp['datePublished'], wp['dateModified'] = art['datePublished'], art['dateModified']
    upsert(g, PERSON)
    h2 = re.sub(r'(<p class="updated">Updated [^<]*?)(</p>)', lambda m: m.group(1) + ' &middot; Written by <a href="/about-us/stephen-reed/">Stephen Reed</a>' + m.group(2) if 'Written by' not in m.group(1) else m.group(0), h, count=1)
    save(path, h2, j)
    slugs.append(d)

# --- guides index: CollectionPage + ItemList of the guides listed on the page ---
h, j = load('guides/index.html'); g = j['@graph']
url = SITE + '/guides/'
wp = node(g, 'CollectionPage') or node(g, 'WebPage')
items = re.findall(r'<li><a href="/guides/([^/"]+)/">([^<]*)</a>', h)
wp['@type'] = 'CollectionPage'
wp['primaryImageOfPage'] = IMG
wp['breadcrumb'] = {"@id": url + "#breadcrumb"}
wp['mainEntity'] = {"@id": url + "#list"}
upsert(g, {"@type": "ItemList", "@id": url + "#list", "name": "Income protection guides", "numberOfItems": len(items),
           "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": SITE + '/guides/%s/' % s, "name": re.sub('&amp;', '&', n).replace('&rsquo;', '’')} for i, (s, n) in enumerate(items)]})
save('guides/index.html', h, j)
assert sorted(s for s, _ in items) == sorted(slugs), 'guides index does not list every guide'

# --- other indexable pages: breadcrumbs + primary image ---
BC = {
    'quote': [('Home', '/'), ('Get an income protection quote', '/quote/')],
    'income-protection/get-quote': [('Home', '/'), ('Income protection', '/income-protection/'), ('Get an income protection quote', '/income-protection/get-quote/')],
    'self-employed-quote': [('Home', '/'), ('Self-employed income protection', '/self-employed/'), ('Get a self-employed income protection quote', '/self-employed-quote/')],
    'income-protection-cover': [('Home', '/'), ('Income protection cover quote', '/income-protection-cover/')],
    'income-protection': [('Home', '/'), ('What is income protection?', '/income-protection/')],
    'self-employed': [('Home', '/'), ('Self-employed income protection', '/self-employed/')],
    'contact-us': [('Home', '/'), ('Contact us', '/contact-us/')],
    'cookie-policy': [('Home', '/'), ('Cookie policy', '/cookie-policy/')],
    'privacy-policy': [('Home', '/'), ('Privacy policy', '/privacy-policy/')],
    'terms-and-conditions': [('Home', '/'), ('Terms and conditions', '/terms-and-conditions/')],
}
for p, items in BC.items():
    path = p + '/index.html'
    h, j = load(path); g = j['@graph']
    url = SITE + '/' + p + '/'
    wp = [n for n in g if n.get('@id') == url + '#webpage'][0]
    wp['primaryImageOfPage'] = IMG
    wp['breadcrumb'] = {"@id": url + "#breadcrumb"}
    upsert(g, crumbs(url, items))
    save(path, h, j)
h, j = load('index.html')
node(j['@graph'], 'WebPage')['primaryImageOfPage'] = IMG
save('index.html', h, j)

# --- author page, built from the guides index shell ---
tpl, _ = load('guides/index.html')
head = tpl[:tpl.index('<body')]
top = tpl[tpl.index('<body'):tpl.index('<main')]
foot = tpl[tpl.index('<footer>'):]
title = 'Stephen Reed, Director | Simple Income Protection'
desc = 'Stephen Reed is the director of Blab Media Ltd, which runs Simple Income Protection. Background and experience in online comparison services.'
h = head
h = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % escape(title, False), h)
for attr in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
    h = re.sub(r'(<meta %s content=")[^"]*(")' % attr, lambda m: m.group(1) + escape(desc) + m.group(2), h)
for attr in ('property="og:title"', 'name="twitter:title"'):
    h = re.sub(r'(<meta %s content=")[^"]*(")' % attr, lambda m: m.group(1) + escape(title) + m.group(2), h)
h = re.sub(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + PERSON_URL + m.group(2), h)
h = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + PERSON_URL + m.group(2), h)
_, base = load('guides/index.html')
nodes = [n for n in base['@graph'] if n['@id'] in (ORG, WEB)] + [
    {"@type": "ProfilePage", "@id": PERSON_URL + "#webpage", "url": PERSON_URL, "name": title, "description": desc, "isPartOf": {"@id": WEB},
     "about": {"@id": ORG}, "inLanguage": "en-GB", "primaryImageOfPage": IMG, "breadcrumb": {"@id": PERSON_URL + "#breadcrumb"}, "mainEntity": {"@id": PERSON_ID}},
    crumbs(PERSON_URL, [('Home', '/'), ('Stephen Reed', '/about-us/stephen-reed/')]), PERSON]
ld = '<script type="application/ld+json">%s</script>' % json.dumps({"@context": "https://schema.org", "@graph": nodes}, ensure_ascii=False, separators=(',', ':'))
h = LD.sub(lambda m: ld, h, count=1)
if 'sip-guides-v1.css' not in h:
    h = h.replace('</head>', '<link rel="stylesheet" href="/assets/css/sip-guides-v1.css">\n</head>')
band = ('<section class="sp-band"><div class="wrap"><nav class="sip-bc" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Stephen Reed</span></nav><h1>About Stephen Reed</h1></div></section>')
inner = ('<p>Stephen Reed is the founder and director of Blab Media Ltd, the company behind Simple Income Protection.</p>'
         '<p>Through Blab Media Ltd, Stephen has over 9 years&rsquo; experience operating online customer introduction and comparison services, connecting consumers with specialist providers.</p>'
         '<p><a href="https://www.linkedin.com/in/stephenmreed/" rel="noopener" target="_blank">Stephen on LinkedIn</a></p>')
wr('about-us/stephen-reed/index.html', h + top + '<main id="main" class="sp-main">' + band + '<div class="sp-wrap"><article class="sp-card sp-prose guide">' + inner + '</article></div></main>' + foot)

sm = rd('sitemap.xml')
if PERSON_URL + '<' not in sm:
    wr('sitemap.xml', sm.replace('</urlset>', '<url><loc>%s</loc><lastmod>2026-12-22</lastmod></url>\n</urlset>' % PERSON_URL))
print('done', len(slugs), 'guides')
