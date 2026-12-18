"""Genereert js/data/leerdoelen.js uit het kerndoelen-overzicht (xlsx).

Gebruik:  python3 tools/genereer-leerdoelen.py "pad/naar/Overzicht conceptkerndoelen.xlsx"
Vereist:  pip install openpyxl
Het leerlingoverzicht hoort NIET in deze repo; alleen de kerndoelen worden verwerkt.
"""
import collections
import json
import pathlib
import sys

import openpyxl

STATUS = {"Afgerond": "afgerond", "Mee bezig": "bezig", "Niet gestart": "niet-gestart"}
OUT = pathlib.Path(__file__).resolve().parent.parent / "js" / "data" / "leerdoelen.js"

HEADER = """// Conceptkerndoelen digitale geletterdheid (SLO), gekoppeld aan de jaarplanning ICT.
// Bron: "Overzicht conceptkerndoelen digitale geletterdheid ICT.xlsx" (projectbestand).
// Gegenereerd; pas de bron aan en genereer opnieuw met tools/genereer-leerdoelen.py.
//
// id        stabiele sleutel voor tags in module-register.js (bijv. "21B-2")
// status    afgerond | bezig | niet-gestart  (stand in de huidige jaarplanning)
"""


def main(path):
    ws = openpyxl.load_workbook(path, data_only=True).worksheets[0]
    count = collections.Counter()
    kern, doelen = {}, []
    for r in list(ws.iter_rows(values_only=True))[1:]:
        if not r[1]:
            continue
        code, naam = [s.strip() for s in r[1].split(":", 1)]
        count[code] += 1
        kern.setdefault(code, {"code": code, "naam": naam, "domein": r[0].strip()})
        doelen.append({
            "id": f"{code}-{count[code]}",
            "kerndoel": code,
            "omschrijving": r[2].strip(),
            "niveau": "basis" if r[3] == "Basis" else "havo-vwo",
            "klas1": (r[4] or "").strip() or None,
            "klas2": (r[5] or "").strip() or None,
            "status": STATUS.get(r[6], "niet-gestart"),
            "burgerschap": [s.strip() for s in (r[8] or "").split(",") if s.strip()],
        })
    domeinen = list(dict.fromkeys(k["domein"] for k in kern.values()))
    dump = lambda o: json.dumps(o, ensure_ascii=False, indent=2)
    OUT.write_text(
        HEADER
        + f"\nexport const DOMEINEN = {dump(domeinen)};\n"
        + f"\nexport const KERNDOELEN = {dump(list(kern.values()))};\n"
        + f"\nexport const LEERDOELEN = {dump(doelen)};\n"
        + "\nexport const leerdoelById = new Map(LEERDOELEN.map((d) => [d.id, d]));\n"
        + "export const kerndoelByCode = new Map(KERNDOELEN.map((k) => [k.code, k]));\n",
        encoding="utf-8",
    )
    print(f"{len(doelen)} leerdoelen geschreven naar {OUT}")


if __name__ == "__main__":
    main(sys.argv[1])
