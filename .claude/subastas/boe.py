#!/usr/bin/env python3
"""Saca del BOE el texto vigente de uno o varios artículos de una norma consolidada.

Uso:  python3 -I .claude/subastas/boe.py <id-BOE> <artículo> [<artículo> ...]
      python3 -I .claude/subastas/boe.py BOE-A-2000-323 669 670 671
      python3 -I .claude/subastas/boe.py BOE-A-1960-10906 noveno      (LPH: los artículos van en letra)
      python3 -I .claude/subastas/boe.py BOE-A-2005-14803 103bis 104bis
      python3 -I .claude/subastas/boe.py BOE-A-1889-4763 1489
      python3 -I .claude/subastas/boe.py BOE-A-2000-323 --indice      (lista los bloques de la norma)

El artículo se busca por su título en el índice de la norma («669», «103bis», «103 bis», «noveno»);
si no aparece así, se pide como id de bloque tal cual («art1489», «dt-9»).
Imprime la última versión de cada artículo con la fecha desde la que está vigente y la norma que lo cambió.
Usa la API de datos abiertos del BOE (legislación consolidada); no necesita clave.
"""
import sys
import urllib.request
import xml.etree.ElementTree as ET

API = "https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{norma}/texto/{ruta}"


def pedir(norma, ruta):
    req = urllib.request.Request(API.format(norma=norma, ruta=ruta), headers={"Accept": "application/xml"})
    return ET.fromstring(urllib.request.urlopen(req, timeout=30).read())


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 1
    norma, articulos = argv[0], argv[1:]
    if articulos == ["--indice"]:
        for b in pedir(norma, "indice").iter("bloque"):
            print(b.findtext("id"), "·", b.findtext("titulo"))
        return 0
    por_titulo = {}
    for b in pedir(norma, "indice").iter("bloque"):
        por_titulo[" ".join((b.findtext("titulo") or "").lower().rstrip(". ").split())] = b.findtext("id")
    for art in articulos:
        nombre = art.lower().replace("bis", " bis").replace("ter", " ter").replace("quater", " quater")
        claves = [" ".join((prefijo + nombre).split()) for prefijo in ("artículo ", "art ", "art. ")]
        bloque = next((por_titulo[c] for c in claves if c in por_titulo), art)
        try:
            raiz = pedir(norma, f"bloque/{bloque}")
        except Exception as e:  # noqa: BLE001 — se informa y se sigue con el resto
            print(f"## {norma} {art}: no se pudo leer ({e})\n")
            continue
        versiones = raiz.findall(".//version")
        if not versiones:
            print(f"## {norma} {art}: sin texto\n")
            continue
        v = versiones[-1]
        print(f"## {norma} · {art} · vigente desde {v.get('fecha_vigencia')} · cambiado por {v.get('id_norma')}")
        for p in v.iter("p"):
            texto = "".join(p.itertext()).strip()
            if texto and "nota" not in (p.get("class") or ""):
                print(texto)
        print()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
