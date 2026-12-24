#!/usr/bin/env python3
"""Monta a cópia do site/ para validação interna em hospedagem estática.

Mantém os endereços de produção (/frota, /css/...), com os avisos de rascunho e
as pendências à vista. Cada pasta/index.html vira pasta.html, para /frota abrir
sem redirecionar. Diferenças em relação ao site:

  - faixa no topo: versão de validação, sem reserva nem pagamento de verdade;
  - fora do Google: X-Robots-Tag, meta robots e robots.txt;
  - ficam de fora os documentos de trabalho (.md, .csv, .json), os parciais e
    a página de Relações com Investidores (decisão G17).

Uso:
    python3 scripts/montar_validacao.py /destino/fora/do/repositorio
"""
import os
import re
import shutil
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(RAIZ, "site")
FORA = {"_parciais", "relacoes-com-investidores"}   # investidores: não publicar (G17)
PUBLICA = (".css", ".js", ".webp", ".png", ".jpg", ".svg", ".otf", ".woff2")
FAIXA = ('<div role="note" style="background:#141517;color:#fff;border-bottom:1px solid #fff;padding:8px 16px;text-align:center;font-size:14px;line-height:20px">'
         "<b>Versão de validação interna.</b> Reservas, pagamentos e candidaturas não são enviados. Não digite dados reais de cartão ou documento.</div>")


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    destino = os.path.abspath(sys.argv[1])
    if os.path.exists(destino):
        sys.exit("O destino já existe: " + destino)
    n = 0
    for base, dirs, files in os.walk(SITE):
        dirs[:] = [d for d in dirs if d not in FORA]
        rel = os.path.relpath(base, SITE).replace(os.sep, "/")
        rel = "" if rel == "." else rel
        for f in files:
            ori = os.path.join(base, f)
            if f.endswith(".html"):
                nome = rel + ".html" if f == "index.html" and rel else (rel + "/" if rel else "") + f
                t = open(ori, encoding="utf-8").read()
                t = re.sub(r'<meta name="robots"[^>]*>', "", t)
                t = t.replace("</head>", '<meta name="robots" content="noindex, nofollow">\n</head>', 1)
                t, k = re.subn(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + FAIXA, t, count=1)
                if not k:
                    sys.exit("sem <body>: " + ori)
                alvo = os.path.join(destino, nome)
                os.makedirs(os.path.dirname(alvo), exist_ok=True)
                open(alvo, "w", encoding="utf-8", newline="\n").write(t)
                n += 1
            elif f.endswith(PUBLICA):
                alvo = os.path.join(destino, "site", rel, f)
                os.makedirs(os.path.dirname(alvo), exist_ok=True)
                shutil.copy2(ori, alvo)
    so_publico = lambda d, fs: [f for f in fs if os.path.isfile(os.path.join(d, f)) and not f.endswith(PUBLICA)]
    shutil.copytree(os.path.join(RAIZ, "css"), os.path.join(destino, "css"), ignore=so_publico)
    for d in ("fonts", "img"):
        shutil.copytree(os.path.join(RAIZ, "assets", d), os.path.join(destino, "assets", d), ignore=so_publico)
    grava = lambda nome, t: open(os.path.join(destino, nome), "w", encoding="utf-8", newline="\n").write(t)
    grava("robots.txt", "User-agent: *\nDisallow: /\n")
    grava("_headers", "/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: same-origin\n")
    grava("_redirects", "/blog/categoria/* /blog 200\n")
    print("%d páginas em %s" % (n, destino))


if __name__ == "__main__":
    main()
