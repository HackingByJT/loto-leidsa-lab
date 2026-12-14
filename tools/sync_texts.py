#!/usr/bin/env python3
"""LotoLeidsa Lab — sincroniza las cifras narrativas con el dataset (v1.9.0).

Los textos con cifras que dependen del dataset (conteos, fechas,
cobertura, chi-cuadrado, calientes/fríos, sugerido, backtests, tabla
avanzada, resumen Más/Súper Más e historial del boleto sugerido) viven
en bloques marcados:

    <!-- sync:NOMBRE -->
    ...contenido generado, no editar a mano...
    <!-- /sync:NOMBRE -->

(en web/app.js: // sync:NOMBRE ... // /sync:NOMBRE, con las entradas
EN del diccionario i18n correspondientes a los textos generados en
web/index.html).

`tools/build_data.py` llama a este módulo al regenerar los datos (y por
tanto también `tools/fetch_latest.py` al añadir un sorteo), de modo que
el PR de actualización incluye los textos ya sincronizados.
`build_data.py --check` falla si algún bloque marcado no coincide con
lo generado desde el CSV. La sincronización es idempotente: correrla
dos veces seguidas no cambia nada la segunda vez.

Uso directo:
    python3 tools/sync_texts.py [--check] [--root DIR]

Aviso de honestidad: historia descriptiva, NO predicción. Cada sorteo
es independiente y acertar los 6 números con un boleto es
1 en 3.838.380 (0,000026%), igual para cualquier boleto. Licencia
Apache 2.0 (ver LICENSE).
"""
import argparse
import math
import os
import random
import re
import sys
from collections import Counter
from datetime import date, timedelta
from itertools import combinations

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import advanced  # noqa: E402  (compute(): las 10 pruebas avanzadas)

HISTORY_MIN_PRIOR = 52  # sorteos previos mínimos para evaluar el sugerido
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
         "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago",
                "sep", "oct", "nov", "dic"]


class SyncError(ValueError):
    pass


# --- formato es/en ---------------------------------------------------------

def es(x, dec=2):
    return f"{x:.{dec}f}".replace(".", ",").replace("-", "−")


def en(x, dec=2):
    return f"{x:.{dec}f}".replace("-", "−")


def es_int(x):
    return f"{int(x):,}".replace(",", ".")


def en_int(x):
    return f"{int(x):,}"


def fecha_larga(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} de {MESES[d.month - 1]} de {d.year}"


def fecha_corta(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} {MESES_CORTOS[d.month - 1]} {d.year}"


def fecha_corta_sin_ano(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} {MESES_CORTOS[d.month - 1]}"


# --- historial walk-forward del boleto sugerido ----------------------------

def suggested_history(draws, min_prior=HISTORY_MIN_PRIOR):
    """Backtest honesto del sugerido, sin mirar el futuro.

    Para cada sorteo evaluado (desde que hay `min_prior` sorteos
    previos), el boleto sugerido se calcula SOLO con los sorteos
    anteriores: los 6 números más frecuentes hasta ese momento
    (desempate determinista: a igual frecuencia, el número menor; el
    boleto se ordena ascendente) y el Más/Súper Más más frecuentes
    previos (mismo desempate). Después se compara con el sorteo real.
    Es transparencia/backtest descriptivo, no predicción: el azar
    esperado es 0,90 aciertos/sorteo, Más 1/12 y Súper Más 1/15.
    """
    freq, freq_mas, freq_super = Counter(), Counter(), Counter()
    records = []
    for i, d in enumerate(draws):
        if i >= min_prior:
            sug = sorted(sorted(range(1, 41),
                                key=lambda k: (-freq[k], k))[:6])
            sug_mas = max(range(1, 13), key=lambda k: (freq_mas[k], -k))
            sug_super = max(range(1, 16), key=lambda k: (freq_super[k], -k))
            records.append({
                "fecha": d["fecha"],
                "sugerido": sug,
                "ganador": list(d["numeros"]),
                "aciertos": len(set(sug) & set(d["numeros"])),
                "sugerido_mas": sug_mas,
                "mas": d["mas"],
                "acierto_mas": sug_mas == d["mas"],
                "sugerido_supermas": sug_super,
                "supermas": d["supermas"],
                "acierto_supermas": sug_super == d["supermas"],
            })
        freq.update(d["numeros"])
        if d["mas"] is not None:
            freq_mas[d["mas"]] += 1
        if d["supermas"] is not None:
            freq_super[d["supermas"]] += 1
    return records


def history_summary(draws, min_prior=HISTORY_MIN_PRIOR):
    """Resumen JSON del historial (stats.json: historial_sugerido)."""
    records = suggested_history(draws, min_prior)
    n = len(records)
    dist = Counter(r["aciertos"] for r in records)
    total_hits = sum(r["aciertos"] for r in records)
    mas_hits = sum(1 for r in records if r["acierto_mas"])
    super_hits = sum(1 for r in records if r["acierto_supermas"])
    return {
        "descripcion": (
            "Historial walk-forward del boleto sugerido: para cada "
            "sorteo evaluado, el sugerido se calcula solo con los "
            "sorteos anteriores (6 más frecuentes previos, desempate "
            "por el número menor; Más/Súper Más más frecuentes "
            "previos), empezando tras %d sorteos previos. "
            "Transparencia/backtest descriptivo, NO predicción: el "
            "azar esperado es 0,90 aciertos/sorteo, Más 1/12 y "
            "Súper Más 1/15, igual para cualquier boleto; 6/6 = "
            "1 en 3.838.380." % min_prior),
        "minimo_sorteos_previos": min_prior,
        "evaluados": n,
        "desde": records[0]["fecha"] if records else None,
        "hasta": records[-1]["fecha"] if records else None,
        "aciertos_totales": total_hits,
        "media_aciertos": total_hits / n if n else None,
        "media_esperada_azar": 0.90,
        "distribucion_aciertos": {str(k): dist.get(k, 0) for k in range(7)},
        "mas": {"aciertos": mas_hits, "evaluados": n,
                "esperados_azar": n / 12,
                "probabilidad": "1/12"},
        "supermas": {"aciertos": super_hits, "evaluados": n,
                     "esperados_azar": n / 15,
                     "probabilidad": "1/15"},
        "ultimos_20": records[-20:],
    }


# --- contexto calculado -----------------------------------------------------

def _backtest_splits(draws):
    """[(años_entreno, año_prueba)] últimos dos cortes por año."""
    years = sorted({int(d["fecha"][:4]) for d in draws})
    splits = []
    for idx in range(1, len(years)):
        splits.append((tuple(years[:idx]), years[idx]))
    return splits[-2:]


def _mean_hits(pick, period):
    if not period:
        return 0.0, 0
    hits = [len(set(pick) & set(d["numeros"])) for d in period]
    return sum(hits) / len(hits), max(hits)


def _backtests(draws):
    out = []
    for train_years, test_year in _backtest_splits(draws):
        train = [d for d in draws if int(d["fecha"][:4]) in train_years]
        test = [d for d in draws if int(d["fecha"][:4]) == test_year]
        f = Counter()
        for d in train:
            f.update(d["numeros"])
        hot = sorted(sorted(range(1, 41), key=lambda k: (-f[k], k))[:6])
        cold = sorted(sorted(range(1, 41), key=lambda k: (f[k], k))[:6])
        row = {"train_years": train_years, "test_year": test_year,
               "n_train": len(train), "n_test": len(test),
               "hot_pick": hot, "cold_pick": cold}
        for name, pick in (("hot", hot), ("cold", cold),
                           ("control1", [1, 2, 3, 4, 5, 6]),
                           ("control2", [5, 10, 15, 20, 25, 30])):
            mean, mx = _mean_hits(pick, test)
            row[name] = mean
            row[name + "_max"] = mx
        row["max"] = max(row[k + "_max"]
                         for k in ("hot", "cold", "control1", "control2"))
        out.append(row)
    return out


def _mas_detail(draws):
    """Resumen Más/Súper Más replicando tools/mas_supermas.py.

    Incluye permutación mié/sáb y Monte Carlo de parejas con la misma
    semilla y orden de uso del RNG que mas_supermas.py, para que las
    cifras coincidan con su salida de ejemplo.
    """
    rows = [{"fecha": d["fecha"], "date": date.fromisoformat(d["fecha"]),
             "numeros": d["numeros"], "mas": d["mas"],
             "supermas": d["supermas"]} for d in draws]
    n = len(rows)
    rng = random.Random(20261211)
    games = {}
    # Permutaciones primero (mismo orden RNG que mas_supermas.py §4).
    perms = {}
    for key, kmax in (("mas", 12), ("supermas", 15)):
        wed = [r[key] for r in rows
               if r["date"].weekday() == 2 and r[key] is not None]
        sat = [r[key] for r in rows
               if r["date"].weekday() == 5 and r[key] is not None]

        def homogeneity(w_vals, s_vals, kmax=kmax):
            fw, fs = Counter(w_vals), Counter(s_vals)
            tw, ts = len(w_vals), len(s_vals)
            chi2 = 0.0
            for k in range(1, kmax + 1):
                total_k = fw[k] + fs[k]
                ew = total_k * tw / (tw + ts)
                esat = total_k * ts / (tw + ts)
                if ew > 0:
                    chi2 += (fw[k] - ew) ** 2 / ew
                if esat > 0:
                    chi2 += (fs[k] - esat) ** 2 / esat
            return chi2

        chi2_ws = homogeneity(wed, sat)
        pool = wed + sat
        perm_ge = 0
        for _ in range(5000):
            shuffled = pool[:]
            rng.shuffle(shuffled)
            if homogeneity(shuffled[:len(wed)],
                           shuffled[len(wed):]) >= chi2_ws:
                perm_ge += 1
        perms[key] = {"chi2_ws": chi2_ws,
                      "p_perm": (perm_ge + 1) / 5001,
                      "wed": len(wed), "sat": len(sat)}
    # Monte Carlo de parejas (§7, tras las permutaciones en el RNG).
    pairs = [(r["mas"], r["supermas"]) for r in rows
             if r["mas"] is not None and r["supermas"] is not None]
    pair_counts = Counter(pairs)
    exp_pair = len(pairs) / 180
    max_pair = max(pair_counts.values())
    max_pairs = sorted(p for p, c in pair_counts.items() if c == max_pair)
    sim_max = []
    for _ in range(5000):
        sim = Counter((rng.randint(1, 12), rng.randint(1, 15))
                      for _ in range(len(pairs)))
        sim_max.append(max(sim.values()))
    pct_max = 100.0 * sum(1 for v in sim_max if v <= max_pair) / 5000

    years = sorted({r["date"].year for r in rows})
    sums = [sum(r["numeros"]) for r in rows]
    for key, kmax in (("mas", 12), ("supermas", 15)):
        vals = [(i, r["fecha"], r[key]) for i, r in enumerate(rows)
                if r[key] is not None]
        nv = len(vals)
        counts = [Counter(v for _, _, v in vals)[k]
                  for k in range(1, kmax + 1)]
        expected = nv / kmax
        chi2 = sum((c - expected) ** 2 / expected for c in counts)
        last = {}
        for idx, fecha, v in vals:
            last[v] = (idx, fecha)
        delays = sorted(((n - 1 - last[k][0], k, last[k][1])
                         for k in range(1, kmax + 1)), reverse=True)
        sd = math.sqrt(nv * (1 / kmax) * (1 - 1 / kmax))
        worst = max(range(1, kmax + 1),
                    key=lambda k: abs((counts[k - 1] - expected) / sd))
        z_worst = (counts[worst - 1] - expected) / sd
        p_worst = 2 * advanced.norm_sf(abs(z_worst))
        # Huecos
        positions = {k: [] for k in range(1, kmax + 1)}
        for pos, (_, fecha, v) in enumerate(vals):
            positions[v].append(pos)
        gaps = sorted(b - a for k in range(1, kmax + 1)
                      for a, b in zip(positions[k], positions[k][1:]))
        gap_bins = {12: [(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 8),
                         (9, 12), (13, 18), (19, None)],
                    15: [(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 9),
                         (10, 14), (15, 21), (22, None)]}[kmax]
        gap_counts = Counter(gaps)
        chi2_gap = 0.0
        for a, b in gap_bins:
            o = sum(v for g, v in gap_counts.items()
                    if g >= a and (b is None or g <= b))
            prob = (1 - 1 / kmax) ** (a - 1) - \
                ((1 - 1 / kmax) ** b if b else 0.0)
            e = len(gaps) * prob
            chi2_gap += (o - e) ** 2 / e
        # Años
        freq_year, year_p = {}, []
        for y in years:
            vals_y = [r[key] for r in rows
                      if r["date"].year == y and r[key] is not None]
            cy = Counter(vals_y)
            freq_year[y] = [cy[k] for k in range(1, kmax + 1)]
            ey = len(vals_y) / kmax
            year_p.append(advanced.chi2_p(
                sum((c - ey) ** 2 / ey for c in freq_year[y]), kmax - 1))
        corr_years = [advanced.corr(freq_year[a], freq_year[b])
                      for a, b in ((years[0], years[1]),
                                   (years[1], years[2]),
                                   (years[0], years[2]))]
        # Backtests caliente/frío
        bt = []
        for train_years, test_year in _backtest_splits(draws):
            train = [r[key] for r in rows
                     if r["date"].year in train_years and r[key] is not None]
            test = [r[key] for r in rows
                    if r["date"].year == test_year and r[key] is not None]
            ct = Counter(train)
            tc = [ct[k] for k in range(1, kmax + 1)]
            entry = {"train_years": train_years, "test_year": test_year,
                     "n_test": len(test)}
            for kind, target in (("hot", max(tc)), ("cold", min(tc))):
                pick = min(k for k in range(1, kmax + 1)
                           if tc[k - 1] == target)
                hits = sum(1 for v in test if v == pick)
                entry[kind] = {"pick": pick, "hits": hits,
                               "rate": hits / len(test) if test else 0.0}
            bt.append(entry)
        xs = [r[key] for r in rows if r[key] is not None]
        ys = [s for r, s in zip(rows, sums) if r[key] is not None]
        games[key] = {
            "kmax": kmax, "valores": nv, "counts": counts,
            "expected": expected, "chi2": chi2,
            "p": advanced.chi2_p(chi2, kmax - 1),
            "hot": [k for k in range(1, kmax + 1)
                    if counts[k - 1] == max(counts)],
            "hot_n": max(counts),
            "cold": [k for k in range(1, kmax + 1)
                     if counts[k - 1] == min(counts)],
            "cold_n": min(counts), "delays": delays,
            "worst": worst, "z_worst": z_worst, "p_worst": p_worst,
            "p_bonf": min(1.0, p_worst * kmax),
            "gaps": len(gaps), "mean_gap": sum(gaps) / len(gaps),
            "max_gap": gaps[-1], "p_gap": advanced.chi2_p(
                chi2_gap, len(gap_bins) - 1),
            "chi2_ws": perms[key]["chi2_ws"], "p_perm": perms[key]["p_perm"],
            "year_p": year_p, "corr_years": corr_years, "backtests": bt,
            "corr_sum": advanced.corr(xs, ys),
            "corr_sum_p": None,
        }
    corr_ms = advanced.corr([a for a, _ in pairs], [b for _, b in pairs])
    return {"games": games, "pairs": len(pairs), "exp_pair": exp_pair,
            "max_pair": max_pair, "max_pairs": max_pairs,
            "pct_max": pct_max, "corr_mas_super": corr_ms}


def context(draws):
    n = len(draws)
    freq, last = Counter(), {}
    for i, d in enumerate(draws):
        for num in d["numeros"]:
            freq[num] += 1
            last[num] = i
    expected = n * 6 / 40
    chi2 = sum((freq[k] - expected) ** 2 / expected for k in range(1, 41))
    have = {d["fecha"] for d in draws}
    first, lastd = draws[0]["fecha"], draws[-1]["fecha"]
    missing, expected_count = [], 0
    by_year = {}
    cursor, end = date.fromisoformat(first), date.fromisoformat(lastd)
    while cursor <= end:
        if cursor.weekday() in (2, 5):
            expected_count += 1
            y = by_year.setdefault(cursor.year, [0, 0])
            y[1] += 1
            if cursor.isoformat() in have:
                y[0] += 1
            else:
                missing.append(cursor.isoformat())
        cursor += timedelta(days=1)
    hot_sorted = sorted(range(1, 41), key=lambda k: (-freq[k], k))
    cold_sorted = sorted(range(1, 41), key=lambda k: (freq[k], k))
    overdue = sorted(
        ((n - 1 - last[k], k, draws[last[k]]["fecha"]) for k in range(1, 41)),
        reverse=True)
    sums = [sum(d["numeros"]) for d in draws]
    evens = Counter(sum(1 for x in d["numeros"] if x % 2 == 0) for d in draws)
    pair_counts = Counter()
    for d in draws:
        for a, b in combinations(d["numeros"], 2):
            pair_counts[(a, b)] += 1
    adv_rows = [{"fecha": d["fecha"],
                 "date": date.fromisoformat(d["fecha"]),
                 "numeros": d["numeros"], "mas": d["mas"],
                 "supermas": d["supermas"]} for d in draws]
    return {
        "n": n, "first": first, "last": lastd, "freq": freq, "last_idx": last,
        "expected": expected, "chi2": chi2,
        "p": advanced.chi2_p(chi2, 39),
        "expected_count": expected_count, "missing": missing,
        "coverage": n / expected_count * 100, "by_year": by_year,
        "hot6": hot_sorted[:6], "cold6": cold_sorted[:6],
        "suggested": sorted(hot_sorted[:6]),
        "overdue": overdue, "mean_sum": sum(sums) / n,
        "min_sum": min(sums), "max_sum": max(sums),
        "evens": [evens.get(k, 0) for k in range(7)],
        "top_pairs": sorted(pair_counts.items(),
                            key=lambda kv: (-kv[1], kv[0]))[:10],
        "distinct_pairs": len(pair_counts),
        "exp_pair": n * 15 / 780,
        "backtests": _backtests(draws),
        "history": history_summary(draws),
        "adv": advanced.compute(adv_rows),
        "mas": _mas_detail(draws),
    }


# --- renderizado de bloques -------------------------------------------------

def _hot_str(ctx):
    f = ctx["freq"]
    return ", ".join(
        f"{k} = {f[k]}" + (f" ({es(f[k] / ctx['n'] * 100, 1)}%)"
                           if i == 0 else "")
        for i, k in enumerate(ctx["hot6"]))


def _cold_str(ctx):
    f = ctx["freq"]
    items = list(ctx["cold6"])
    # Incluye empates en el corte para no ocultar números con igual conteo.
    cutoff = f[items[-1]]
    items += [k for k in range(1, 41)
              if f[k] == cutoff and k not in items]
    return ", ".join(
        f"{k} = {f[k]}" + (f" ({es(f[k] / ctx['n'] * 100, 1)}%)"
                           if i == 0 else "")
        for i, k in enumerate(items))


def _missing_str(ctx):
    if not ctx["missing"]:
        return "ninguna"
    return ", ".join(fecha_corta(m) for m in ctx["missing"])


def _years_str(ctx):
    return ", ".join(f"{y} = {v[0]}/{v[1]}"
                     for y, v in sorted(ctx["by_year"].items()))


def _train_label(years):
    if len(years) == 1:
        return str(years[0])
    return f"{years[0]}–{years[-1]}"


def _backtest_lines(ctx):
    lines = []
    for bt in ctx["backtests"]:
        lines.append(
            f"  - Entrenar {_train_label(bt['train_years'])} "
            f"({bt['n_train']} sorteos), probar {bt['test_year']} "
            f"({bt['n_test']}): caliente {bt['hot_pick']} = "
            f"**{es(bt['hot'])}**, fría {bt['cold_pick']} = {es(bt['cold'])}, "
            f"control 1-2-3-4-5-6 = {es(bt['control1'])}, control "
            f"5,10,15,20,25,30 = {es(bt['control2'])}. "
            f"**Azar esperado: 0,90.**")
    return lines


def _history_lines(ctx):
    h = ctx["history"]
    dist = h["distribucion_aciertos"]
    last = h["ultimos_20"][-1]
    return [
        f"Historial *walk-forward* del boleto sugerido (transparencia, no "
        f"predicción): para cada sorteo evaluado, el sugerido se calcula "
        f"solo con los sorteos anteriores (6 más frecuentes previos, "
        f"desempate por el número menor; Más/Súper Más más frecuentes "
        f"previos), empezando tras {h['minimo_sorteos_previos']} sorteos "
        f"previos. En {h['evaluados']} sorteos evaluados "
        f"({h['desde']} a {h['hasta']}) acumuló {h['aciertos_totales']} "
        f"aciertos, media **{es(h['media_aciertos'], 3)}** por sorteo "
        f"frente a 0,90 esperado por azar; distribución de aciertos "
        f"0/1/2/3/4/5/6 = {dist['0']}/{dist['1']}/{dist['2']}/{dist['3']}/"
        f"{dist['4']}/{dist['5']}/{dist['6']}. Más acertado "
        f"{h['mas']['aciertos']} veces (esperado por azar "
        f"{es(h['mas']['esperados_azar'], 1)}; 1/12) y Súper Más "
        f"{h['supermas']['aciertos']} (esperado "
        f"{es(h['supermas']['esperados_azar'], 1)}; 1/15). Último "
        f"evaluado, {last['fecha']}: sugerido {last['sugerido']} + Más "
        f"{last['sugerido_mas']} + Súper Más {last['sugerido_supermas']} "
        f"contra ganador {last['ganador']} + Más {last['mas']} + Súper "
        f"Más {last['supermas']} = **{last['aciertos']} aciertos**. "
        f"Es un backtest descriptivo: no da ventaja y 6/6 sigue siendo "
        f"1 en 3.838.380 para cualquier boleto. Detalle en la web "
        f"(pestaña Análisis) y en `api/stats.json` "
        f"(`historial_sugerido`).",
    ]


def _mas_paragraph(ctx):
    m = ctx["mas"]
    g, s = m["games"]["mas"], m["games"]["supermas"]
    return (
        f"- **Más y Súper Más (v1.4.0, `tools/mas_supermas.py`):** análisis "
        f"completo de los números extra, con el mismo veredicto de azar. "
        f"**Más** (1–12, {g['valores']} valores; falta el de 2024-01-10, "
        f"nunca inventado): esperado {es(g['expected'])} por número; "
        f"calientes {', '.join(map(str, g['hot']))} = {g['hot_n']} veces "
        f"({es(g['hot_n'] / g['valores'] * 100)}%), frío "
        f"{', '.join(map(str, g['cold']))} = {g['cold_n']} "
        f"({es(g['cold_n'] / g['valores'] * 100)}%); χ² = {es(g['chi2'])}, "
        f"gl 11, **p = {es(g['p'], 3)}**. **Súper Más** (1–15, "
        f"{s['valores']} valores): esperado {es(s['expected'])}; caliente "
        f"{', '.join(map(str, s['hot']))} = {s['hot_n']} "
        f"({es(s['hot_n'] / s['valores'] * 100)}%), frío "
        f"{', '.join(map(str, s['cold']))} = {s['cold_n']} "
        f"({es(s['cold_n'] / s['valores'] * 100)}%); χ² = {es(s['chi2'])}, "
        f"gl 14, **p = {es(s['p'], 3)}**. Ningún número es significativo "
        f"tras Bonferroni (el más extremo, Súper Más {s['worst']}, "
        f"z = {es(s['z_worst'])} con signo, p corregido "
        f"{es(s['p_bonf'], 3)}); huecos, miércoles vs. sábado "
        f"(p permutación {es(g['p_perm'], 3)} / {es(s['p_perm'], 3)}), "
        f"estabilidad anual y backtests de calientes (Más "
        f"{es(g['backtests'][0]['hot']['rate'] * 100)}% y "
        f"{es(g['backtests'][1]['hot']['rate'] * 100)}% vs. 8,33% por "
        f"azar; Súper Más {es(s['backtests'][0]['hot']['rate'] * 100)}% "
        f"y {es(s['backtests'][1]['hot']['rate'] * 100)}% vs. 6,67%) son "
        f"compatibles con el azar; la pareja Más×Súper Más más repetida "
        f"salió {m['max_pair']} veces (percentil Monte Carlo "
        f"{es(m['pct_max'], 1)}) y no hay correlación con la suma "
        f"principal (r = {es(g['corr_sum'], 3)} / "
        f"{es(s['corr_sum'], 3)}). Probabilidades exactas: Más "
        f"**1/12 = 8,333%**, Súper Más **1/15 = 6,667%**, ambos "
        f"**1/180 = 0,556%**; 6/6+Más = 1 en 46.060.560, 6/6+Súper Más "
        f"= 1 en 57.575.700, 6/6+ambos = 1 en 690.908.400. Cada número "
        f"tiene la misma probabilidad en el próximo sorteo.")


def _advanced_paragraph(ctx):
    a = ctx["adv"]
    corr = list(a["corr_years"].values())
    return (
        f"- **Análisis avanzado (v1.2.0, `tools/advanced.py`):** "
        f"solapamiento entre sorteos consecutivos media "
        f"{es(a['mean_overlap'], 3)} (esperada 0,900; "
        f"p = {es(a['p_overlap'], 3)}); huecos entre apariciones media "
        f"{es(a['mean_gap'])} (esperada 6,67; KS p ≈ {es(a['ks_p'], 3)}); "
        f"miércoles vs. sábado p permutación = {es(a['p_perm'], 3)}; "
        f"correlaciones anuales r = {es(corr[0])} / {es(corr[1])} / "
        f"{es(corr[2])}; par más repetido "
        f"{a['top_pairs'][0][0][0]}-{a['top_pairs'][0][0][1]} = "
        f"{a['max_pair']} (percentil Monte Carlo "
        f"{es(a['mc_max_pair_pct'], 1)}); Más "
        f"p = {es(ctx['mas']['games']['mas']['p'], 3)}, Súper Más "
        f"p = {es(ctx['mas']['games']['supermas']['p'], 3)}; el "
        f"{a['hot']} (z = +{es(a['z_hot'])}, "
        f"p = {es(a['p_hot_raw'], 4)}) deja de ser significativo tras "
        f"Bonferroni (p = {es(min(1.0, a['p_hot_raw'] * 40), 3)}); "
        f"Monte Carlo de 10.000 periodos: χ² observado en percentil "
        f"{es(a['mc']['chi2']['pct'], 1)} y backtest caliente en "
        f"percentil {es(a['mc']['hot_backtest']['pct'], 1)}. "
        f"**Ninguna fórmula encuentra un patrón aprovechable.**")


def _readme_blocks(ctx):
    n, f = ctx["n"], ctx["freq"]
    overdue = ctx["overdue"][:3]
    hallazgos = [
        f"## Hallazgos clave ({n} sorteos, 2024–2026)",
        "",
        f"Frecuencia esperada por número, por puro azar: "
        f"**{es(ctx['expected'])} veces** ({n} × 6 / 40),",
        "es decir, salir en el 15% de los sorteos.",
        "",
        "| | Números |",
        "|---|---|",
        f"| **Más frecuentes** | **{_hot_str(ctx)}** |",
        f"| **Menos frecuentes** | **{_cold_str(ctx)}** |",
        f"| **Más atrasados al {fecha_corta(ctx['last'])}** | "
        + ", ".join(
            f"{k} ({d} sorteos, "
            f"{(date.fromisoformat(ctx['last']) - date.fromisoformat(fecha)).days} días)"
            for d, k, fecha in overdue) + " |",
        "",
        f"- **Chi-cuadrado de uniformidad:** χ² = {es(ctx['chi2'])} con 39 "
        f"grados de libertad, **p = {es(ctx['p'], 3)}**. La distribución "
        f"es compatible con el azar: no apareció ningún patrón al "
        f"ampliar desde 2024.",
        "- **Backtests (la prueba clave), entrenar con el pasado y probar "
        "en el futuro:**",
    ] + _backtest_lines(ctx) + [
        f"  - Máximo en cualquier estrategia/control: "
        f"{max(bt['max'] for bt in ctx['backtests'])} aciertos; ningún "
        f"backtest convierte la historia en ventaja.",
        f"- El 10, que en 12 meses parecía anómalo (29 en 103), con {n} "
        f"sorteos queda en {f[10]} (esperado {es(ctx['expected'])}): la "
        f"\"anomalía\" se diluyó al ampliar el periodo, justo lo que se "
        f"espera del azar.",
        f"- Suma media por sorteo: {es(ctx['mean_sum'], 1)} (esperada: "
        f"123,0). Pares/impares y pares de números: compatibles con el "
        f"azar.",
    ]
    sug = ctx["suggested"]
    g, s = ctx["mas"]["games"]["mas"], ctx["mas"]["games"]["supermas"]
    sugerido = [
        f"- **Boleto sugerido:** los 6 más frecuentes de 2024–2026 son",
        f"  **{sug}**. Su probabilidad de éxito es la de cualquier",
        "  boleto: 6/6 = **0,000026%** (1 en 3.838.380), 5/6 = 0,005315%,",
        "  4/6 = 0,219%, 3/6 = 3,118%, al menos 3 aciertos = 3,343%.",
        "  La web también genera un boleto al azar, con idéntica probabilidad.",
        f"  Más más frecuente(s): {', '.join(map(str, g['hot']))} "
        f"({g['hot_n']} veces en {g['valores']} valores; 1/12); Súper "
        f"Más más frecuente(s): {', '.join(map(str, s['hot']))} "
        f"({s['hot_n']} veces en {s['valores']} valores; 1/15). "
        f"Descriptivos y sin ventaja.",
    ]
    return {
        "badge": [f"![Sorteos analizados: {n}]"
                  f"(https://img.shields.io/badge/sorteos-{n}-blue.svg)"],
        "periodo": [
            f"**Periodo analizado:** {fecha_larga(ctx['first'])} a "
            f"{fecha_larga(ctx['last'])} ·",
            f"**{n} sorteos** de {ctx['expected_count']} fechas "
            f"miércoles/sábado esperadas "
            f"(**{es(ctx['coverage'], 1)}% de cobertura**).",
            f"Por año: {_years_str(ctx)}. Sin sorteo: "
            f"{_missing_str(ctx)}. No se inventó ningún sorteo.",
        ],
        "hallazgos": hallazgos,
        "avanzado-resumen": [_advanced_paragraph(ctx)],
        "mas-resumen": [_mas_paragraph(ctx)],
        "sugerido": sugerido,
        "historial": ["## Historial del boleto sugerido (v1.9.0)", ""]
                     + _history_lines(ctx),
    }


def _data_blocks(ctx):
    return {
        "datos-resumen": [
            f"- **Periodo:** {fecha_larga(ctx['first'])} a "
            f"{fecha_larga(ctx['last'])}.",
            f"- **Sorteos:** {ctx['n']} de {ctx['expected_count']} fechas "
            f"miércoles/sábado esperadas ({es(ctx['coverage'], 1)}%).",
            f"  Por año: {_years_str(ctx)}.",
            f"  Sin sorteo: {_missing_str(ctx)}. No se inventó ningún "
            f"sorteo.",
            "- **Columnas:** `fecha,n1,n2,n3,n4,n5,n6,mas,supermas,fuente`",
            "  - `n1`–`n6`: 6 números principales 1–40, distintos por sorteo.",
            "  - `mas` 1–12 (en blanco el 2024-01-10, no verificado), "
            "`supermas` 1–15.",
            "  - `fuente`: agregador(es) consultado(s) para ese sorteo.",
            f"- **Validación:** {es_int(ctx['n'] * 6)} números = 6 × "
            f"{ctx['n']}, 0 sorteos inválidos, sin fechas duplicadas.",
        ],
        "datos-total": [
            f"Los {ctx['n']} sorteos históricos (2024–2026) se recopilaron "
            f"y cruzaron manualmente como se describe en «Fuentes», "
            f"arriba (los incorporados por el pipeline llevan su fuente "
            f"en el CSV).",
        ],
    }


def _tools_blocks(ctx):
    g, s = ctx["mas"]["games"]["mas"], ctx["mas"]["games"]["supermas"]
    return {
        "tools-analyze": [
            f"Salida de ejemplo en `ejemplo-salida.txt` ({ctx['n']} "
            f"sorteos). Debe coincidir con el informe: "
            f"{ctx['hot6'][0]} = {ctx['freq'][ctx['hot6'][0]]} veces, "
            f"{ctx['cold6'][0]} = {ctx['freq'][ctx['cold6'][0]]} veces, "
            f"χ² ≈ {es(ctx['chi2'])}, p ≈ {es(ctx['p'], 3)}.",
        ],
        "tools-advanced": [
            f"Diez pruebas reproducibles (semilla fija) sobre los "
            f"{ctx['n']} sorteos: solapamiento entre sorteos "
            f"consecutivos, huecos entre apariciones vs. geométrica, "
            f"miércoles vs. sábado (permutación), estabilidad por año, "
            f"co-ocurrencia de pares, suma y pares/impares, Más y Súper "
            f"Más, z por número con corrección de Bonferroni, "
            f"contracción bayesiana y Monte Carlo (10.000 periodos de "
            f"{ctx['n']} sorteos). Tarda ~25 s.",
        ],
        "tools-mas": [
            f"Solo biblioteca estándar, semilla fija 20261211. Analiza Más "
            f"(1–12, {g['valores']} valores; el de 2024-01-10 está en "
            f"blanco y se excluye, nunca se inventa) y Súper Más (1–15, "
            f"{s['valores']} valores): frecuencias y atrasos, "
            f"chi-cuadrado de uniformidad (Más p = {es(g['p'], 3)}; "
            f"Súper Más p = {es(s['p'], 3)}), Bonferroni, huecos vs. "
            f"geométrica, miércoles vs. sábado, estabilidad anual, "
            f"backtests de calientes/fríos, parejas Más×Súper Más con "
            f"Monte Carlo, independencia frente a la suma principal y "
            f"probabilidades exactas combinadas (6/6+Más = 1 en "
            f"46.060.560; 6/6+ambos = 1 en 690.908.400). Historia "
            f"descriptiva, no predicción: cada Más 1/12 y cada Súper "
            f"Más 1/15.",
        ],
    }


def _skill_blocks(ctx):
    a = ctx["adv"]
    g, s = ctx["mas"]["games"]["mas"], ctx["mas"]["games"]["supermas"]
    corr = list(a["corr_years"].values())
    years_p = ", ".join(
        f"{y} p = {es(v['p'], 3)}" for y, v in sorted(a["years"].items()))
    bt = ctx["backtests"]
    valores = [
        f"- Frecuencia esperada por número: **{es(ctx['expected'])} "
        f"veces** ({ctx['n']} × 6 / 40).",
        f"- Más frecuentes: **{_hot_str(ctx)}**.",
        f"- Menos frecuentes: **{_cold_str(ctx)}**.",
        f"- Más atrasados al {fecha_corta(ctx['last'])}: "
        + ", ".join(f"{k} ({d} sorteos, "
                    f"{(date.fromisoformat(ctx['last']) - date.fromisoformat(fecha)).days} días)"
                    for d, k, fecha in ctx["overdue"][:3]) + ".",
        f"- Chi-cuadrado: **χ² = {es(ctx['chi2'])}, 39 gl, "
        f"p = {es(ctx['p'], 3)}** — compatible con el azar. Por año: "
        f"{years_p}.",
        f"- Backtests: entrenar {_train_label(bt[0]['train_years'])} → "
        f"probar {bt[0]['test_year']}: caliente {es(bt[0]['hot'])}, fría "
        f"{es(bt[0]['cold'])}, controles {es(bt[0]['control1'])} y "
        f"{es(bt[0]['control2'])} (azar 0,90). Entrenar "
        f"{_train_label(bt[1]['train_years'])} → probar "
        f"{bt[1]['test_year']}: caliente {es(bt[1]['hot'])}, fría "
        f"{es(bt[1]['cold'])}, controles {es(bt[1]['control1'])} y "
        f"{es(bt[1]['control2'])}. Ninguna estrategia convierte la "
        f"historia en ventaja.",
        f"- Suma media por sorteo: {es(ctx['mean_sum'], 1)} (esperada "
        f"123,0).",
        f"- Análisis avanzado (`tools/advanced.py`, v1.2.0): solapamiento "
        f"consecutivo media {es(a['mean_overlap'], 3)} (esperada 0,900; "
        f"p = {es(a['p_overlap'], 3)}); huecos media {es(a['mean_gap'])} "
        f"(esperada 6,67; KS p ≈ {es(a['ks_p'], 3)}); miércoles vs. "
        f"sábado p permutación = {es(a['p_perm'], 3)}; correlaciones "
        f"anuales r = {es(corr[0])} / {es(corr[1])} / {es(corr[2])}; "
        f"par máximo {a['top_pairs'][0][0][0]}-{a['top_pairs'][0][0][1]} "
        f"= {a['max_pair']} (percentil Monte Carlo "
        f"{es(a['mc_max_pair_pct'], 1)}); Más p = {es(g['p'], 3)}, Súper "
        f"Más p = {es(s['p'], 3)}; {a['hot']} z = +{es(a['z_hot'])} deja "
        f"de ser significativo tras Bonferroni "
        f"(p = {es(min(1.0, a['p_hot_raw'] * 40), 3)}); Monte Carlo "
        f"10.000 periodos: χ² percentil {es(a['mc']['chi2']['pct'], 1)}, "
        f"backtest caliente percentil "
        f"{es(a['mc']['hot_backtest']['pct'], 1)}. Sin patrón.",
        "- Probabilidad con n boletos distintos: P = n/3.838.380 (90% "
        "exige 3.454.542 boletos base, RD$172.727.100; precios oficiales "
        "por jugada Loto RD$50 / Más RD$100 / Súper Más RD$200).",
        f"- **Más y Súper Más (v1.4.0, `tools/mas_supermas.py`):** Más "
        f"1–12, {g['valores']} valores (2024-01-10 en blanco, nunca "
        f"inventarlo), esperado {es(g['expected'])}; calientes "
        f"{', '.join(map(str, g['hot']))} = {g['hot_n']} "
        f"({es(g['hot_n'] / g['valores'] * 100)}%), frío "
        f"{', '.join(map(str, g['cold']))} = {g['cold_n']} "
        f"({es(g['cold_n'] / g['valores'] * 100)}%); χ² = {es(g['chi2'])}, "
        f"gl 11, p = {es(g['p'], 3)}; atraso mayor: "
        f"{g['delays'][0][1]} con {g['delays'][0][0]} sorteos. Súper Más "
        f"1–15, {s['valores']} valores, esperado {es(s['expected'])}; "
        f"caliente {', '.join(map(str, s['hot']))} = {s['hot_n']} "
        f"({es(s['hot_n'] / s['valores'] * 100)}%), frío "
        f"{', '.join(map(str, s['cold']))} = {s['cold_n']} "
        f"({es(s['cold_n'] / s['valores'] * 100)}%); χ² = {es(s['chi2'])}, "
        f"gl 14, p = {es(s['p'], 3)}; atraso mayor: "
        f"{s['delays'][0][1]} con {s['delays'][0][0]} sorteos. Ningún "
        f"número significativo tras Bonferroni (Súper Más {s['worst']}: "
        f"z = {es(s['z_worst'])}, p corregido {es(s['p_bonf'], 3)}). "
        f"Backtests calientes: Más "
        f"{es(g['backtests'][0]['hot']['rate'] * 100)}% / "
        f"{es(g['backtests'][1]['hot']['rate'] * 100)}% vs. 8,33% por "
        f"azar; Súper Más {es(s['backtests'][0]['hot']['rate'] * 100)}% "
        f"/ {es(s['backtests'][1]['hot']['rate'] * 100)}% vs. 6,67%. "
        f"Pareja Más×Súper Más máxima: {ctx['mas']['max_pair']} veces "
        f"(percentil Monte Carlo {es(ctx['mas']['pct_max'], 1)}). Sin "
        f"correlación con la suma principal (r = {es(g['corr_sum'], 3)} "
        f"/ {es(s['corr_sum'], 3)}). Probabilidades exactas: Más 1/12 = "
        f"8,333%, Súper Más 1/15 = 6,667%, ambos 1/180 = 0,556%; "
        f"6/6+Más = 1 en 46.060.560, 6/6+Súper Más = 1 en 57.575.700, "
        f"6/6+ambos = 1 en 690.908.400. Cada número, la misma "
        f"probabilidad en el próximo sorteo.",
        "- **Historial del boleto sugerido (v1.9.0, walk-forward):** "
        + _history_lines(ctx)[0],
    ]
    datos = [
        f"- Periodo: {fecha_corta(ctx['first'])} – "
        f"{fecha_corta(ctx['last'])}. **{ctx['n']} sorteos**, "
        f"{es(ctx['coverage'], 1)}% de cobertura "
        f"({ctx['expected_count']} fechas mié/sáb esperadas; sin "
        f"sorteo: {_missing_str(ctx)}).",
        f"  {es_int(ctx['n'] * 6)} números = 6 × {ctx['n']}.",
    ]
    ejemplos = [
        "**Usuario:** \"¿Qué números salieron más desde 2024?\"",
        f"**Respuesta:** \"En {ctx['n']} sorteos "
        f"({fecha_corta(ctx['first'])} – {fecha_corta(ctx['last'])}): "
        f"{ctx['hot6'][0]} ({ctx['freq'][ctx['hot6'][0]]} veces, "
        f"{es(ctx['freq'][ctx['hot6'][0]] / ctx['n'] * 100, 1)}%), "
        f"{ctx['hot6'][1]} ({ctx['freq'][ctx['hot6'][1]]}), "
        f"{ctx['hot6'][2]} ({ctx['freq'][ctx['hot6'][2]]}), "
        f"{ctx['hot6'][3]} ({ctx['freq'][ctx['hot6'][3]]}). Lo esperado "
        f"por azar era {es(ctx['expected'])} por número y el "
        f"chi-cuadrado da p = {es(ctx['p'], 3)}, compatible con el "
        f"azar. ⚠️ Historia, no pronóstico: ningún número tiene más "
        f"probabilidad en el próximo sorteo; 6/6 = 1 en 3.838.380 "
        f"(0,000026%).\"",
        "",
        "**Usuario:** \"Dame el boleto para el sábado.\"",
        f"**Respuesta:** \"No existe un boleto con más probabilidad: "
        f"todos tienen 0,000026% de pegar 6/6. Si quieres uno de "
        f"referencia histórica, los 6 más frecuentes de 2024–2026 son "
        f"{ctx['suggested']}, con exactamente la misma probabilidad "
        f"que cualquier otro. En backtest, jugar a los calientes dio "
        f"{es(bt[0]['hot'])} y {es(bt[1]['hot'])} aciertos/sorteo "
        f"frente a 0,90 por azar, y el historial walk-forward del "
        f"sugerido promedia {es(ctx['history']['media_aciertos'], 3)} "
        f"en {ctx['history']['evaluados']} sorteos evaluados.\"",
        "",
        "**Usuario:** \"Analiza mi boleto: 10, 35, 22, 29, 14, 2.\"",
        f"**Respuesta:** tabla histórica de esos 6 números + suma, "
        f"pares/impares, co-ocurrencias, mejor coincidencia en "
        f"{ctx['n']} sorteos y probabilidades exactas, cerrando con: "
        f"\"su probabilidad de 6/6 es 0,000026%, igual que cualquier "
        f"boleto.\"",
    ]
    return {"skill-datos": datos, "skill-valores": valores,
            "skill-ejemplos": ejemplos}


def _informe_blocks(ctx, draws):
    a = ctx["adv"]
    g, s = ctx["mas"]["games"]["mas"], ctx["mas"]["games"]["supermas"]
    corr = list(a["corr_years"].values())
    bt = ctx["backtests"]
    cabecera = [
        f"**Periodo:** {fecha_larga(ctx['first'])} a "
        f"{fecha_larga(ctx['last'])}.",
        f"**Sorteos:** {ctx['n']} de {ctx['expected_count']} fechas "
        f"miércoles/sábado esperadas "
        f"(**{es(ctx['coverage'], 1)}% de cobertura**).",
        f"Por año: {_years_str(ctx)}.",
        f"Sin sorteo: {_missing_str(ctx)}.",
        "No se inventó ningún sorteo. Dataset: "
        "`data/loto_leidsa_2024-01-01_a_2026-12-09.csv`.",
    ]
    conclusion = [
        f"- **Chi-cuadrado de uniformidad ({ctx['n']} sorteos): "
        f"χ² = {es(ctx['chi2'])}, 39 gl, p = {es(ctx['p'], 3)}.** La "
        f"distribución es plenamente compatible con el azar. En el "
        f"informe anterior de 12 meses (103 sorteos) p era 0,178; al "
        f"casi triplicar los datos, la desviación se acercó más a lo "
        f"esperado por azar, no apareció ningún patrón.",
        "- Por año también: " + "; ".join(
            f"{y} χ² = {es(v['chi2'])}, p = {es(v['p'], 3)}"
            for y, v in sorted(a["years"].items())) + ".",
        "- **Backtests** (elegir con el pasado, probar en el futuro; "
        "azar = 0,90 aciertos/sorteo):",
    ] + _backtest_lines(ctx) + [
        f"  - Máximo en cualquier estrategia/control: "
        f"{max(x['max'] for x in bt)} aciertos, también alcanzado por "
        f"controles fijos en el histórico.",
        f"- El 10, aparentemente anómalo en 12 meses (29/103 = 28,2%), "
        f"en {ctx['n']} sorteos suma {ctx['freq'][10]} "
        f"({es(ctx['freq'][10] / ctx['n'] * 100, 1)}%, esperado "
        f"{es(ctx['expected'])}): la anomalía se diluyó, como predice "
        f"el azar.",
        "- **Historial walk-forward del boleto sugerido (v1.9.0):** "
        + _history_lines(ctx)[0],
        "- **Veredicto:** ampliar desde 2024 no revela patrón predictivo "
        "alguno. \"Afinar el predictor\" con más historia confirma lo "
        "contrario: no hay señal que afinar. Lo único honesto es "
        "historia + probabilidades exactas.",
    ]
    freq_lines = [
        f"## Frecuencias ({ctx['n']} sorteos; esperado "
        f"{es(ctx['expected'])} por número, 15%)",
        "",
        f"Más frecuentes: **{_hot_str(ctx)}**.",
        f"Menos frecuentes: **{_cold_str(ctx)}**.",
        "",
        "| Nº | Veces | % sorteos | Desviación | Última vez | Atraso "
        "(sorteos) |",
        "|---:|---:|---:|---:|---|---:|",
    ]
    for k in range(1, 41):
        idx = ctx["last_idx"][k]
        freq_lines.append(
            f"| {k} | {ctx['freq'][k]} | "
            f"{ctx['freq'][k] / ctx['n'] * 100:.1f}% | "
            f"{ctx['freq'][k] - ctx['expected']:+.1f} | "
            f"{draws[idx]['fecha']} | {ctx['n'] - 1 - idx} |")
    freq_lines += [
        "",
        f"## Más atrasados al {fecha_corta(ctx['last'])} "
        f"(atraso ≠ más probabilidad)",
        "",
        "| Nº | Última vez | Sorteos sin salir | Días |",
        "|---:|---|---:|---:|",
    ]
    for d, k, fecha in ctx["overdue"][:10]:
        dias = (date.fromisoformat(ctx["last"])
                - date.fromisoformat(fecha)).days
        freq_lines.append(f"| {k} | {fecha} | {d} | {dias} |")
    exp_ev = [ctx["n"] * math.comb(20, k) * math.comb(20, 6 - k)
              / math.comb(40, 6) for k in range(7)]
    freq_lines += [
        "",
        "## Otros patrones (compatibles con azar)",
        "",
        f"- Suma media por sorteo: {es(ctx['mean_sum'], 1)} (esperada "
        f"123,0), mín {ctx['min_sum']}, máx {ctx['max_sum']}.",
        f"- Números pares por sorteo (0–6): {ctx['evens']}; esperado "
        f"aprox. [{', '.join(f'{x:.1f}' for x in exp_ev)}].",
        "- Pares más repetidos: " + ", ".join(
            f"{a}-{b} ({c})" for (a, b), c in ctx["top_pairs"]) +
        f". Esperado por par: {es(ctx['exp_pair'])} veces; salieron "
        f"{ctx['distinct_pairs']} de 780 pares distintos.",
        f"- Bola Más ({g['valores']} sorteos con dato, esperado "
        f"{es(g['expected'], 1)}): {g['counts']}.",
        f"- Bola Súper Más ({s['valores']} sorteos, esperado "
        f"{es(s['expected'], 1)}): {s['counts']}.",
    ]
    avanzado = [
        "| Prueba | Resultado | Interpretación |",
        "|---|---|---|",
        f"| Solapamiento consecutivo | Media {es(a['mean_overlap'], 3)} "
        f"(esperada 0,900); χ² = {es(a['chi2_overlap'])}, gl 4, "
        f"p = {es(a['p_overlap'], 3)} | Un sorteo no hereda números del "
        f"anterior |",
        f"| Huecos entre apariciones | {es_int(a['gaps'])} huecos, media "
        f"{es(a['mean_gap'])} (esperada 6,67), máx {a['max_gap']}; KS "
        f"D = {es(a['ks_d'], 4)}, p ≈ {es(a['ks_p'], 3)}; χ² "
        f"p = {es(a['p_gap'], 3)} | Los atrasos siguen la "
        f"geométrica(p=0,15) del azar |",
        f"| Miércoles ({a['wed']}) vs. sábado ({a['sat']}) | "
        f"χ² = {es(a['chi2_ws'])}, gl 39; p permutación = "
        f"{es(a['p_perm'], 3)} | Sin diferencia significativa entre "
        f"días |",
        f"| Estabilidad por año | χ² p: " + ", ".join(
            f"{y} = {es(v['p'], 3)}" for y, v in sorted(a["years"].items()))
        + f"; r = {es(corr[0])} / {es(corr[1])} / {es(corr[2])} | Lo "
        f"caliente no persiste |",
        f"| Pares | Esperado {es(ctx['exp_pair'])}/par; máximo "
        f"{a['top_pairs'][0][0][0]}-{a['top_pairs'][0][0][1]} = "
        f"{a['max_pair']}, percentil Monte Carlo "
        f"{es(a['mc_max_pair_pct'], 1)} | Normal con 780 pares "
        f"posibles |",
        f"| Suma / pares-impares | Suma media {es(a['mean_sum'], 1)} "
        f"(esperada 123,0; z = {es(a['z_sum'])}, p = {es(a['p_sum'], 3)}; "
        f"desv. {es(a['sd_sum'], 1)} vs teórica {es(a['sd_theo'], 1)}); "
        f"pares χ² p = {es(a['p_evens'], 3)} | Compatible con el azar |",
        f"| Más / Súper Más | Más χ² = {es(g['chi2'])}, gl 11, "
        f"p = {es(g['p'], 3)}; Súper Más χ² = {es(s['chi2'])}, gl 14, "
        f"p = {es(s['p'], 3)} | Compatibles con el azar |",
        f"| Bonferroni (40 números) | {a['hot']}: z = +{es(a['z_hot'])}, "
        f"p = {es(a['p_hot_raw'], 4)} → p corregido "
        f"{es(min(1.0, a['p_hot_raw'] * 40), 3)}; {a['cold']}: "
        f"z = {es(a['z_cold'])} → "
        f"{es(min(1.0, a['p_cold_raw'] * 40), 3)}; umbral p < 0,00125 "
        f"(|z| > 3,23) | Ningún número es significativo tras corregir |",
        f"| Bayes | {a['hot']}: "
        f"{es(ctx['freq'][a['hot']] / ctx['n'] * 100, 1)}% → "
        f"{es((ctx['freq'][a['hot']] + 1) / (ctx['n'] + 2) * 100, 1)}% "
        f"prior uniforme, "
        f"{es((ctx['freq'][a['hot']] + 15) / (ctx['n'] + 100) * 100, 1)}% "
        f"con contracción Beta(15,85); {a['cold']}: "
        f"{es(ctx['freq'][a['cold']] / ctx['n'] * 100, 1)}% → "
        f"{es((ctx['freq'][a['cold']] + 1) / (ctx['n'] + 2) * 100, 1)}% / "
        f"{es((ctx['freq'][a['cold']] + 15) / (ctx['n'] + 100) * 100, 1)}% "
        f"| La estimación se acerca al 15% teórico |",
        f"| Monte Carlo (10.000 periodos) | χ² percentil "
        f"{es(a['mc']['chi2']['pct'], 1)}; frec. máxima "
        f"{max(ctx['freq'].values())} percentil "
        f"{es(a['mc']['max_freq']['pct'], 1)}; mínima "
        f"{min(ctx['freq'].values())} percentil "
        f"{es(a['mc']['min_freq']['pct'], 1)}; backtest caliente "
        f"{es(a['hot_backtest'], 3)} percentil "
        f"{es(a['mc']['hot_backtest']['pct'], 1)}; máx. pares "
        f"{a['max_pair']} percentil {es(a['mc_max_pair_pct'], 1)} "
        f"(2.000 periodos) | Nada extremo frente a periodos "
        f"aleatorios |",
    ]
    mas_tabla = [
        f"El Más de 2024-01-10 no pudo verificarse y sigue en blanco: "
        f"Más tiene {g['valores']} valores, Súper Más {s['valores']}. "
        f"Nunca se inventa el dato que falta.",
        "",
        "| Prueba | Más (1–12) | Súper Más (1–15) | Interpretación |",
        "|---|---|---|---|",
        f"| Frecuencias | Esperado {es(g['expected'])}; calientes "
        f"{', '.join(map(str, g['hot']))} = {g['hot_n']} "
        f"({es(g['hot_n'] / g['valores'] * 100)}%), frío "
        f"{', '.join(map(str, g['cold']))} = {g['cold_n']} "
        f"({es(g['cold_n'] / g['valores'] * 100)}%) | Esperado "
        f"{es(s['expected'])}; caliente "
        f"{', '.join(map(str, s['hot']))} = {s['hot_n']} "
        f"({es(s['hot_n'] / s['valores'] * 100)}%), frío "
        f"{', '.join(map(str, s['cold']))} = {s['cold_n']} "
        f"({es(s['cold_n'] / s['valores'] * 100)}%) | Desviaciones "
        f"normales para {ctx['n']} sorteos |",
        f"| Chi-cuadrado | χ² = {es(g['chi2'])}, gl 11, "
        f"p = {es(g['p'], 3)} | χ² = {es(s['chi2'])}, gl 14, "
        f"p = {es(s['p'], 3)} | Compatibles con el azar |",
        f"| Bonferroni | Más extremo {g['worst']}: "
        f"z = {es(g['z_worst'])}, p corregido {es(g['p_bonf'], 3)} | "
        f"Más extremo {s['worst']}: z = {es(s['z_worst'])}, "
        f"p = {es(s['p_worst'], 4)} → corregido {es(s['p_bonf'], 3)} | "
        f"Ningún número significativo tras corregir |",
        f"| Atraso máximo (al {fecha_corta(ctx['last'])}) | "
        + "; ".join(f"{k}: {d} sorteos" for d, k, _ in g["delays"][:3])
        + " | "
        + "; ".join(f"{k}: {d} sorteos" for d, k, _ in s["delays"][:3])
        + " | Atraso ≠ más probabilidad |",
        f"| Huecos vs. geométrica | {g['gaps']} huecos, media "
        f"{es(g['mean_gap'])} (esperada 12,0), máx {g['max_gap']}; χ² "
        f"p = {es(g['p_gap'], 3)} | {s['gaps']} huecos, media "
        f"{es(s['mean_gap'])} (esperada 15,0), máx {s['max_gap']}; χ² "
        f"p = {es(s['p_gap'], 3)} | Los atrasos siguen el azar |",
        f"| Miércoles vs. sábado | χ² = {es(g['chi2_ws'])}, gl 11; "
        f"p permutación = {es(g['p_perm'], 3)} | "
        f"χ² = {es(s['chi2_ws'])}, gl 14; p permutación = "
        f"{es(s['p_perm'], 3)} | Sin diferencia entre días |",
        f"| Estabilidad anual | χ² p: "
        + " / ".join(es(p, 3) for p in g["year_p"])
        + "; r = " + " / ".join(es(r) for r in g["corr_years"])
        + " | χ² p: " + " / ".join(es(p, 3) for p in s["year_p"])
        + "; r = " + " / ".join(es(r) for r in s["corr_years"])
        + " | Sin persistencia aprovechable |",
        f"| Backtest caliente | "
        f"{g['backtests'][0]['train_years'][0]}→"
        f"{g['backtests'][0]['test_year']}: núm. "
        f"{g['backtests'][0]['hot']['pick']}, "
        f"{es(g['backtests'][0]['hot']['rate'] * 100)}%; "
        f"{_train_label(g['backtests'][1]['train_years'])}→"
        f"{g['backtests'][1]['test_year']}: núm. "
        f"{g['backtests'][1]['hot']['pick']}, "
        f"{es(g['backtests'][1]['hot']['rate'] * 100)}% (azar 8,33%) | "
        f"{s['backtests'][0]['train_years'][0]}→"
        f"{s['backtests'][0]['test_year']}: núm. "
        f"{s['backtests'][0]['hot']['pick']}, "
        f"{es(s['backtests'][0]['hot']['rate'] * 100)}%; "
        f"{_train_label(s['backtests'][1]['train_years'])}→"
        f"{s['backtests'][1]['test_year']}: núm. "
        f"{s['backtests'][1]['hot']['pick']}, "
        f"{es(s['backtests'][1]['hot']['rate'] * 100)}% (azar 6,67%) | "
        f"Dentro del ruido de ~100 sorteos |",
        f"| Independencia | Más vs. suma principal "
        f"r = {es(g['corr_sum'], 3)} | Súper Más vs. suma "
        f"r = {es(s['corr_sum'], 3)}; Más vs. Súper Más "
        f"r = {es(ctx['mas']['corr_mas_super'], 3)} | Sin relación "
        f"detectable |",
        "",
        f"**Parejas Más×Súper Más:** {ctx['mas']['pairs']} parejas, 180 "
        f"posibles, esperado {es(ctx['mas']['exp_pair'])} por pareja. "
        f"Las más repetidas salieron {ctx['mas']['max_pair']} veces ("
        + ", ".join(f"Más {a}+Súper {b}"
                    for a, b in ctx["mas"]["max_pairs"])
        + f"), percentil Monte Carlo {es(ctx['mas']['pct_max'], 1)}: "
        f"normal por azar.",
    ]
    apendice = [
        f"## Todos los sorteos ({ctx['n']})",
        "",
        "| Fecha | Números | Más | Súper Más | Fuente |",
        "|---|---|---:|---:|---|",
    ]
    for d in draws:
        nums = ", ".join(f"{x:02d}" if x < 10 else str(x)
                         for x in d["numeros"])
        mas = d["mas"] if d["mas"] is not None else "—"
        apendice.append(
            f"| {d['fecha']} | {nums} | {mas} | {d['supermas']} | "
            f"{d.get('fuente', '')} |")
    return {"informe-cabecera": cabecera,
            "informe-conclusion": conclusion,
            "informe-frecuencias": freq_lines,
            "informe-avanzado": avanzado,
            "informe-mas": mas_tabla,
            "informe-apendice": apendice}


def _index_blocks(ctx, pairs):
    """Bloques de web/index.html; registra pares ES->EN en `pairs`."""
    def bi(es_text, en_text):
        pairs[es_text] = en_text
        return es_text

    a = ctx["adv"]
    g, s = ctx["mas"]["games"]["mas"], ctx["mas"]["games"]["supermas"]
    corr = list(a["corr_years"].values())
    n, last = ctx["n"], ctx["last"]

    mas_nota = ["      <p class=\"small\">" + bi(
        f"Nota de datos: falta el Más del sorteo del 2024-01-10 en el "
        f"dataset, así que el Más tiene {g['valores']} valores "
        f"registrados y el Súper Más {s['valores']}. Los porcentajes y "
        f"el valor esperado de cada tabla usan esos totales.",
        f"Data note: the Más for the 2024-01-10 draw is missing from "
        f"the dataset, so Más has {g['valores']} recorded values and "
        f"Súper Más {s['valores']}. Each table's percentages and "
        f"expected value use those totals.") + "</p>"]

    bt_rows = []
    for bt in ctx["backtests"]:
        label_es = (f"Entrenar {_train_label(bt['train_years'])} "
                    f"({bt['n_train']}) → probar {bt['test_year']} "
                    f"({bt['n_test']})")
        label_en = (f"Train {_train_label(bt['train_years'])} "
                    f"({bt['n_train']}) → test {bt['test_year']} "
                    f"({bt['n_test']})")
        cells = [bi(label_es, label_en)]
        for key in ("hot", "cold", "control1", "control2"):
            cells.append(bi(es(bt[key]), en(bt[key])))
        bt_rows.append(
            "          <tr><td>" + cells[0] + "</td><td><strong>"
            + cells[1] + "</strong></td><td>" + cells[2] + "</td><td>"
            + cells[3] + "</td><td>" + cells[4] + "</td></tr>")
    max_hits = max(bt["max"] for bt in ctx["backtests"])
    backtests = [
        "      <p class=\"small\">" + bi(
            f"Backtests calculados sobre {n} sorteos hasta {last}; se "
            f"regeneran automáticamente al ampliar el dataset "
            f"(tools/sync_texts.py).",
            f"Backtests computed over {n} draws through {last}; they "
            f"are regenerated automatically when the dataset grows "
            f"(tools/sync_texts.py).") + "</p>",
        "      <div class=\"table-wrap\"><table>",
        "        <thead><tr><th>" + bi("Prueba", "Test") + "</th><th>"
        + bi("Caliente", "Hot") + "</th><th>" + bi("Fría", "Cold")
        + "</th><th>" + bi("Control 1–6", "Control 1–6") + "</th><th>"
        + bi("Control 5,10,…,30", "Control 5,10,…,30")
        + "</th></tr></thead>",
        "        <tbody>",
    ] + bt_rows + [
        "        </tbody>",
        "      </table></div>",
        "      <p>" + bi(
            f"El máximo en cualquier estrategia o control fue "
            f"{max_hits} aciertos. Jugar a los calientes no supera de "
            f"forma consistente al azar esperado (0,90).",
            f"The maximum for any strategy or control was {max_hits} "
            f"matches. Playing the hot numbers does not consistently "
            f"beat the expected chance level (0.90).")
        + " <strong>" + bi(
            f"No hay patrón predictivo, ni con {n} sorteos.",
            f"There is no predictive pattern, not even with {n} draws.")
        + "</strong></p>",
    ]

    def row(test_es, test_en, res_es, res_en, int_es, int_en):
        return ("          <tr><td>" + bi(test_es, test_en) + "</td><td>"
                + bi(res_es, res_en) + "</td><td>" + bi(int_es, int_en)
                + "</td></tr>")

    years_es = "; ".join(f"{y} = {es(v['p'], 3)}"
                         for y, v in sorted(a["years"].items()))
    years_en = "; ".join(f"{y} = {en(v['p'], 3)}"
                         for y, v in sorted(a["years"].items()))
    avanzado = [
        "      <p>" + bi(
            f"Diez pruebas estadísticas sobre los {n} sorteos "
            f"(reproducibles con",
            f"Ten statistical tests over the {n} draws (reproducible "
            f"with")
        + " <code>python3 tools/advanced.py</code>"
        + bi("). Hacer el análisis más preciso",
             "). Making the analysis more precise")
        + " <strong>" + bi(
            "no hace el próximo sorteo más predecible",
            "does not make the next draw more predictable")
        + "</strong>: " + bi(
            "cada sorteo es independiente y 6/6 = 0,000026% para "
            "cualquier boleto.",
            "each draw is independent and 6/6 = 0.000026% for any "
            "ticket.") + "</p>",
        "      <p class=\"small\">" + bi(
            f"Análisis avanzado calculado sobre {n} sorteos hasta "
            f"{last}; se regenera automáticamente al ampliar el "
            f"dataset (tools/sync_texts.py).",
            f"Advanced analysis computed over {n} draws through "
            f"{last}; it is regenerated automatically when the "
            f"dataset grows (tools/sync_texts.py).") + "</p>",
        "      <div class=\"table-wrap\"><table>",
        "        <thead><tr><th>" + bi("Prueba", "Test") + "</th><th>"
        + bi("Resultado", "Result") + "</th><th>"
        + bi("Interpretación", "Interpretation") + "</th></tr></thead>",
        "        <tbody>",
        row("Solapamiento entre sorteos consecutivos",
            "Overlap between consecutive draws",
            f"Media {es(a['mean_overlap'], 3)} (esperada 0,900); "
            f"χ² p = {es(a['p_overlap'], 3)}",
            f"Mean {en(a['mean_overlap'], 3)} (expected 0.900); "
            f"χ² p = {en(a['p_overlap'], 3)}",
            "Compatible con el azar: un sorteo no “hereda” números "
            "del anterior.",
            "Consistent with chance: a draw does not “inherit” "
            "numbers from the previous one."),
        row("Huecos entre apariciones", "Gaps between appearances",
            f"Media {es(a['mean_gap'])} sorteos (esperada 6,67); "
            f"KS p ≈ {es(a['ks_p'], 3)}; χ² p = {es(a['p_gap'], 3)}",
            f"Mean {en(a['mean_gap'])} draws (expected 6.67); "
            f"KS p ≈ {en(a['ks_p'], 3)}; χ² p = {en(a['p_gap'], 3)}",
            "Los atrasos siguen la geométrica del azar. Estar "
            "atrasado no acerca la salida.",
            "Overdue gaps follow the geometric distribution of "
            "chance. Being overdue does not bring a number closer "
            "to coming up."),
        row(f"Miércoles ({a['wed']}) vs. sábado ({a['sat']})",
            f"Wednesday ({a['wed']}) vs. Saturday ({a['sat']})",
            f"χ² = {es(a['chi2_ws'])}; p permutación = "
            f"{es(a['p_perm'], 3)}",
            f"χ² = {en(a['chi2_ws'])}; permutation p = "
            f"{en(a['p_perm'], 3)}",
            "Sin diferencia significativa entre días.",
            "No significant difference between days."),
        row("Estabilidad por año", "Year-to-year stability",
            f"χ² p: {years_es}. Correlaciones r = {es(corr[0])} / "
            f"{es(corr[1])} / {es(corr[2])}",
            f"χ² p: {years_en}. Correlations r = {en(corr[0])} / "
            f"{en(corr[1])} / {en(corr[2])}",
            "Lo caliente un año no se mantiene caliente al siguiente.",
            "What is hot one year does not stay hot the next."),
        row("Pares que salen juntos", "Pairs that come up together",
            f"Esperado {es(ctx['exp_pair'])} por par; máximo "
            f"{a['top_pairs'][0][0][0]}-{a['top_pairs'][0][0][1]} = "
            f"{a['max_pair']} (percentil Monte Carlo "
            f"{es(a['mc_max_pair_pct'], 1)})",
            f"Expected {en(ctx['exp_pair'])} per pair; maximum "
            f"{a['top_pairs'][0][0][0]}-{a['top_pairs'][0][0][1]} = "
            f"{a['max_pair']} (Monte Carlo percentile "
            f"{en(a['mc_max_pair_pct'], 1)})",
            "El par más repetido es normal cuando hay 780 pares "
            "posibles.",
            "The most repeated pair is normal when there are 780 "
            "possible pairs."),
        row("Suma y pares/impares", "Sum and even/odd",
            f"Suma media {es(a['mean_sum'], 1)} (esperada 123,0; "
            f"p = {es(a['p_sum'], 3)}); pares χ² "
            f"p = {es(a['p_evens'], 3)}",
            f"Mean sum {en(a['mean_sum'], 1)} (expected 123.0; "
            f"p = {en(a['p_sum'], 3)}); even count χ² "
            f"p = {en(a['p_evens'], 3)}",
            "Compatible con el azar.", "Consistent with chance."),
        row("Más (1–12) y Súper Más (1–15)",
            "Más (1–12) and Súper Más (1–15)",
            f"χ² p = {es(g['p'], 3)} y p = {es(s['p'], 3)}",
            f"χ² p = {en(g['p'], 3)} and p = {en(s['p'], 3)}",
            "También compatibles con el azar.",
            "Also consistent with chance."),
        row(f"El número más caliente ({a['hot']} = "
            f"{ctx['freq'][a['hot']]})",
            f"The hottest number ({a['hot']} = "
            f"{ctx['freq'][a['hot']]})",
            f"z = +{es(a['z_hot'])}; p = {es(a['p_hot_raw'], 4)}, "
            f"pero Bonferroni (40 números) "
            f"p = {es(min(1.0, a['p_hot_raw'] * 40), 3)}",
            f"z = +{en(a['z_hot'])}; p = {en(a['p_hot_raw'], 4)}, "
            f"but Bonferroni (40 numbers) "
            f"p = {en(min(1.0, a['p_hot_raw'] * 40), 3)}",
            "Al mirar 40 números, que uno destaque así es esperable "
            "por azar. No es significativo.",
            "When looking at 40 numbers, one standing out like this "
            "is expected by chance. It is not significant."),
        row("Contracción bayesiana", "Bayesian shrinkage",
            f"{a['hot']}: "
            f"{es(ctx['freq'][a['hot']] / n * 100, 1)}% observado → "
            f"{es((ctx['freq'][a['hot']] + 15) / (n + 100) * 100, 1)}% "
            f"con prior hacia 15%; {a['cold']}: "
            f"{es(ctx['freq'][a['cold']] / n * 100, 1)}% → "
            f"{es((ctx['freq'][a['cold']] + 15) / (n + 100) * 100, 1)}%",
            f"{a['hot']}: "
            f"{en(ctx['freq'][a['hot']] / n * 100, 1)}% observed → "
            f"{en((ctx['freq'][a['hot']] + 15) / (n + 100) * 100, 1)}% "
            f"with a prior toward 15%; {a['cold']}: "
            f"{en(ctx['freq'][a['cold']] / n * 100, 1)}% → "
            f"{en((ctx['freq'][a['cold']] + 15) / (n + 100) * 100, 1)}%",
            "La estimación se acerca al 15% teórico; elegir el "
            "máximo sesga al alza.",
            "The estimate moves toward the theoretical 15%; "
            "picking the maximum biases it upward."),
        row(f"Monte Carlo (10.000 periodos de {n} sorteos)",
            f"Monte Carlo (10,000 periods of {n} draws)",
            f"χ² observado en percentil {es(a['mc']['chi2']['pct'], 1)}; "
            f"frecuencia máxima {max(ctx['freq'].values())} en "
            f"percentil {es(a['mc']['max_freq']['pct'], 1)}; backtest "
            f"caliente en percentil "
            f"{es(a['mc']['hot_backtest']['pct'], 1)}",
            f"Observed χ² at percentile {en(a['mc']['chi2']['pct'], 1)}; "
            f"maximum frequency {max(ctx['freq'].values())} at "
            f"percentile {en(a['mc']['max_freq']['pct'], 1)}; hot "
            f"backtest at percentile "
            f"{en(a['mc']['hot_backtest']['pct'], 1)}",
            "Nada extremo: periodos puramente aleatorios producen lo "
            "mismo o más.",
            "Nothing extreme: purely random periods produce the "
            "same or more."),
        "        </tbody>",
        "      </table></div>",
    ]

    formulas = [
        "        <li><strong>" + bi("Hueco medio entre apariciones:",
                                     "Mean gap between appearances:")
        + "</strong> " + bi(
            f"1/p con p = 6/40 = 0,15 → 6,67 sorteos (observado: "
            f"{es(a['mean_gap'])}).",
            f"1/p with p = 6/40 = 0.15 → 6.67 draws (observed: "
            f"{en(a['mean_gap'])}).") + "</li>",
        "        <li><strong>" + bi(
            "Solapamiento esperado entre sorteos consecutivos:",
            "Expected overlap between consecutive draws:")
        + "</strong> " + bi(
            f"6 × 6/40 = 0,90 números (observado: "
            f"{es(a['mean_overlap'], 3)}).",
            f"6 × 6/40 = 0.90 numbers (observed: "
            f"{en(a['mean_overlap'], 3)}).") + "</li>",
        "        <li><strong>" + bi("Corrección de Bonferroni:",
                                     "Bonferroni correction:")
        + "</strong> " + bi(
            f"al probar 40 números, el umbral es p < 0,05/40 = "
            f"0,00125. El {a['hot']} tiene p = {es(a['p_hot_raw'], 4)}: "
            f"no lo supera.",
            f"when testing 40 numbers, the threshold is p < 0.05/40 "
            f"= 0.00125. Number {a['hot']} has "
            f"p = {en(a['p_hot_raw'], 4)}: it does not pass it.")
        .replace("<", "&lt;") + "</li>",
    ]
    return {"mas-nota": mas_nota, "backtests": backtests,
            "avanzado": avanzado, "formulas-observadas": formulas}


def _blocks(root, draws):
    ctx = context(draws)
    pairs = {}
    index = _index_blocks(ctx, pairs)
    i18n_lines = [
        "  // Entradas generadas por tools/sync_texts.py para los textos",
        "  // con cifras de web/index.html (bloques sync). No editar.",
    ]
    for es_text in sorted(pairs):
        i18n_lines.append(
            "  " + _js_str(es_text) + ": " + _js_str(pairs[es_text]) + ",")
    skill = _skill_blocks(ctx)
    return ctx, {
        "README.md": _readme_blocks(ctx),
        "data/README.md": _data_blocks(ctx),
        "tools/README.md": _tools_blocks(ctx),
        "skills/loto-leidsa/SKILL.md": skill,
        ".claude/skills/loto-leidsa/SKILL.md": skill,
        "docs/INFORME_LOTO_2024_2026.md": _informe_blocks(ctx, draws),
        "web/index.html": index,
        "web/app.js": {"i18n-generado": i18n_lines},
    }


def _js_str(text):
    return '"' + text.replace("\\", "\\\\").replace('"', '\\"') + '"'


def _replace_block(text, name, content_lines, js=False):
    if js:
        start, end = f"  // sync:{name}", f"  // /sync:{name}"
    else:
        start, end = f"<!-- sync:{name} -->", f"<!-- /sync:{name} -->"
    pattern = re.compile(
        r"^([ \t]*)" + re.escape(start) + r"[ \t]*\n.*?^[ \t]*"
        + re.escape(end) + r"[ \t]*$",
        re.MULTILINE | re.DOTALL)
    replacement = start + "\n" + "\n".join(content_lines) + "\n" + end
    new_text, count = pattern.subn(lambda m: replacement, text, count=1)
    if count != 1:
        raise SyncError(f"bloque sync:{name} no encontrado o duplicado")
    return new_text


def _special_replacements(relpath, text, ctx):
    """Sustituciones con regex donde no caben marcadores (frontmatter/JSON)."""
    if relpath.endswith("SKILL.md"):
        text, count = re.subn(
            r"a partir de los \d+ sorteos del 3 ene 2024 al "
            r"\d+ [a-z]{3} \d{4} \(v[\d.]+\)",
            f"a partir de los {ctx['n']} sorteos del "
            f"{fecha_corta(ctx['first'])} al {fecha_corta(ctx['last'])} "
            f"(v1.9.0)",
            text, count=1)
        if count != 1:
            raise SyncError(f"{relpath}: descripción no sincronizable")
        text = re.sub(
            r"Si te\s+preguntan por un sorteo posterior al "
            r"[^y]+y no está en el CSV/la\s+API",
            f"Si te\n  preguntan por un sorteo posterior al "
            f"{fecha_corta(ctx['last'])} y no está en el CSV/la\n  API",
            text, count=1)
    if relpath in (".claude-plugin/plugin.json",
                   ".claude-plugin/marketplace.json"):
        text = re.sub(r"sobre \d+ sorteos", f"sobre {ctx['n']} sorteos",
                      text)
        text = re.sub(r"; \d+ sorteos,", f"; {ctx['n']} sorteos,", text)
    return text


SPECIAL_FILES = ["skills/loto-leidsa/SKILL.md",
                 ".claude/skills/loto-leidsa/SKILL.md",
                 ".claude-plugin/plugin.json",
                 ".claude-plugin/marketplace.json"]


def synced_contents(root, draws):
    """{ruta_relativa: contenido_esperado} de todos los archivos sync."""
    ctx, blocks = _blocks(root, draws)
    expected = {}
    for relpath, file_blocks in blocks.items():
        path = os.path.join(root, relpath)
        if not os.path.isfile(path):
            raise SyncError(f"falta {relpath} para sincronizar textos")
        with open(path, encoding="utf-8") as f:
            text = f.read()
        for name, lines in file_blocks.items():
            text = _replace_block(text, name, lines,
                                  js=relpath.endswith(".js"))
        text = _special_replacements(relpath, text, ctx)
        expected[relpath] = text
    for relpath in SPECIAL_FILES:
        if relpath in expected:
            continue
        path = os.path.join(root, relpath)
        if not os.path.isfile(path):
            raise SyncError(f"falta {relpath} para sincronizar textos")
        with open(path, encoding="utf-8") as f:
            expected[relpath] = _special_replacements(
                relpath, f.read(), ctx)
    return expected


def apply_sync(root, draws, check=False):
    """Escribe los bloques sync (o verifica con check=True).

    Devuelve la lista de rutas relativas modificadas (o desincronizadas
    en modo check). Idempotente.
    """
    expected = synced_contents(root, draws)
    changed = []
    for relpath, content in sorted(expected.items()):
        path = os.path.join(root, relpath)
        with open(path, encoding="utf-8") as f:
            current = f.read()
        if current != content:
            changed.append(relpath)
            if not check:
                with open(path, "w", encoding="utf-8", newline="\n") as f:
                    f.write(content)
    return changed


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--check", action="store_true",
                    help="verificar sin escribir; falla si hay textos "
                         "desincronizados")
    ap.add_argument("--root",
                    default=os.path.dirname(os.path.dirname(
                        os.path.abspath(__file__))),
                    help="raíz del proyecto")
    args = ap.parse_args(argv)
    import build_data
    try:
        csv_path = build_data.find_csv(args.root)
        draws = build_data.load_draws(csv_path)
        changed = apply_sync(args.root, draws, check=args.check)
    except (SyncError, build_data.DataError, OSError) as e:
        print(f"ERROR: {e}", file=sys.stderr)
        return 1
    if args.check and changed:
        print("ERROR: textos desincronizados: " + ", ".join(changed)
              + "; ejecuta python3 tools/build_data.py", file=sys.stderr)
        return 1
    print(("OK: textos sincronizados" if not changed else
           "Sincronizados: " + ", ".join(changed))
          + f" ({len(draws)} sorteos, hasta {draws[-1]['fecha']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
