#!/usr/bin/env python3
"""LotoLeidsa Lab — recoge el último sorteo y lo añade al CSV (stdlib).

Fuentes (nunca se scrapea leidsa.com):
  1ª  https://labanca.do/api/draws/latest.json — JSON público permitido
      explícitamente por su robots.txt, datos CC BY 4.0
      (https://creativecommons.org/licenses/by/4.0/; atribución en el
      CSV, en web/api/*.json y en web/feed.xml).
  2ª  https://elnumerodehoy.com/leidsa/loto-mas/{fecha} — página por
      fecha del "Loto Más" (6 principales + Más + Súper Más), verificada
      el 2026-12-11 contra el sorteo 2026-12-05. Su robots.txt permite
      todo salvo /admin, /cuenta, /ir/, /buscar.

Regla estricta: solo se añade el sorteo si AMBAS fuentes coinciden y
pasa la validación (6 distintos 1-40, Más 1-12, Súper Más 1-15, fecha
miércoles/sábado, más nueva que la última del CSV, sin duplicar). Si la
segunda fuente no está disponible o discrepa, no se cambia nada.
--allow-single-source existe solo para uso manual con revisión humana
explícita; el workflow programado NO lo usa.

Códigos de salida (contrato para el workflow):
  0  sin novedad (NO_NEW_DRAW) o sorteo añadido correctamente
  2  validación / segunda fuente / red: no se cambió nada

Uso:
    python3 tools/fetch_latest.py [--dry-run] [--csv RUTA] [--root DIR]
        [--second-source-url URL] [--allow-single-source]
        [--pr-body-file RUTA]
        [--fixture JSON] [--fixture-second HTML]
        [--skip-second-source-for-test]

--fixture lee el JSON de labanca.do desde un archivo (pruebas); con
fixture la segunda fuente solo se salta con --fixture-second o con
--skip-second-source-for-test (solo para pruebas, nunca en producción).
La URL de la segunda fuente puede fijarse con --second-source-url o la
variable de entorno LOTO_SECOND_SOURCE_URL (plantilla con {fecha}).

Aviso: historia descriptiva, NO predicción; 6/6 = 1 en 3.838.380 para
cualquier boleto. El resultado oficial de LEIDSA siempre prevalece.
Licencia del código: Apache 2.0 (ver LICENSE).
"""
import argparse
import html as html_mod
import json
import os
import re
import sys
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_data  # noqa: E402

LABANCA_URL = "https://labanca.do/api/draws/latest.json"
SECOND_SOURCE_TEMPLATE = "https://elnumerodehoy.com/leidsa/loto-mas/{fecha}"
FUENTE = "labanca.do (CC BY 4.0) + elnumerodehoy.com"
FUENTE_SINGLE = "labanca.do (CC BY 4.0) [fuente única, revisión manual]"
USER_AGENT = ("LotoLeidsaLab/1.3 (+https://hackingbyjt.github.io/"
              "loto-leidsa-lab/; historia descriptiva, no predicción)")

EXIT_OK = 0
EXIT_VALIDATION = 2


class FetchError(Exception):
    """Fallo de validación/segunda fuente/red: salir 2 sin cambiar nada."""


def http_get(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT,
                                               "Accept": "application/json, "
                                                         "text/html"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode("utf-8", errors="replace")
    except (urllib.error.URLError, OSError) as e:
        raise FetchError(f"No se pudo descargar {url}: {e}")


def parse_labanca(payload):
    """Extrae el sorteo Loto de Leidsa del JSON de labanca.do."""
    try:
        data = json.loads(payload)
    except json.JSONDecodeError as e:
        raise FetchError(f"JSON de labanca.do ilegible: {e}")
    entries = data.get("draws") if isinstance(data, dict) else None
    if not isinstance(entries, list):
        raise FetchError("JSON de labanca.do sin lista 'draws'")
    for entry in entries:
        if (isinstance(entry, dict)
                and entry.get("lottery_slug") == "leidsa"
                and entry.get("game_slug") == "loto"):
            break
    else:
        raise FetchError("labanca.do no trae entrada leidsa/loto")
    fecha = entry.get("draw_date")
    numbers = entry.get("numbers")
    if not isinstance(fecha, str) or not isinstance(numbers, list) \
            or len(numbers) != 8:
        raise FetchError(f"Entrada leidsa/loto inesperada: {entry!r}")
    try:
        values = [int(str(x).strip()) for x in numbers]
    except ValueError:
        raise FetchError(f"Números no enteros en labanca.do: {numbers!r}")
    return {"fecha": fecha, "numeros": sorted(values[:6]),
            "mas": values[6], "supermas": values[7]}


def parse_second_source(page_html, expected):
    """Comprueba que la página de la 2ª fuente confirma el sorteo.

    Se exige la marca «Confirmado» y que la secuencia exacta de 8
    números (6 principales en cualquier orden + Más + Súper Más)
    aparezca en el texto visible. Si la página dice «verificando» o
    los números no aparecen, no hay confirmación.
    """
    text = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", page_html)
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    text = html_mod.unescape(text)
    if "verificando" in text.lower() and "confirmado" not in text.lower():
        raise FetchError("Segunda fuente aún «verificando», sin confirmar")
    if "confirmado" not in text.lower():
        raise FetchError("Segunda fuente sin marca «Confirmado»")
    tokens = [int(t) for t in re.findall(r"\b\d{1,2}\b", text)]
    want_main = sorted(expected["numeros"])
    for i in range(len(tokens) - 7):
        window = tokens[i:i + 8]
        if (sorted(window[:6]) == want_main
                and window[6] == expected["mas"]
                and window[7] == expected["supermas"]):
            return True
    raise FetchError(
        "La segunda fuente no confirma los números "
        f"{want_main} + Más {expected['mas']} + Súper Más "
        f"{expected['supermas']} para {expected['fecha']} "
        "(discrepancia o página aún sin publicar)")


def pr_body(draw, second_source_url):
    nums = ", ".join(str(n) for n in draw["numeros"])
    return f"""## Nuevo sorteo del Loto de Leidsa: {draw['fecha']}

- **Números:** {nums}
- **Más:** {draw['mas']} · **Súper Más:** {draw['supermas']}
- **Fuente 1:** labanca.do `api/draws/latest.json` (CC BY 4.0, atribución incluida)
- **Fuente 2 (contraste):** {second_source_url or '— (fuente única, revisión manual)'}
- Ambas fuentes coinciden y el sorteo pasó la validación estricta
  (6 distintos 1-40, Más 1-12, Súper Más 1-15, miércoles/sábado,
  fecha nueva sin duplicar). No se scrapeó leidsa.com.

Archivos regenerados por `tools/build_data.py`: CSV, `web/data.js`,
`web/api/draws.json`, `web/api/stats.json`, `web/feed.xml`.

### ⚠️ Antes de fusionar
Las cifras de los bloques `sync` de `README.md`,
`docs/INFORME_LOTO_2024_2026.md`, la skill, `data/README.md`,
`tools/README.md`, `web/index.html`/`web/app.js` y el historial del
boleto sugerido en `api/stats.json` **se regeneraron automáticamente**
con este sorteo (`tools/sync_texts.py`, v1.9.0); revisar el diff antes
de fusionar y refrescar a mano `tools/ejemplo-salida*.txt` si se
quiere (salidas de ejemplo, no cifras de portada). Verificar además el resultado
contra el oficial de LEIDSA, que siempre prevalece.

_Historia descriptiva, no predicción: cada sorteo es independiente y
6/6 = 1 en 3.838.380 para cualquier boleto._
"""


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--dry-run", action="store_true",
                    help="validar y reportar sin escribir nada")
    ap.add_argument("--csv", help="CSV a actualizar (defecto: el más "
                                  "reciente en data/loto_leidsa_*.csv)")
    ap.add_argument("--root", default=build_data.project_root(),
                    help="raíz del proyecto (defecto: padre de tools/)")
    ap.add_argument("--second-source-url",
                    default=os.environ.get("LOTO_SECOND_SOURCE_URL"),
                    help="plantilla URL 2ª fuente con {fecha} "
                         "(defecto: elnumerodehoy.com/leidsa/loto-mas/{fecha})")
    ap.add_argument("--allow-single-source", action="store_true",
                    help="SOLO manual con revisión humana: añadir sin "
                         "segunda fuente (el workflow no lo usa)")
    ap.add_argument("--pr-body-file",
                    help="escribir el cuerpo del PR en esta ruta")
    ap.add_argument("--fixture", help="JSON de labanca.do desde archivo "
                                      "(pruebas)")
    ap.add_argument("--fixture-second",
                    help="HTML de la segunda fuente desde archivo (pruebas)")
    ap.add_argument("--skip-second-source-for-test", action="store_true",
                    help="SOLO pruebas con --fixture: saltar 2ª fuente")
    args = ap.parse_args(argv)

    try:
        csv_path = build_data.find_csv(args.root, args.csv)
        existing = build_data.load_draws(csv_path)
        last_fecha = existing[-1]["fecha"]

        if args.fixture:
            with open(args.fixture, encoding="utf-8") as f:
                payload = f.read()
        else:
            payload = http_get(LABANCA_URL)
        draw = parse_labanca(payload)
        # Validación estricta (rango, distintos, mié/sáb) antes de todo.
        build_data.validate_draw(draw["fecha"], draw["numeros"],
                                 draw["mas"], draw["supermas"],
                                 where="labanca.do: ")

        if draw["fecha"] <= last_fecha:
            if draw["fecha"] == last_fecha:
                prev = existing[-1]
                if (prev["numeros"] != draw["numeros"]
                        or prev["mas"] != draw["mas"]
                        or prev["supermas"] != draw["supermas"]):
                    raise FetchError(
                        f"labanca.do discrepa del CSV para {draw['fecha']}: "
                        f"CSV {prev['numeros']}+{prev['mas']}+{prev['supermas']} "
                        f"vs labanca {draw['numeros']}+{draw['mas']}"
                        f"+{draw['supermas']}. No se cambia nada; revisar "
                        "contra el resultado oficial de LEIDSA.")
            print(f"NO_NEW_DRAW: último sorteo de labanca.do "
                  f"{draw['fecha']} ya está en el CSV (último {last_fecha}).")
            return EXIT_OK
        if draw["fecha"] in {d["fecha"] for d in existing}:
            raise FetchError(f"Fecha duplicada: {draw['fecha']}")

        # Segunda fuente: obligatoria salvo flags explícitos.
        second_url = None
        single = False
        if args.fixture and args.skip_second_source_for_test:
            single = True
            print("AVISO: segunda fuente saltada (solo prueba con fixture).")
        elif args.allow_single_source:
            single = True
            print("AVISO: --allow-single-source (revisión humana manual).")
        else:
            template = args.second_source_url or SECOND_SOURCE_TEMPLATE
            second_url = template.replace("{fecha}", draw["fecha"])
            if args.fixture_second:
                with open(args.fixture_second, encoding="utf-8") as f:
                    page = f.read()
            elif args.fixture:
                raise FetchError(
                    "Con --fixture hace falta --fixture-second o "
                    "--skip-second-source-for-test; no se cambia nada.")
            else:
                page = http_get(second_url)
            parse_second_source(page, draw)
            print(f"Segunda fuente confirma: {second_url}")

        nums = ",".join(str(n) for n in draw["numeros"])
        print(f"NEW_DRAW_DATE={draw['fecha']}")
        print(f"NEW_DRAW_NUMBERS={nums}")
        print(f"NEW_DRAW_MAS={draw['mas']}")
        print(f"NEW_DRAW_SUPERMAS={draw['supermas']}")
        if args.dry_run:
            print(f"DRY_RUN: se añadiría {draw['fecha']} {draw['numeros']} "
                  f"Más {draw['mas']} Súper Más {draw['supermas']} a "
                  f"{csv_path}; no se escribió nada.")
            return EXIT_OK

        fuente = FUENTE_SINGLE if single else FUENTE
        with open(csv_path, "rb") as f:
            tail = f.read()[-2:]
        eol = "\r\n" if tail.endswith(b"\r\n") else "\n"
        prefix = "" if tail.endswith(b"\n") else eol
        row = (f"{prefix}{draw['fecha']},"
               f"{','.join(str(n) for n in draw['numeros'])},"
               f"{draw['mas']},{draw['supermas']},{fuente}{eol}")
        with open(csv_path, "a", encoding="utf-8", newline="") as f:
            f.write(row)
        draws, outputs = build_data.build(args.root, csv_path)
        print(f"Añadido {draw['fecha']}: {draw['numeros']} Más {draw['mas']} "
              f"Súper Más {draw['supermas']} (fuente: {fuente})")
        print(f"Sorteos totales: {len(draws)} "
              f"({draws[0]['fecha']} a {draws[-1]['fecha']})")
        for path in outputs:
            print(f"Regenerado: {os.path.relpath(path, args.root)}")
        if args.pr_body_file:
            with open(args.pr_body_file, "w", encoding="utf-8",
                      newline="\n") as f:
                f.write(pr_body(draw, second_url))
            print(f"PR body: {args.pr_body_file}")
        print("Textos sync regenerados automáticamente (v1.9.0); "
              "revisar el diff antes de fusionar.")
        return EXIT_OK
    except (FetchError, build_data.DataError,
            build_data.sync_texts.SyncError, OSError) as e:
        print(f"ERROR: {e}", file=sys.stderr)
        print("No se cambió nada.", file=sys.stderr)
        return EXIT_VALIDATION


if __name__ == "__main__":
    raise SystemExit(main())
