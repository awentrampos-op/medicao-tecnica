"""Escreve em sw.js a lista de arquivos do aplicativo e uma versão calculada pelo conteúdo deles.

    python3 ferramentas/versao.py           atualiza sw.js
    python3 ferramentas/versao.py --confere só confere (sai com erro se estiver desatualizado)
"""
import hashlib
import json
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FIXOS = ["index.html", "estilo.css", "manifest.webmanifest"]


def arquivos():
    pastas = sorted(str(p.relative_to(RAIZ)) for d in ("js", "fontes", "icones") for p in (RAIZ / d).iterdir()
                    if p.suffix in (".js", ".woff2", ".png"))
    return FIXOS + pastas


def main():
    lista = arquivos()
    h = hashlib.sha256()
    for a in lista:
        h.update(a.encode() + b"\0" + (RAIZ / a).read_bytes())
    sw = RAIZ / "sw.js"
    antes = sw.read_text("utf-8")
    novo = re.sub(r'const VERSAO = ".*?";', f'const VERSAO = "{h.hexdigest()[:10]}";', antes)
    novo = re.sub(r"const ARQUIVOS = \[.*?\];", lambda _: "const ARQUIVOS = " + json.dumps(["./"] + lista, indent=2) + ";", novo, flags=re.S)
    if "--confere" in sys.argv:
        if novo != antes:
            sys.exit("sw.js está desatualizado: rode python3 ferramentas/versao.py")
        return
    sw.write_text(novo, "utf-8")
    print("versão", h.hexdigest()[:10], "com", len(lista), "arquivos")


main()
