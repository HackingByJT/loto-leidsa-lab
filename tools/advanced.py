#!/usr/bin/env python3
"""LotoLeidsa Lab — análisis estadístico avanzado (solo biblioteca estándar).

Pruebas sobre el dataset completo (2024-2026):
solapamiento entre sorteos consecutivos, huecos entre apariciones,
miércoles vs. sábado, estabilidad por año, co-ocurrencia de pares,
suma y pares/impares, Más y Súper Más, corrección de Bonferroni,
contracción bayesiana y simulación Monte Carlo con semilla fija.

Uso:
    python3 tools/advanced.py [ruta/al/csv]

Aviso: esto es estadística histórica descriptiva, NO predicción.
Ninguna fórmula hace el próximo sorteo más predecible: cada sorteo es
independiente y acertar los 6 números con un boleto es 1 en 3.838.380
(0,000026%), igual para cualquier boleto.
Licencia Apache 2.0 (ver LICENSE).
"""
import csv
import math
import random
import sys
from collections import Counter
from datetime import date
from itertools import combinations

def _default_csv():
    """CSV más reciente en data/ (por nombre), relativo a la raíz del proyecto.

    Antes era una ruta fija relativa al directorio actual: fallaba al
    ejecutar la herramienta desde otra carpeta o tras renombrar el CSV.
    """
    import glob
    import os
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    found = sorted(glob.glob(os.path.join(root, "data", "loto_leidsa_*.csv")))
    return found[-1] if found else os.path.join(
        root, "data", "loto_leidsa_2024-01-01_a_2026-12-09.csv")


DEFAULT_CSV = _default_csv()
SEED = 20261211
MC_PERIODS = 10000       # periodos simulados del tamaño del dataset
MC_PAIR_PERIODS = 2000   # periodos para el máximo de pares (más costoso)
PERMUTATIONS = 5000      # permutaciones miércoles/sábado


# ---------- utilidades estadísticas (sin SciPy) ----------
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


def chi2_p(chi2, df):
    return 1.0 - gammainc_reg(df / 2.0, chi2 / 2.0)


def norm_sf(z):
    """P(Z > z) para la normal estándar."""
    return 0.5 * math.erfc(z / math.sqrt(2.0))


def kolmogorov_sf(lam):
    """P(K > lam), distribución de Kolmogorov (aprox. para KS)."""
    if lam <= 0:
        return 1.0
    s = 0.0
    for k in range(1, 101):
        s += 2.0 * ((-1) ** (k - 1)) * math.exp(-2.0 * k * k * lam * lam)
    return max(0.0, min(1.0, s))


def corr(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    den = math.sqrt(sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys))
    return num / den if den else float("nan")


def percentile(sorted_vals, q):
    if not sorted_vals:
        return float("nan")
    idx = min(len(sorted_vals) - 1, max(0, int(q * len(sorted_vals))))
    return sorted_vals[idx]


def pct_rank(sorted_vals, observed):
    """% de valores simulados <= observado."""
    return 100.0 * sum(1 for v in sorted_vals if v <= observed) / len(sorted_vals)


def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append({
                "fecha": r["fecha"],
                "date": date.fromisoformat(r["fecha"]),
                "numeros": sorted(int(r[k]) for k in ("n1", "n2", "n3", "n4", "n5", "n6")),
                "mas": int(r["mas"]) if r["mas"].strip() else None,
                "supermas": int(r["supermas"]) if r["supermas"].strip() else None,
            })
    rows.sort(key=lambda r: r["fecha"])
    return rows


def chi2_uniform(counts, expected):
    return sum((c - expected) ** 2 / expected for c in counts)


def compute(rows, emit=lambda *a, **k: None, path=None):
    """Calcula las 10 pruebas; emit=print reproduce la salida CLI."""
    n = len(rows)
    for r in rows:
        if len(set(r["numeros"])) != 6 or any(x < 1 or x > 40 for x in r["numeros"]):
            raise ValueError(f"Sorteo inválido: {r}")
    freq = Counter()
    for r in rows:
        freq.update(r["numeros"])
    exp = n * 6 / 40
    emit("LotoLeidsa Lab — análisis avanzado (historia, no pronóstico)")
    if path:
        emit(f"CSV: {path}")
    emit(f"Sorteos: {n}  ({rows[0]['fecha']} a {rows[-1]['fecha']})")
    emit("Aviso: ninguna prueba de este script predice el próximo sorteo; "
          "6/6 = 1 en 3.838.380 (0,000026%) para cualquier boleto.")

    # 1. Solapamiento entre sorteos consecutivos
    overlaps = [len(set(rows[i]["numeros"]) & set(rows[i + 1]["numeros"]))
                for i in range(n - 1)]
    obs_ov = Counter(overlaps)
    mean_ov = sum(overlaps) / len(overlaps)
    # P(solapar k) hipergeométrica: C(6,k)*C(34,6-k)/C(40,6)
    p_ov = {k: math.comb(6, k) * math.comb(34, 6 - k) / math.comb(40, 6) for k in range(7)}
    # Chi-cuadrado agrupando k>=4 (esperados pequeños)
    groups = [(0, [0]), (1, [1]), (2, [2]), (3, [3]), (4, [4, 5, 6])]
    chi2_ov = 0.0
    for _, ks in groups:
        o = sum(obs_ov[k] for k in ks)
        e = len(overlaps) * sum(p_ov[k] for k in ks)
        chi2_ov += (o - e) ** 2 / e
    emit(f"\n1) Solapamiento consecutivo ({len(overlaps)} pares de sorteos): "
          f"media {mean_ov:.3f} (esperada 0,900)")
    emit("   Distribución observada:", dict(sorted(obs_ov.items())),
          "| esperada:", {k: round(len(overlaps) * p_ov[k], 1) for k in range(7)})
    emit(f"   Chi-cuadrado (agrupado >=4): chi2 = {chi2_ov:.2f}, gl = 4, p = {chi2_p(chi2_ov, 4):.3f}")

    # 2. Huecos entre apariciones vs geométrica(p=0,15)
    positions = {k: [] for k in range(1, 41)}
    for i, r in enumerate(rows):
        for x in r["numeros"]:
            positions[x].append(i)
    gaps = []
    for k in range(1, 41):
        pos = positions[k]
        gaps.extend(pos[i + 1] - pos[i] for i in range(len(pos) - 1))
    gaps.sort()
    mean_gap = sum(gaps) / len(gaps)
    max_gap = gaps[-1]
    p = 0.15
    # KS: CDF empírica vs CDF geométrica F(g)=1-(1-p)^g
    d_ks = 0.0
    gap_counts = Counter(gaps)
    cum = 0
    for g in range(1, max_gap + 1):
        # F_emp(g-) vs F_teo(g-) y F_emp(g) vs F_teo(g), geométrica discreta
        d_ks = max(d_ks, abs(cum / len(gaps) - (1 - (1 - p) ** (g - 1))))
        cum += gap_counts[g]
        d_ks = max(d_ks, abs(cum / len(gaps) - (1 - (1 - p) ** g)))
    lam = (math.sqrt(len(gaps)) + 0.12 + 0.11 / math.sqrt(len(gaps))) * d_ks
    emit(f"\n2) Huecos entre apariciones: {len(gaps)} huecos, media {mean_gap:.2f} sorteos "
          f"(esperada geométrica 1/0,15 = {1/p:.2f}), máximo {max_gap}")
    emit(f"   KS vs geométrica(p=0,15): D = {d_ks:.4f}, p aprox. = {kolmogorov_sf(lam):.3f} "
          "(aprox.: la geométrica es discreta)")
    gap_bins = [(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 8), (9, 12), (13, None)]
    chi2_gap = 0.0
    for a, b in gap_bins:
        o = sum(v for g, v in gap_counts.items() if g >= a and (b is None or g <= b))
        prob = (1 - p) ** (a - 1) - ((1 - p) ** b if b is not None else 0.0)
        e = len(gaps) * prob
        chi2_gap += (o - e) ** 2 / e
    emit(f"   Chi-cuadrado huecos (8 grupos): chi2 = {chi2_gap:.2f}, gl = 7, "
          f"p = {chi2_p(chi2_gap, 7):.3f}")

    # 3. Miércoles vs sábado (permutación de etiquetas)
    wed = [r for r in rows if r["date"].weekday() == 2]
    sat = [r for r in rows if r["date"].weekday() == 5]
    other = n - len(wed) - len(sat)
    def weekday_chi2(wed_rows, sat_rows):
        fw, fs = Counter(), Counter()
        for r in wed_rows:
            fw.update(r["numeros"])
        for r in sat_rows:
            fs.update(r["numeros"])
        tot_w, tot_s = 6 * len(wed_rows), 6 * len(sat_rows)
        chi2 = 0.0
        for k in range(1, 41):
            total_k = fw[k] + fs[k]
            ew = total_k * tot_w / (tot_w + tot_s)
            es = total_k * tot_s / (tot_w + tot_s)
            if ew > 0:
                chi2 += (fw[k] - ew) ** 2 / ew
            if es > 0:
                chi2 += (fs[k] - es) ** 2 / es
        return chi2
    chi2_ws = weekday_chi2(wed, sat)
    rng = random.Random(SEED)
    pool = wed + sat
    perm_ge = 0
    for _ in range(PERMUTATIONS):
        rng.shuffle(pool)
        if weekday_chi2(pool[:len(wed)], pool[len(wed):]) >= chi2_ws:
            perm_ge += 1
    p_perm = (perm_ge + 1) / (PERMUTATIONS + 1)
    emit(f"\n3) Miércoles ({len(wed)}) vs sábado ({len(sat)})"
          + (f" [otros días: {other}]" if other else "") +
          f": chi2 homogeneidad = {chi2_ws:.2f}, gl = 39, p chi2 = {chi2_p(chi2_ws, 39):.3f}, "
          f"p permutación ({PERMUTATIONS}) = {p_perm:.3f}")

    # 4. Estabilidad por año
    years = {}
    for r in rows:
        years.setdefault(r["date"].year, []).append(r)
    freq_year = {}
    emit("\n4) Estabilidad por año:")
    for y in sorted(years):
        fy = Counter()
        for r in years[y]:
            fy.update(r["numeros"])
        freq_year[y] = [fy[k] for k in range(1, 41)]
        ey = len(years[y]) * 6 / 40
        cy = chi2_uniform(freq_year[y], ey)
        emit(f"   {y}: {len(years[y])} sorteos, chi2 = {cy:.2f}, gl = 39, p = {chi2_p(cy, 39):.3f}")
    ys = sorted(years)
    for a, b in [(ys[0], ys[1]), (ys[1], ys[2]), (ys[0], ys[2])]:
        emit(f"   Correlación de frecuencias {a}-{b}: r = {corr(freq_year[a], freq_year[b]):.2f}")

    # 5. Co-ocurrencia de pares
    pair_counts = Counter()
    for r in rows:
        for a, b in combinations(r["numeros"], 2):
            pair_counts[(a, b)] += 1
    exp_pair = n * math.comb(6, 2) / math.comb(40, 2)
    top_pairs = pair_counts.most_common(5)
    max_pair = top_pairs[0][1]
    emit(f"\n5) Pares: esperado por par {exp_pair:.2f} veces; máximo observado {max_pair} "
          f"({top_pairs[0][0][0]}-{top_pairs[0][0][1]}); top 5: "
          + ", ".join(f"{a}-{b}={c}" for (a, b), c in top_pairs))

    # 6. Suma y pares/impares
    sums = [sum(r["numeros"]) for r in rows]
    mean_sum = sum(sums) / n
    var_sum = sum((s - mean_sum) ** 2 for s in sums) / (n - 1)
    # Suma de 6 sin reemplazo de 1..40: media 6*20,5=123; var = 6*((40^2-1)/12)*(34/39)
    var_theo = 6 * ((40 ** 2 - 1) / 12) * (34 / 39)
    z_sum = (mean_sum - 123.0) / math.sqrt(var_theo / n)
    evens = Counter(sum(1 for x in r["numeros"] if x % 2 == 0) for r in rows)
    chi2_ev = 0.0
    exp_ev = {}
    for k in range(7):
        exp_ev[k] = n * math.comb(20, k) * math.comb(20, 6 - k) / math.comb(40, 6)
    for ks in ([0, 1], [2], [3], [4], [5, 6]):
        o = sum(evens[k] for k in ks)
        e = sum(exp_ev[k] for k in ks)
        chi2_ev += (o - e) ** 2 / e
    emit(f"\n6) Suma por sorteo: media {mean_sum:.1f} (esperada 123,0), "
          f"desv. típica {math.sqrt(var_sum):.1f} (teórica {math.sqrt(var_theo):.1f}), "
          f"z de la media = {z_sum:.2f}, p = {2 * norm_sf(abs(z_sum)):.3f}")
    emit(f"   Pares por sorteo: observado {dict(sorted(evens.items()))}, "
          f"esperado {{ {', '.join(f'{k}: {exp_ev[k]:.1f}' for k in range(7))} }}")
    emit(f"   Chi-cuadrado pares (agrupado): chi2 = {chi2_ev:.2f}, gl = 4, p = {chi2_p(chi2_ev, 4):.3f}")

    # 7. Más y Súper Más
    for label, key, kmax in (("Más", "mas", 12), ("Súper Más", "supermas", 15)):
        vals = [r[key] for r in rows if r[key] is not None]
        c = Counter(vals)
        counts = [c[k] for k in range(1, kmax + 1)]
        e = len(vals) / kmax
        chi2 = chi2_uniform(counts, e)
        emit(f"\n7) {label} (1-{kmax}): {len(vals)} valores"
              + (f", {n - len(vals)} sin dato" if len(vals) < n else "") +
              f", esperado {e:.1f} por número, chi2 = {chi2:.2f}, gl = {kmax - 1}, "
              f"p = {chi2_p(chi2, kmax - 1):.3f}; conteos {counts}")

    # 8. Z por número + Bonferroni
    sd = math.sqrt(n * 0.15 * 0.85)
    zs = {k: (freq[k] - exp) / sd for k in range(1, 41)}
    hot = max(zs, key=lambda k: zs[k])
    cold = min(zs, key=lambda k: zs[k])
    for label, k in (("más caliente", hot), ("más frío", cold)):
        p_raw = 2 * norm_sf(abs(zs[k]))
        emit(f"\n8) Número {label}: {k} = {freq[k]} veces (esperado {exp:.2f}), "
              f"z = {zs[k]:+.2f}, p sin corregir = {p_raw:.4f}, "
              f"p Bonferroni (x40) = {min(1.0, p_raw * 40):.3f}")
    emit(f"   Umbral Bonferroni para 40 números: p < {0.05/40:.4f}")
    # z crítico exacto por bisección
    lo, hi = 0.0, 10.0
    for _ in range(80):
        mid = (lo + hi) / 2
        if 2 * norm_sf(mid) > 0.05 / 40:
            lo = mid
        else:
            hi = mid
    emit(f"   |z| crítico Bonferroni exacto: {(lo + hi) / 2:.2f}")

    # 9. Bayes: Beta posterior
    emit("\n9) Bayes (posterior Beta por número):")
    for label, k in (("más caliente", hot), ("más frío", cold)):
        post_uniform = (freq[k] + 1) / (n + 2)
        # Prior informativa centrada en 15%: Beta(15,85) = 100 pseudo-sorteos
        post_shrink = (freq[k] + 15) / (n + 100)
        emit(f"   {k} ({label}, {freq[k]}/{n} = {100*freq[k]/n:.1f}%): "
              f"media posterior prior uniforme Beta(1,1) = {100*post_uniform:.1f}%; "
              f"con contracción Beta(15,85) hacia 15% = {100*post_shrink:.1f}%")
    emit("   Nota: elegir el máximo de 40 números sesga la estimación al alza; "
          "tras Bonferroni no es significativo (ver punto 8).")

    # 10. Monte Carlo: periodos completos de n sorteos
    emit(f"\n10) Monte Carlo (semilla {SEED}, {MC_PERIODS} periodos de {n} sorteos):")
    rng = random.Random(SEED + 1)
    chi2_obs = chi2_uniform([freq[k] for k in range(1, 41)], exp)
    max_obs, min_obs = max(freq.values()), min(freq.values())
    # Backtest caliente real: entrenar 2024-2025 (203), probar 2026 (98)
    train = [r for r in rows if r["fecha"] < "2026-01-01"]
    test = [r for r in rows if r["fecha"] >= "2026-01-01"]
    f_train = Counter()
    for r in train:
        f_train.update(r["numeros"])
    hot_pick = set(sorted(range(1, 41), key=lambda k: (-f_train[k], k))[:6])
    hot_obs = sum(len(hot_pick & set(r["numeros"])) for r in test) / len(test)
    sim_chi2, sim_max, sim_min, sim_hot = [], [], [], []
    n_train, n_test = len(train), len(test)
    sample = rng.sample
    population = range(1, 41)
    for _ in range(MC_PERIODS):
        sim_freq = [0] * 41
        sim_train_freq = [0] * 41
        test_draws = []
        for i in range(n_train):
            for x in sample(population, 6):
                sim_freq[x] += 1
                sim_train_freq[x] += 1
        for i in range(n_test):
            draw = sample(population, 6)
            for x in draw:
                sim_freq[x] += 1
            test_draws.append(draw)
        counts = sim_freq[1:]
        sim_chi2.append(chi2_uniform(counts, exp))
        sim_max.append(max(counts))
        sim_min.append(min(counts))
        pick = set(sorted(population, key=lambda k: (-sim_train_freq[k], k))[:6])
        sim_hot.append(sum(len(pick.intersection(d)) for d in test_draws) / n_test)
    for label, sims, obs, fmt in (
            ("chi-cuadrado de uniformidad", sim_chi2, chi2_obs, "{:.2f}"),
            ("frecuencia máxima", sim_max, max_obs, "{:.0f}"),
            ("frecuencia mínima", sim_min, min_obs, "{:.0f}"),
            ("media backtest caliente 2024-2025->2026", sim_hot, hot_obs, "{:.3f}")):
        s = sorted(sims)
        emit(f"   {label}: observado {fmt.format(obs)}, "
              f"simulado mediana {fmt.format(percentile(s, 0.5))}, "
              f"rango 5-95% [{fmt.format(percentile(s, 0.05))}, {fmt.format(percentile(s, 0.95))}], "
              f"percentil del observado = {pct_rank(s, obs):.1f}")
    # Máximo de pares por Monte Carlo (menos periodos, más costoso)
    rng = random.Random(SEED + 2)
    sim_max_pair = []
    for _ in range(MC_PAIR_PERIODS):
        pc = Counter()
        for _ in range(n):
            draw = sorted(rng.sample(range(1, 41), 6))
            for a, b in combinations(draw, 2):
                pc[(a, b)] += 1
        sim_max_pair.append(max(pc.values()))
    s = sorted(sim_max_pair)
    emit(f"   máximo de pares ({MC_PAIR_PERIODS} periodos): observado {max_pair}, "
          f"simulado mediana {percentile(s, 0.5)}, rango 5-95% "
          f"[{percentile(s, 0.05)}, {percentile(s, 0.95)}], "
          f"percentil del observado = {pct_rank(s, max_pair):.1f}")

    result = {
        "n": n, "mean_overlap": mean_ov, "chi2_overlap": chi2_ov,
        "p_overlap": chi2_p(chi2_ov, 4), "gaps": len(gaps),
        "mean_gap": mean_gap, "max_gap": max_gap, "ks_d": d_ks,
        "ks_p": kolmogorov_sf(lam), "chi2_gap": chi2_gap,
        "p_gap": chi2_p(chi2_gap, 7), "wed": len(wed), "sat": len(sat),
        "chi2_ws": chi2_ws, "p_ws": chi2_p(chi2_ws, 39), "p_perm": p_perm,
        "years": {y: {"n": len(years[y]),
                      "chi2": chi2_uniform(freq_year[y], len(years[y]) * 6 / 40),
                      "p": chi2_p(chi2_uniform(freq_year[y], len(years[y]) * 6 / 40), 39)}
                  for y in ys},
        "corr_years": {(a, b): corr(freq_year[a], freq_year[b])
                       for a, b in [(ys[0], ys[1]), (ys[1], ys[2]), (ys[0], ys[2])]},
        "exp_pair": exp_pair, "top_pairs": top_pairs, "max_pair": max_pair,
        "mean_sum": mean_sum, "sd_sum": math.sqrt(var_sum),
        "sd_theo": math.sqrt(var_theo), "z_sum": z_sum,
        "p_sum": 2 * norm_sf(abs(z_sum)), "evens": dict(sorted(evens.items())),
        "exp_evens": exp_ev, "chi2_evens": chi2_ev,
        "p_evens": chi2_p(chi2_ev, 4),
        "hot": hot, "cold": cold, "freq": dict(freq), "expected": exp,
        "z_hot": zs[hot], "z_cold": zs[cold],
        "p_hot_raw": 2 * norm_sf(abs(zs[hot])),
        "p_cold_raw": 2 * norm_sf(abs(zs[cold])),
        "chi2": chi2_obs, "hot_backtest": hot_obs,
        "mc": {label: {"obs": obs, "median": percentile(sorted(sims), 0.5),
                       "p05": percentile(sorted(sims), 0.05),
                       "p95": percentile(sorted(sims), 0.95),
                       "pct": pct_rank(sorted(sims), obs)}
               for label, sims, obs in (
                   ("chi2", sim_chi2, chi2_obs), ("max_freq", sim_max, max_obs),
                   ("min_freq", sim_min, min_obs), ("hot_backtest", sim_hot, hot_obs))},
        "mc_max_pair_pct": pct_rank(s, max_pair),
        "mc_max_pair_median": percentile(s, 0.5),
    }
    emit("\nVeredicto: si los p-valores no son pequeños y los percentiles Monte Carlo "
          "no son extremos, todo es compatible con el azar. Ninguna de estas "
          "pruebas convierte la historia en predicción: 6/6 = 0,000026% por boleto.")
    return result


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_CSV
    rows = load(path)
    try:
        compute(rows, emit=print, path=path)
    except ValueError as e:
        print(e)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
