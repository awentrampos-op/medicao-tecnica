"""Gera js/fontepdf.js: a Instrument Sans em dois pesos, sem as tabelas que o PDF não usa, para entrar no PDF.

    python3 ferramentas/fontepdf.py
"""
import base64
import io
import json
import pathlib

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

RAIZ = pathlib.Path(__file__).resolve().parent.parent
saida = {}
for nome, peso in (("r", 450), ("b", 650)):
    f = instantiateVariableFont(TTFont(RAIZ / "fontes/InstrumentSans.woff2"), {"wght": peso})
    f.flavor = None
    o = subset.Options()
    o.layout_features = []
    o.hinting = False
    o.name_IDs = [1, 2]
    s = subset.Subsetter(o)
    s.populate(unicodes=[c for c in f.getBestCmap() if c < 0x3000])
    s.subset(f)
    b = io.BytesIO()
    f.save(b)
    ordem, cmap, esc = f.getGlyphOrder(), f.getBestCmap(), 1000 / f["head"].unitsPerEm
    h, cx = f["hhea"], f["head"]
    saida[nome] = {"d": base64.b64encode(b.getvalue()).decode(), "g": {chr(c): ordem.index(n) for c, n in cmap.items()},
                   "w": [round(f["hmtx"][n][0] * esc) for n in ordem], "a": round(h.ascent * esc), "b": round(h.descent * esc),
                   "x": [round(v * esc) for v in (cx.xMin, cx.yMin, cx.xMax, cx.yMax)]}
txt = '"use strict";\n/* gerado por ferramentas/fontepdf.py: Instrument Sans (SIL OFL 1.1) para o PDF */\nconst FPDF=' + json.dumps(saida, ensure_ascii=False, separators=(",", ":")) + ";\n"
(RAIZ / "js/fontepdf.js").write_text(txt, "utf-8")
print(len(txt), "bytes")
