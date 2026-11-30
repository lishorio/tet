#!/usr/bin/env python3
"""Generate absolute SEO URLs for the actual public GitHub Pages site."""
import argparse, json, re, html
from pathlib import Path
from urllib.parse import urlsplit
from xml.sax.saxutils import escape
parser=argparse.ArgumentParser()
parser.add_argument('url', help='Public site URL, e.g. https://account.github.io/repository/')
parser.add_argument('--root', default='.')
args=parser.parse_args(); parts=urlsplit(args.url.strip())
if parts.scheme not in ('https','http') or not parts.netloc or parts.query or parts.fragment or parts.username or parts.password or 'example.invalid' in parts.netloc or 'YOUR-' in parts.netloc:
    parser.error('Use the real absolute public site URL, without query or fragment.')
base=args.url.strip().rstrip('/')+'/'
root=Path(args.root); page=root/'index.html'; s=page.read_text(encoding='utf-8'); url=html.escape(base,quote=True); cover=html.escape(base+'assets/social-cover.jpg',quote=True)
tags=f'<link rel="canonical" href="{url}">\n  <meta property="og:url" content="{url}">\n  <meta property="og:image" content="{cover}">\n  <meta property="og:image:type" content="image/jpeg">\n  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">\n  <meta property="og:image:alt" content="Современный интерьер с напольным покрытием">\n  <meta name="twitter:image" content="{cover}">'
pat=r'<!-- SEO_DEPLOY_TAGS -->.*?<!-- /SEO_DEPLOY_TAGS -->'
block='<!-- SEO_DEPLOY_TAGS -->\n  '+tags+'\n  <!-- /SEO_DEPLOY_TAGS -->'
if re.search(pat,s,re.S): s=re.sub(pat,lambda _:block,s,flags=re.S)
else: s=s.replace('<!-- SEO_DEPLOY_TAGS -->',block)
m=re.search(r'(<script type="application/ld\+json">)\s*(.*?)\s*(</script>)',s,re.S); data=json.loads(m[2]);data.update({'url':base,'@id':base+'#store','image':base+'assets/social-cover.jpg','logo':base+'assets/favicon.svg'});s=s[:m.start()]+m[1]+'\n'+json.dumps(data,ensure_ascii=False,indent=2).replace('</','<\\/')+'\n  '+m[3]+s[m.end():]
page.write_text(s,encoding='utf-8')
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>'+escape(base)+'</loc></url>\n</urlset>\n',encoding='utf-8')
(root/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n',encoding='utf-8')
print('SEO prepared:',base)
