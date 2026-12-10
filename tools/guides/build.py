"""Builds public/guides/ from content.py, borrowing the head, header and footer of /privacy-policy/.
Also adds the guides to sitemap.xml and llms.txt. Run from the repo root: python tools/guides/build.py"""
import io, json, os, re, sys
from html import escape
sys.path.insert(0, os.path.dirname(__file__))
from content import GUIDES, SOURCES

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'public'))
SITE = 'https://simpleincomeprotection.co.uk'
DATE, SHOWN = '2026-12-10', '10 December 2026'
rd = lambda p: io.open(os.path.join(ROOT, p), encoding='utf-8', newline='').read()
def wr(p, t):
    full = os.path.join(ROOT, p); os.makedirs(os.path.dirname(full), exist_ok=True)
    io.open(full, 'w', encoding='utf-8', newline='\n').write(t)

tpl = rd('privacy-policy/index.html').replace('\r\n', '\n')
head = tpl[:tpl.index('<body')]
top = tpl[tpl.index('<body'):tpl.index('<main')]
top = re.sub(r'<body class="[^"]*"', '<body class="sp"', top)
foot = tpl[tpl.index('<footer>'):]
graph = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', head, re.S).group(1))['@graph']
base_nodes = [n for n in graph if n.get('@id', '').endswith(('#organization', '#website'))]
BY = {g['slug']: g for g in GUIDES}

def page(path, title, desc, h1, crumbs, inner, extra_nodes):
    url = SITE + path
    h = head
    h = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % escape(title, False), h)
    for attr in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        h = re.sub(r'(<meta %s content=")[^"]*(")' % attr, lambda m: m.group(1) + escape(desc) + m.group(2), h)
    for attr in ('property="og:title"', 'name="twitter:title"'):
        h = re.sub(r'(<meta %s content=")[^"]*(")' % attr, lambda m: m.group(1) + escape(title) + m.group(2), h)
    h = re.sub(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + url + m.group(2), h)
    h = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + url + m.group(2), h)
    nodes = base_nodes + [
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": title, "description": desc, "isPartOf": {"@id": SITE + "/#website"}, "inLanguage": "en-GB"},
        {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + p} for i, (n, p) in enumerate(crumbs)]},
    ] + extra_nodes
    ld = '<script type="application/ld+json">%s</script>' % json.dumps({"@context": "https://schema.org", "@graph": nodes}, ensure_ascii=False)
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: ld, h, flags=re.S)
    h = h.replace('</head>', '<link rel="stylesheet" href="/assets/css/sip-guides-v1.css">\n</head>')
    trail = '<span>/</span>'.join('<a href="%s">%s</a>' % (p, escape(n, False)) for n, p in crumbs[:-1])
    band = ('<section class="sp-band"><div class="wrap"><nav class="sip-bc" aria-label="Breadcrumb">%s<span>/</span><span aria-current="page">%s</span></nav><h1>%s</h1></div></section>'
            % (trail, escape(crumbs[-1][0], False), escape(h1, False)))
    wr(path.strip('/') + '/index.html', h + top + '<main id="main" class="sp-main">' + band + '<div class="sp-wrap"><article class="sp-card sp-prose guide">' + inner + '</article></div></main>' + foot)

def cards(slugs):
    return '<ul class="cards">' + ''.join('<li><a href="/guides/%s/">%s</a><span>%s</span></li>' % (s, escape(BY[s]['h1'], False), escape(BY[s]['card'], False)) for s in slugs) + '</ul>'

def cta(g):
    href, h, p = g.get('cta', ('/quote/', 'Compare income protection quotes', 'Answer a few quick questions. It’s free, with no obligation to buy.'))
    return '<div class="guide-cta"><h2>%s</h2><p>%s</p><a href="%s">Compare Quotes Now</a></div>' % (h, p, href)

for g in GUIDES:
    path = '/guides/%s/' % g['slug']
    src = ''.join('<li><a href="%s" rel="noopener" target="_blank">%s</a></li>' % (SOURCES[k][1], escape(SOURCES[k][0], False)) for k in g['sources'])
    inner = ('<p class="updated">Updated %s</p><p class="answer">%s</p>' % (SHOWN, g['answer'])) + g['body'] + cta(g) \
        + '<div class="sources"><h2>Sources</h2><ul>%s</ul></div>' % src \
        + '<div class="related"><h2>Related guides</h2>%s</div>' % cards(g['related'])
    art = {"@type": "Article", "headline": g['h1'], "description": g['desc'], "datePublished": DATE, "dateModified": DATE, "inLanguage": "en-GB",
           "mainEntityOfPage": {"@id": SITE + path + "#webpage"}, "author": {"@id": SITE + "/#organization"}, "publisher": {"@id": SITE + "/#organization"},
           "image": SITE + "/assets/img/sip-share-1200x630.webp"}
    page(path, g['title'], g['desc'], g['h1'], [('Home', '/'), ('Guides', '/guides/'), (g['h1'], path)], inner, [art])

GROUPS = [
    ('The basics', ['what-is-income-protection-insurance', 'is-income-protection-worth-it', 'what-affects-the-cost-of-income-protection', 'income-protection-deferred-periods']),
    ('Sick pay', ['statutory-sick-pay-and-income-protection', 'long-term-sick-pay', 'sick-pay-if-you-are-self-employed']),
    ('What it covers', ['does-income-protection-cover-redundancy', 'income-protection-and-pre-existing-conditions', 'is-income-protection-taxable']),
    ('Similar products', ['income-protection-vs-critical-illness-cover', 'wage-protection-insurance']),
]
assert sorted(s for _, l in GROUPS for s in l) == sorted(BY)
inner = '<p class="answer">Plain answers about sick pay and income protection: what you’d get if you couldn’t work, and what the insurance does and doesn’t cover.</p>' \
    + ''.join('<h2>%s</h2>%s' % (n, cards(l)) for n, l in GROUPS) + cta({})
page('/guides/', 'Income Protection Guides | Simple Income Protection', 'Plain-English guides to income protection and sick pay: costs, waiting periods, tax, the self-employed and what the cover leaves out.',
     'Income protection guides', [('Home', '/'), ('Guides', '/guides/')], inner, [])

paths = ['/guides/'] + ['/guides/%s/' % g['slug'] for g in GUIDES]
sm = rd('sitemap.xml')
new = ''.join('<url><loc>%s%s</loc><lastmod>%s</lastmod></url>\n' % (SITE, p, DATE) for p in paths if SITE + p + '<' not in sm)
if new: wr('sitemap.xml', sm.replace('</urlset>', new + '</urlset>'))
ll = rd('llms.txt').replace('\r\n', '\n')
if '/guides/' not in ll:
    lines = ''.join('- [%s](%s/guides/%s/): %s\n' % (g['h1'], SITE, g['slug'], g['card']) for g in GUIDES)
    ll = ll.replace('## Guides\n', '## Guides\n- [All guides](%s/guides/)\n%s' % (SITE, lines))
    wr('llms.txt', ll)
print('built', len(paths), 'pages')
