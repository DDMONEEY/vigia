#!/usr/bin/env python3
"""Reescreve SOMENTE o <head> do index.html do eVigia (o FAQPage é gerado a partir da seção #faq atual)."""
import re, json, html, os, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "index.html")
src = open(P, encoding="utf-8").read()
URL = "https://evigia.quorix.com.br/"
TITLE = "Software de Monitoramento de Funcionários para PMEs | eVigia"
DESC = ("Monitore a produtividade, bloqueie pendrive, sites e programas e receba alertas na hora. "
        "A partir de R$ 19,90 por máquina. Teste grátis por 7 dias.")
OG_TITLE = "eVigia: monitoramento de computadores de funcionários"
OG_DESC = "Veja tudo. Bloqueie o que importa. Aja na hora. Produtividade, bloqueio de pendrive, sites e programas e alertas em tempo real. Teste grátis por 7 dias."
IMG = URL + "assets/og.png"
IMG_ALT = "eVigia: veja tudo, bloqueie o que importa, aja na hora. Monitoramento de computadores da empresa."
assert len(TITLE) <= 60 and len(DESC) <= 155, (len(TITLE), len(DESC))

faq_sec = re.search(r'<section[^>]*id="faq".*?</section>', src, re.S).group(0)
clean = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()
faqs = [(clean(q), clean(a)) for q, a in re.findall(r"<details[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>", faq_sec, re.S)]
assert faqs, "FAQ não encontrado"

org = {"@context": "https://schema.org", "@type": "Organization", "@id": URL + "#organization",
       "name": "eVigia", "url": URL, "logo": URL + "assets/apple-touch-icon.png", "image": IMG,
       "email": "contato@evigia.com.br",
       "description": "Software brasileiro de monitoramento de computadores de funcionários para pequenas e médias empresas."}
site = {"@context": "https://schema.org", "@type": "WebSite", "@id": URL + "#website", "url": URL,
        "name": "eVigia", "inLanguage": "pt-BR", "publisher": {"@id": URL + "#organization"}}
app = {"@context": "https://schema.org", "@type": "SoftwareApplication", "@id": URL + "#software",
       "name": "eVigia", "url": URL, "image": IMG,
       "description": "Monitoramento de computadores de funcionários para PMEs: produtividade, bloqueio de pendrive/USB, bloqueio de sites e programas, alertas de palavras-chave pesquisadas, capturas de tela e telas ao vivo. Agente para Windows com painel web.",
       "applicationCategory": "BusinessApplication", "operatingSystem": "Windows", "inLanguage": "pt-BR",
       "featureList": ["Monitoramento de produtividade", "Bloqueio de pendrive e dispositivos USB",
                       "Bloqueio de sites e programas", "Alertas de palavras-chave pesquisadas",
                       "Capturas de tela", "Telas ao vivo", "Painel web"],
       "publisher": {"@id": URL + "#organization"},
       "offers": {"@type": "AggregateOffer", "lowPrice": "19.90", "highPrice": "39.90",
                  "priceCurrency": "BRL", "offerCount": 3, "url": URL + "#planos"}}
faq = {"@context": "https://schema.org", "@type": "FAQPage", "@id": URL + "#faq",
       "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}

def ld(o):
    body = json.dumps(o, ensure_ascii=False, indent=2).replace("</", "<\\/")
    body = "\n".join("  " + l for l in body.splitlines())
    return '  <script type="application/ld+json">\n' + body + "\n  </script>"
e = lambda s: html.escape(s, quote=True)
head = f'''<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(TITLE)}</title>
  <meta name="description" content="{e(DESC)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="{URL}">

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="eVigia">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:url" content="{URL}">
  <meta property="og:title" content="{e(OG_TITLE)}">
  <meta property="og:description" content="{e(OG_DESC)}">
  <meta property="og:image" content="{IMG}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{e(IMG_ALT)}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{e(OG_TITLE)}">
  <meta name="twitter:description" content="{e(OG_DESC)}">
  <meta name="twitter:image" content="{IMG}">
  <meta name="twitter:image:alt" content="{e(IMG_ALT)}">

  <meta name="theme-color" content="#070C18">
  <link rel="icon" href="assets/logo.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">

  <!-- Dados estruturados (JSON-LD). O FAQPage deve espelhar a seção #faq do body. -->
{ld(org)}
{ld(site)}
{ld(app)}
{ld(faq)}
</head>'''
# relê na hora de gravar para não atropelar edições paralelas do <body>
cur = open(P, encoding="utf-8").read()
new, n = re.subn(r"<head>.*?</head>", lambda m: head, cur, count=1, flags=re.S)
assert n == 1
tmp = P + ".tmp"; open(tmp, "w", encoding="utf-8").write(new); os.replace(tmp, P)
print("title", len(TITLE), "| description", len(DESC), "| og:title", len(OG_TITLE), "| og:description", len(OG_DESC), "| FAQs", len(faqs))
