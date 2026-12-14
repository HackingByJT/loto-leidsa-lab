#!/usr/bin/env python3
"""LotoLeidsa Lab — genera los datos estáticos desde el CSV (solo stdlib).

Lee el CSV de sorteos (data/loto_leidsa_*.csv), valida cada sorteo y
regenera de forma determinista (sin marcas de tiempo de "ahora"; toda
fecha sale de los datos):

  web/data.js          var LOTO_DRAWS = [...] para la web
  web/api/draws.json   todos los sorteos + metadatos (JSON público)
  web/api/stats.json   frecuencias, atraso, chi-cuadrado, probabilidades
                       (incluye secciones "mas" y "supermas" con sus
                       frecuencias, chi-cuadrado y probabilidades exactas
                       individuales y combinadas con el 6/6)
  web/feed.xml         Atom con los últimos 10 sorteos
  web/sitemap.xml      sitemap SEO (v1.6.0); <lastmod> = fecha del
                       último sorteo, determinista (nunca "ahora")
  textos narrativos    bloques sync de README, skill (x2), data/README,
                       tools/README, informe, web/index.html y el
                       diccionario i18n de web/app.js, regenerados por
                       tools/sync_texts.py (v1.9.0); stats.json incluye
                       además historial_sugerido (walk-forward)

Uso:
    python3 tools/build_data.py [ruta/al/csv] [--check] [--root DIR]

--check valida el CSV, que web/sitemap.xml coincide con el generado
desde los datos y que los bloques sync de textos están sincronizados,
sin escribir nada (lo usa CI).
--root es la raíz del proyecto (por defecto, la carpeta padre de tools/).

Aviso de honestidad: esto es historia descriptiva, NO predicción. Cada
sorteo es independiente y acertar los 6 números con un boleto es
1 en 3.838.380 (0,000026%), igual para cualquier boleto. El resultado
oficial de LEIDSA siempre prevalece sobre estos datos.

Atribución: sorteos recientes vía labanca.do (CC BY 4.0,
https://creativecommons.org/licenses/by/4.0/) contrastados con
elnumerodehoy.com; la columna `fuente` del CSV guarda la procedencia
de cada sorteo. Código y datos generados: Apache 2.0 (ver LICENSE).
"""
import argparse
import csv
import glob
import json
import math
import os
import sys
from collections import Counter
from datetime import date
from math import comb
from xml.sax.saxutils import escape as xml_escape

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sync_texts  # noqa: E402

SITE = "https://hackingbyjt.github.io/loto-leidsa-lab/"
DISCLAIMER = (
    "Historia descriptiva, no predicción: cada sorteo es independiente y "
    "acertar los 6 números con un boleto es 1 en 3.838.380 (0,000026%), "
    "igual para cualquier boleto. El resultado oficial de LEIDSA prevalece."
)
LICENSE = "Apache-2.0"
ATTRIBUTION = (
    "Sorteos recientes vía labanca.do (CC BY 4.0, "
    "https://creativecommons.org/licenses/by/4.0/) contrastados con "
    "elnumerodehoy.com; procedencia por sorteo en la columna fuente del CSV."
)
EXPECTED_HEADER = ["fecha", "n1", "n2", "n3", "n4", "n5", "n6",
                   "mas", "supermas", "fuente"]
MESES = ["ene", "feb", "mar", "abr", "may", "jun",
         "jul", "ago", "sep", "oct", "nov", "dic"]


class DataError(ValueError):
    pass


def project_root():
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find_csv(root, arg=None):
    """CSV indicado o el data/loto_leidsa_*.csv más reciente por nombre."""
    if arg:
        for cand in (arg, os.path.join(root, arg)):
            if os.path.isfile(cand):
                return cand
        raise DataError(f"CSV no encontrado: {arg}")
    found = sorted(glob.glob(os.path.join(root, "data", "loto_leidsa_*.csv")))
    if not found:
        raise DataError("No hay data/loto_leidsa_*.csv en " + root)
    return found[-1]


def validate_draw(fecha, numeros, mas, supermas, where=""):
    """Valida un sorteo; lanza DataError si algo no cuadra."""
    try:
        d = date.fromisoformat(fecha)
    except (TypeError, ValueError):
        raise DataError(f"{where}fecha inválida: {fecha!r}")
    if d.weekday() not in (2, 5):  # miércoles o sábado
        raise DataError(f"{where}{fecha} no es miércoles ni sábado")
    if len(numeros) != 6 or len(set(numeros)) != 6:
        raise DataError(f"{where}{fecha}: se esperaban 6 números distintos, "
                        f"llegaron {numeros}")
    if any(not isinstance(n, int) or n < 1 or n > 40 for n in numeros):
        raise DataError(f"{where}{fecha}: números fuera de 1-40: {numeros}")
    if mas is not None and not (isinstance(mas, int) and 1 <= mas <= 12):
        raise DataError(f"{where}{fecha}: Más fuera de 1-12: {mas!r}")
    if supermas is not None and not (isinstance(supermas, int)
                                     and 1 <= supermas <= 15):
        raise DataError(f"{where}{fecha}: Súper Más fuera de 1-15: {supermas!r}")
    return d


def load_draws(csv_path):
    """Lee y valida el CSV completo. Devuelve lista de dicts ordenada."""
    draws = []
    seen = set()
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        if reader.fieldnames != EXPECTED_HEADER:
            raise DataError(f"Cabecera CSV inesperada: {reader.fieldnames} "
                            f"(esperada {EXPECTED_HEADER})")
        for lineno, r in enumerate(reader, start=2):
            where = f"{os.path.basename(csv_path)}:{lineno}: "
            fecha = (r["fecha"] or "").strip()
            try:
                numeros = sorted(int(r[f"n{i}"]) for i in range(1, 7))
                mas = int(r["mas"]) if (r["mas"] or "").strip() else None
                supermas = (int(r["supermas"])
                            if (r["supermas"] or "").strip() else None)
            except ValueError:
                raise DataError(f"{where}valores no numéricos: {r}")
            validate_draw(fecha, numeros, mas, supermas, where)
            if fecha in seen:
                raise DataError(f"{where}fecha duplicada: {fecha}")
            seen.add(fecha)
            draws.append({"fecha": fecha, "numeros": numeros, "mas": mas,
                          "supermas": supermas,
                          "fuente": (r["fuente"] or "").strip()})
    if not draws:
        raise DataError("CSV sin sorteos")
    if [d["fecha"] for d in draws] != sorted(d["fecha"] for d in draws):
        raise DataError("El CSV no está ordenado por fecha ascendente")
    return draws


# --- chi-cuadrado (misma aproximación que tools/analyze.py) -------------

def gammainc_reg(a, x):
    """Gamma incompleta regularizada P(a, x), serie + fracción continua."""
    if x < 0 or a <= 0:
        return float("nan")
    if x == 0:
        return 0.0
    if x < a + 1.0:
        ap, total, delta = a, 1.0 / a, 1.0 / a
        for _ in range(1000):
            ap += 1
            delta *= x / ap
            total += delta
            if abs(delta) < abs(total) * 1e-14:
                break
        return total * math.exp(-x + a * math.log(x) - math.lgamma(a))
    b = x + 1 - a
    c = 1e300
    d = 1 / b
    h = d
    for i in range(1, 1000):
        an = -i * (i - a)
        b += 2
        d = an * d + b
        if abs(d) < 1e-300:
            d = 1e-300
        c = b + an / c
        if abs(c) < 1e-300:
            c = 1e-300
        d = 1 / d
        delta = d * c
        h *= delta
        if abs(delta - 1) < 1e-14:
            break
    q = math.exp(-x + a * math.log(x) - math.lgamma(a)) * h
    return 1.0 - q


def chi2_p_value(chi2, df):
    return 1.0 - gammainc_reg(df / 2.0, chi2 / 2.0)


# --- generación -----------------------------------------------------------

def fecha_es(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} {MESES[d.month - 1]} {d.year}"


def render_data_js(draws, csv_name):
    items = ", ".join(
        json.dumps({"fecha": d["fecha"], "numeros": d["numeros"],
                    "mas": d["mas"], "supermas": d["supermas"]},
                   ensure_ascii=False)
        for d in draws)
    header = (f"/* Datos reales: {len(draws)} sorteos Loto Leidsa, "
              f"{fecha_es(draws[0]['fecha'])} - {fecha_es(draws[-1]['fecha'])}. "
              f"Generado desde data/{csv_name}. "
              f"Historia, no pronostico. Licencia Apache 2.0 (ver LICENSE). */")
    return f"{header}\nvar LOTO_DRAWS = [{items}];\n"


def metadata(draws):
    return {
        "descripcion": "Sorteos históricos del Loto de Leidsa (6 de 40 + "
                       "Más 1-12 + Súper Más 1-15), miércoles y sábados.",
        "disclaimer": DISCLAIMER,
        "licencia": LICENSE,
        "atribucion": ATTRIBUTION,
        "fuente_oficial": "El resultado oficial de LEIDSA prevalece; "
                          "este proyecto no está afiliado a LEIDSA.",
        "sorteos": len(draws),
        "periodo": {"desde": draws[0]["fecha"], "hasta": draws[-1]["fecha"]},
        "ultimo_sorteo": draws[-1]["fecha"],
        "sitio": SITE,
    }


def render_draws_json(draws):
    payload = {"metadatos": metadata(draws), "sorteos": draws}
    return json.dumps(payload, ensure_ascii=False, indent=2) + "\n"


def _prob_entry(denominator):
    p = 1 / denominator
    return {
        "fraccion": f"1/{denominator}",
        "uno_en": denominator,
        "probabilidad": p,
        "porcentaje": p * 100,
    }


def extra_stats(draws, key, maximum, label):
    """Estadística descriptiva de Más (1-12) o Súper Más (1-15).

    Historia, no predicción: cualquier valor tiene la misma probabilidad
    (1/12 el Más, 1/15 el Súper Más) en el próximo sorteo.
    """
    n = len(draws)
    freq, last, faltantes = Counter(), {}, []
    for i, d in enumerate(draws):
        v = d[key]
        if v is None:
            faltantes.append(d["fecha"])
        else:
            freq[v] += 1
            last[v] = i
    valores = sum(freq.values())
    esperado = valores / maximum if valores else 0.0
    chi2 = (sum((freq[k] - esperado) ** 2 / esperado
                for k in range(1, maximum + 1)) if esperado else float("nan"))
    df = maximum - 1
    p = chi2_p_value(chi2, df)
    top = max(range(1, maximum + 1), key=lambda k: (freq[k], -k))
    empatados = [k for k in range(1, maximum + 1) if freq[k] == freq[top]]
    combos = comb(40, 6)
    return {
        "etiqueta": label,
        "rango": [1, maximum],
        "valores": valores,
        "fechas_sin_valor": faltantes,
        "esperado": esperado,
        "esperado_porcentaje": 100 / maximum,
        "numeros": [
            {
                "numero": k,
                "veces": freq[k],
                "porcentaje": freq[k] / valores * 100 if valores else 0.0,
                "ultima_vez": draws[last[k]]["fecha"] if k in last else None,
                "atraso_sorteos": (n - 1 - last[k]) if k in last else n,
            }
            for k in range(1, maximum + 1)
        ],
        "chi_cuadrado": {
            "chi2": chi2,
            "df": df,
            "grados_libertad": df,
            "p": p,
            "p_valor": p,
            "interpretacion": (
                "p > 0.05: la distribución histórica es compatible con "
                "el azar; no predice nada." if p > 0.05 else
                "p <= 0.05: aun así es historia descriptiva, no una "
                "predicción; cada sorteo es independiente."),
        },
        "sugerido_historico": {
            "numero": top,
            "veces": freq[top],
            "porcentaje": freq[top] / valores * 100 if valores else 0.0,
            "empatados": empatados,
            "nota": f"El {label} más frecuente en la historia registrada "
                    f"(desempate por el número menor). Es descriptivo, NO "
                    f"una predicción: su probabilidad es la misma que la "
                    f"de cualquier {label}, 1/{maximum}.",
        },
        "probabilidades_exactas": {
            "acertar": _prob_entry(maximum),
            "seis_de_seis_y_este": _prob_entry(combos * maximum),
            "nota": f"1/{maximum} para cualquier {label}; combinado con "
                    f"el 6/6: 1/({combos} x {maximum}). Igual para "
                    f"cualquier combinación.",
        },
    }


def compute_stats(draws):
    n = len(draws)
    freq, last = Counter(), {}
    for i, d in enumerate(draws):
        for num in d["numeros"]:
            freq[num] += 1
            last[num] = i
    expected = n * 6 / 40
    chi2 = sum((freq[k] - expected) ** 2 / expected for k in range(1, 41))
    top6 = sorted(sorted(range(1, 41), key=lambda k: (-freq[k], k))[:6])
    total_combos = comb(40, 6)
    probabilidades = {}
    for k in range(7):
        p = comb(6, k) * comb(34, 6 - k) / total_combos
        probabilidades[str(k)] = {
            "aciertos": k,
            "probabilidad": p,
            "porcentaje": p * 100,
            "uno_en": (1 / p) if p else None,
        }
    return {
        "metadatos": metadata(draws),
        "sorteos": n,
        "periodo": {"desde": draws[0]["fecha"], "hasta": draws[-1]["fecha"]},
        "esperado_por_numero": expected,
        "esperado_porcentaje_sorteos": 6 / 40 * 100,
        "numeros": [
            {
                "numero": k,
                "veces": freq[k],
                "porcentaje_sorteos": freq[k] / n * 100,
                "ultima_vez": draws[last[k]]["fecha"] if k in last else None,
                "atraso_sorteos": (n - 1 - last[k]) if k in last else n,
            }
            for k in range(1, 41)
        ],
        "chi_cuadrado": {
            "chi2": chi2,
            "grados_libertad": 39,
            "p_valor": chi2_p_value(chi2, 39),
            "interpretacion": "p > 0.05: la distribución histórica es "
                              "compatible con el azar; no predice nada.",
        },
        "boleto_sugerido_historico": {
            "numeros": top6,
            "nota": "Los 6 más frecuentes en la historia registrada. Es "
                    "descriptivo, NO una predicción: su probabilidad de "
                    "6/6 es la misma que la de cualquier boleto, "
                    "1 en 3.838.380.",
        },
        "probabilidades_exactas": {
            "combinaciones_6_de_40": total_combos,
            "seis_de_seis": "1 en 3.838.380 (0,000026%)",
            "por_aciertos": probabilidades,
            "nota": "Hipergeométrica exacta: C(6,k)*C(34,6-k)/C(40,6).",
        },
        "historial_sugerido": sync_texts.history_summary(draws),
        "mas": extra_stats(draws, "mas", 12, "Más"),
        "supermas": extra_stats(draws, "supermas", 15, "Súper Más"),
        "probabilidades_combinadas": {
            "mas": _prob_entry(12),
            "supermas": _prob_entry(15),
            "mas_y_supermas": _prob_entry(12 * 15),
            "seis_de_seis_y_mas": _prob_entry(total_combos * 12),
            "seis_de_seis_y_supermas": _prob_entry(total_combos * 15),
            "seis_de_seis_mas_y_supermas": _prob_entry(total_combos * 12 * 15),
            "nota": "Probabilidades exactas e idénticas para cualquier "
                    "combinación: Más 1/12, Súper Más 1/15, ambos 1/180; "
                    "con el 6/6 se multiplica el denominador C(40,6) "
                    "por 12, 15 o 180. Historia descriptiva, no "
                    "predicción.",
        },
    }


def render_stats_json(draws):
    return json.dumps(compute_stats(draws), ensure_ascii=False, indent=2) + "\n"


def render_feed(draws, limit=10):
    latest = draws[-1]
    updated = f"{latest['fecha']}T20:55:00-04:00"  # hora del sorteo AST
    lines = [
        '<?xml version="1.0" encoding="utf-8"?>',
        '<feed xmlns="http://www.w3.org/2005/Atom">',
        "  <title>LotoLeidsa Lab — últimos sorteos del Loto de Leidsa</title>",
        f"  <subtitle>{xml_escape(DISCLAIMER)}</subtitle>",
        f'  <link href="{SITE}" rel="alternate" type="text/html"/>',
        f'  <link href="{SITE}feed.xml" rel="self" type="application/atom+xml"/>',
        f"  <id>{SITE}feed.xml</id>",
        f"  <updated>{updated}</updated>",
        f"  <rights>{xml_escape(LICENSE)}. {xml_escape(ATTRIBUTION)}</rights>",
    ]
    for d in reversed(draws[-limit:]):
        nums = ", ".join(str(x) for x in d["numeros"])
        mas = d["mas"] if d["mas"] is not None else "—"
        supermas = d["supermas"] if d["supermas"] is not None else "—"
        title = f"Loto Leidsa {d['fecha']}: {nums} · Más {mas} · Súper Más {supermas}"
        summary = (f"Sorteo del {fecha_es(d['fecha'])}: {nums}; Más {mas}; "
                   f"Súper Más {supermas}. {DISCLAIMER}")
        lines += [
            "  <entry>",
            f"    <title>{xml_escape(title)}</title>",
            f'    <link href="{SITE}" rel="alternate" type="text/html"/>',
            f"    <id>{SITE}#sorteo-{d['fecha']}</id>",
            f"    <updated>{d['fecha']}T20:55:00-04:00</updated>",
            f"    <summary>{xml_escape(summary)}</summary>",
            "  </entry>",
        ]
    lines.append("</feed>")
    return "\n".join(lines) + "\n"


SITEMAP_PATHS = ["", "widget.html", "api/draws.json", "api/stats.json",
                 "feed.xml"]


def render_sitemap(draws):
    """Sitemap SEO determinista: lastmod = fecha del último sorteo."""
    lastmod = draws[-1]["fecha"]
    lines = [
        '<?xml version="1.0" encoding="utf-8"?>',
        "<!-- LotoLeidsa Lab: historia descriptiva, no predicción. "
        "6/6 = 1 en 3.838.380 para cualquier boleto. "
        "Generado por tools/build_data.py; licencia Apache 2.0. -->",
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for path in SITEMAP_PATHS:
        lines += [
            "  <url>",
            f"    <loc>{xml_escape(SITE + path)}</loc>",
            f"    <lastmod>{lastmod}</lastmod>",
            "  </url>",
        ]
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def check_sitemap(root, draws):
    """--check también cubre el sitemap: debe existir y coincidir."""
    path = os.path.join(root, "web", "sitemap.xml")
    if not os.path.isfile(path):
        raise DataError("Falta web/sitemap.xml; ejecuta "
                        "python3 tools/build_data.py")
    with open(path, encoding="utf-8") as f:
        actual = f.read()
    if actual != render_sitemap(draws):
        raise DataError("web/sitemap.xml no coincide con el generado "
                        "desde los datos (lastmod = último sorteo); "
                        "ejecuta python3 tools/build_data.py")


def build(root, csv_path):
    """Valida el CSV y regenera datos, feed, sitemap y textos sync."""
    draws = load_draws(csv_path)
    outputs = {
        os.path.join(root, "web", "data.js"):
            render_data_js(draws, os.path.basename(csv_path)),
        os.path.join(root, "web", "api", "draws.json"):
            render_draws_json(draws),
        os.path.join(root, "web", "api", "stats.json"):
            render_stats_json(draws),
        os.path.join(root, "web", "feed.xml"):
            render_feed(draws),
        os.path.join(root, "web", "sitemap.xml"):
            render_sitemap(draws),
    }
    for path, content in outputs.items():
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(content)
    # Textos narrativos sincronizados (v1.9.0): el PR de actualización
    # incluye README/skill/informe/web ya con las cifras nuevas.
    for relpath in sync_texts.apply_sync(root, draws):
        path = os.path.join(root, relpath)
        with open(path, encoding="utf-8") as f:
            outputs[path] = f.read()
    return draws, outputs


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("csv", nargs="?", help="CSV (defecto: el más reciente "
                                           "en data/loto_leidsa_*.csv)")
    ap.add_argument("--check", action="store_true",
                    help="validar el CSV y web/sitemap.xml, sin escribir")
    ap.add_argument("--root", default=project_root(),
                    help="raíz del proyecto (defecto: padre de tools/)")
    args = ap.parse_args(argv)
    try:
        csv_path = find_csv(args.root, args.csv)
        if args.check:
            draws = load_draws(csv_path)
            check_sitemap(args.root, draws)
            changed = sync_texts.apply_sync(args.root, draws, check=True)
            if changed:
                raise DataError(
                    "textos desincronizados: " + ", ".join(changed)
                    + "; ejecuta python3 tools/build_data.py")
            print(f"OK: {len(draws)} sorteos válidos en {csv_path} "
                  f"({draws[0]['fecha']} a {draws[-1]['fecha']}); "
                  f"web/sitemap.xml al día (lastmod "
                  f"{draws[-1]['fecha']}); textos sync al día")
            return 0
        draws, outputs = build(args.root, csv_path)
    except (DataError, sync_texts.SyncError, OSError) as e:
        print(f"ERROR: {e}", file=sys.stderr)
        return 1
    stats = compute_stats(draws)
    print(f"CSV: {csv_path}")
    print(f"Sorteos: {len(draws)} ({draws[0]['fecha']} a {draws[-1]['fecha']})")
    print(f"Chi-cuadrado: chi2 = {stats['chi_cuadrado']['chi2']:.2f}, "
          f"gl = 39, p = {stats['chi_cuadrado']['p_valor']:.3f}")
    print("Boleto histórico (descriptivo, no predicción): "
          f"{stats['boleto_sugerido_historico']['numeros']}")
    for key, label in (("mas", "Más"), ("supermas", "Súper Más")):
        s = stats[key]
        print(f"{label}: {s['valores']} valores, esperado "
              f"{s['esperado']:.2f}, chi2 = {s['chi_cuadrado']['chi2']:.2f}, "
              f"gl = {s['chi_cuadrado']['df']}, "
              f"p = {s['chi_cuadrado']['p']:.3f}, más frecuente "
              f"{s['sugerido_historico']['numero']} "
              f"({s['sugerido_historico']['veces']} veces; descriptivo, "
              f"misma probabilidad que cualquier {label})")
    for path in outputs:
        print(f"Generado: {os.path.relpath(path, args.root)} "
              f"({os.path.getsize(path)} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
