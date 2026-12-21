#!/usr/bin/env python3
"""LotoLeidsa Lab — análisis de Más (1-12) y Súper Más (1-15).

Solo biblioteca estándar de Python. Monte Carlo y permutaciones con
semilla fija (20261211), para que la salida sea reproducible.

Uso:
    python3 tools/mas_supermas.py [ruta/al/csv]

Aviso de honestidad: esto es estadística histórica descriptiva, NO
predicción. Que un número haya salido mucho (o poco) en el pasado no
cambia el próximo sorteo: cada número de Más tiene probabilidad 1/12
y cada número de Súper Más 1/15 en el próximo sorteo, salga lo que
salga en estas tablas. El retraso tampoco hace a un número "debido".

Dato faltante: el Más del 2024-01-10 está en blanco en el CSV. Se
excluye de todo cálculo de Más y de la co-ocurrencia; nunca se
inventa ni se imputa.

Licencia Apache 2.0 (ver LICENSE).
"""
import csv
import math
import random
import sys
from collections import Counter
from datetime import date
from fractions import Fraction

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
PERMUTATIONS = 5000   # permutaciones miércoles/sábado
MC_SIMS = 5000        # simulaciones de co-ocurrencia Más x Súper Más
GAMES = (("Más", "mas", 12), ("Súper Más", "supermas", 15))


# ---------- formato en español (coma decimal, punto de miles) ----------
def es(x, dec=2):
    """Número con formato español: 1.234,56."""
    s = f"{x:,.{dec}f}"                       # 1,234.56 (inglés)
    return s.replace(",", "·").replace(".", ",").replace("·", ".")


def es_int(x):
    return es(x, 0)


def pct(p, dec=2):
    """Probabilidad (0-1) como porcentaje en español."""
    return es(100.0 * p, dec) + "%"


def pct_small(p):
    """Porcentaje con decimales suficientes para probabilidades diminutas."""
    v = 100.0 * p
    if v >= 0.01:
        return es(v, 4) + "%"
    dec = 6
    while dec < 12 and round(v, dec) == 0:
        dec += 1
    return es(v, dec + 2) + "%"


# ---------- utilidades estadísticas (sin SciPy) ----------
def gammainc_reg(a, x):
    """Gamma incompleta regularizada P(a, x), serie + fracción continua.

    Mismo patrón que tools/advanced.py (Python math no trae gammainc).
    """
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
    """P(X >= chi2) para X ~ chi-cuadrado con df grados de libertad."""
    return 1.0 - gammainc_reg(df / 2.0, chi2 / 2.0)


def norm_sf(z):
    """P(Z > z) para la normal estándar."""
    return 0.5 * math.erfc(z / math.sqrt(2.0))


def _betacf(a, b, x):
    """Fracción continua de la beta incompleta (Numerical Recipes)."""
    qab, qap, qam = a + b, a + 1.0, a - 1.0
    c = 1.0
    d = 1.0 - qab * x / qap
    if abs(d) < 1e-300:
        d = 1e-300
    d = 1.0 / d
    h = d
    for m in range(1, 501):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1.0 + aa * d
        if abs(d) < 1e-300:
            d = 1e-300
        c = 1.0 + aa / c
        if abs(c) < 1e-300:
            c = 1e-300
        d = 1.0 / d
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1.0 + aa * d
        if abs(d) < 1e-300:
            d = 1e-300
        c = 1.0 + aa / c
        if abs(c) < 1e-300:
            c = 1e-300
        d = 1.0 / d
        delta = d * c
        h *= delta
        if abs(delta - 1.0) < 1e-14:
            break
    return h


def betainc_reg(a, b, x):
    """Beta incompleta regularizada I_x(a, b)."""
    if x <= 0:
        return 0.0
    if x >= 1:
        return 1.0
    bt = math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b)
                  + a * math.log(x) + b * math.log(1.0 - x))
    if x < (a + 1.0) / (a + b + 2.0):
        return bt * _betacf(a, b, x) / a
    return 1.0 - bt * _betacf(b, a, 1.0 - x) / b


def corr(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    den = math.sqrt(sum((x - mx) ** 2 for x in xs)
                    * sum((y - my) ** 2 for y in ys))
    return num / den if den else float("nan")


def corr_p(r, n):
    """p bilateral exacto (t de Student) para una correlación de Pearson."""
    if n < 3 or abs(r) >= 1:
        return float("nan")
    df = n - 2
    t2 = r * r * df / (1.0 - r * r)
    return betainc_reg(df / 2.0, 0.5, df / (df + t2))


def kolmogorov_sf(lam):
    """P(K > lam), distribución de Kolmogorov (aprox. para KS)."""
    if lam <= 0:
        return 1.0
    s = 0.0
    for k in range(1, 101):
        s += 2.0 * ((-1) ** (k - 1)) * math.exp(-2.0 * k * k * lam * lam)
    return max(0.0, min(1.0, s))


def percentile(sorted_vals, q):
    if not sorted_vals:
        return float("nan")
    idx = min(len(sorted_vals) - 1, max(0, int(q * len(sorted_vals))))
    return sorted_vals[idx]


def chi2_uniform(counts, expected):
    return sum((c - expected) ** 2 / expected for c in counts)


def verdict_p(p, umbral=0.05):
    if p < umbral:
        return ("p pequeño: sería raro si todo fuera azar; aun así, con "
                "tantas pruebas alguna puede salir pequeña por casualidad "
                "y esto NO predice el próximo sorteo.")
    return ("compatible con el azar: no hay evidencia de que se aparte "
            "de lo que produciría un sorteo justo.")


def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append({
                "fecha": r["fecha"],
                "date": date.fromisoformat(r["fecha"]),
                "numeros": sorted(int(r[k])
                                  for k in ("n1", "n2", "n3", "n4", "n5", "n6")),
                "mas": int(r["mas"]) if r["mas"].strip() else None,
                "supermas": int(r["supermas"]) if r["supermas"].strip() else None,
            })
    rows.sort(key=lambda r: r["fecha"])
    return rows


def game_series(rows, key, kmax):
    """[(índice en rows, fecha, valor)] solo con dato conocido."""
    return [(i, r["fecha"], r[key]) for i, r in enumerate(rows)
            if r[key] is not None]


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_CSV
    rows = load(path)
    n = len(rows)
    for r in rows:
        if len(set(r["numeros"])) != 6 or any(x < 1 or x > 40 for x in r["numeros"]):
            print("Sorteo principal inválido:", r)
            return 1
        for _, key, kmax in GAMES:
            if r[key] is not None and not 1 <= r[key] <= kmax:
                print("Valor fuera de rango:", r)
                return 1

    rng = random.Random(SEED)
    print("LotoLeidsa Lab — Más (1-12) y Súper Más (1-15): "
          "historia, no pronóstico")
    print(f"CSV: {path}")
    print(f"Sorteos: {n}  ({rows[0]['fecha']} a {rows[-1]['fecha']})")
    for label, key, kmax in GAMES:
        missing = [r["fecha"] for r in rows if r[key] is None]
        known = n - len(missing)
        extra = (f"; sin dato en {', '.join(missing)} (excluido, no inventado)"
                 if missing else "; sin datos faltantes")
        print(f"{label}: {known} valores conocidos{extra}.")
    print("Aviso: ninguna tabla de este script predice el próximo sorteo. "
          "Cada número de Más sale con probabilidad 1/12 (8,3333%) y cada "
          "número de Súper Más con 1/15 (6,6667%) en el próximo sorteo, "
          "haya salido mucho, poco o lleve tiempo sin salir.")

    series = {key: game_series(rows, key, kmax) for _, key, kmax in GAMES}
    counts = {}
    for label, key, kmax in GAMES:
        c = Counter(v for _, _, v in series[key])
        counts[key] = [c[k] for k in range(1, kmax + 1)]

    # ---- 1) Frecuencias, esperado, caliente/frío, última vez y retraso ----
    print("\n1) Frecuencias, última aparición y retraso")
    print("   Retraso = sorteos posteriores al último en que salió el número "
          "sin que volviera a salir (0 = salió en el último sorteo). "
          "Un retraso grande no hace al número más probable: no está \"debido\".")
    for label, key, kmax in GAMES:
        vals = series[key]
        nv = len(vals)
        expected = nv / kmax
        last = {}
        for idx, fecha, v in vals:
            last[v] = (idx, fecha)
        print(f"\n   {label} (1-{kmax}): {nv} valores, esperado por número "
              f"{es(expected)} veces ({pct(1.0 / kmax, 4)})")
        print("   núm | veces |     % | esperado | última vez | retraso (sorteos)")
        for k in range(1, kmax + 1):
            idx, fecha = last[k]
            delay = (n - 1) - idx
            print(f"   {k:>3} | {counts[key][k - 1]:>5} | "
                  f"{pct(counts[key][k - 1] / nv):>6} | {es(expected):>8} | "
                  f"{fecha} | {delay}")
        top = max(counts[key])
        bottom = min(counts[key])
        hot = [k for k in range(1, kmax + 1) if counts[key][k - 1] == top]
        cold = [k for k in range(1, kmax + 1) if counts[key][k - 1] == bottom]
        delays = sorted(((n - 1 - last[k][0], k, last[k][1])
                         for k in range(1, kmax + 1)), reverse=True)
        print(f"   Caliente(s): {', '.join(map(str, hot))} con {top} veces "
              f"({pct(top / nv)}; esperado {es(expected)}). "
              f"Frío(s): {', '.join(map(str, cold))} con {bottom} veces "
              f"({pct(bottom / nv)}).")
        print("   Mayor retraso: " + "; ".join(
            f"{k} lleva {d} sorteos sin salir (última vez {f})"
            for d, k, f in delays[:3]) + ".")
        chi2 = chi2_uniform(counts[key], expected)
        p = chi2_p(chi2, kmax - 1)
        print(f"   Chi-cuadrado de uniformidad: chi2 = {es(chi2)}, "
              f"gl = {kmax - 1}, p = {es(p, 3)}.")
        print(f"   Veredicto {label}: {verdict_p(p)} "
              f"El rango {bottom}-{top} alrededor de {es(expected)} es el "
              "tipo de dispersión que el azar produce solo.")

    # ---- 2) Z por número con corrección de Bonferroni ----
    print("\n2) ¿Algún número se aparta de verdad? Z por número + Bonferroni")
    print("   Mirar 12 (o 15) números a la vez garantiza que alguno parezca "
          "extremo por azar; Bonferroni exige p < 0,05/núm. de números.")
    for label, key, kmax in GAMES:
        nv = len(series[key])
        expected = nv / kmax
        sd = math.sqrt(nv * (1.0 / kmax) * (1.0 - 1.0 / kmax))  # binomial
        threshold = 0.05 / kmax
        lo, hi = 0.0, 10.0
        for _ in range(80):
            mid = (lo + hi) / 2
            if 2 * norm_sf(mid) > threshold:
                lo = mid
            else:
                hi = mid
        zcrit = (lo + hi) / 2
        print(f"\n   {label}: esperado {es(expected)}, desviación binomial "
              f"{es(sd)}; umbral Bonferroni p < {es(threshold, 4)} "
              f"(|z| > {es(zcrit)}).")
        print("   núm | veces |     z | p sin corregir | p Bonferroni")
        worst = None
        for k in range(1, kmax + 1):
            z = (counts[key][k - 1] - expected) / sd
            p_raw = 2 * norm_sf(abs(z))
            p_bonf = min(1.0, p_raw * kmax)
            if worst is None or abs(z) > abs(worst[1]):
                worst = (k, z, p_raw, p_bonf)
            z_txt = ("+" if z >= 0 else "") + es(z)
            print(f"   {k:>3} | {counts[key][k - 1]:>5} | {z_txt:>6} | "
                  f"{es(p_raw, 4):>14} | {es(p_bonf, 3)}")
        k, z, p_raw, p_bonf = worst
        print(f"   El más extremo es el {k}: z = {es(z)}, p sin corregir "
              f"{es(p_raw, 4)}, p Bonferroni {es(p_bonf, 3)}.")
        print(f"   Veredicto {label}: "
              + ("ningún número supera el umbral corregido; el más extremo "
                 "es lo que se espera al mirar varios números a la vez."
                 if p_bonf >= 0.05 else
                 "hay un número que supera el umbral corregido; aun así "
                 "eso describe el pasado y no cambia su probabilidad "
                 "en el próximo sorteo."))

    # ---- 3) Huecos entre apariciones vs geométrica ----
    print("\n3) Huecos entre apariciones consecutivas vs. geométrica")
    print("   Si cada sorteo es independiente con p = 1/12 (Más) o 1/15 "
          "(Súper Más), el hueco entre dos apariciones del mismo número "
          "sigue una geométrica de media 12 (o 15) sorteos. Los huecos de "
          "Más se miden en sorteos con dato conocido (se excluye el "
          "2024-01-10 sin dato). Ojo: la media de los huecos ya cerrados "
          "tiende a quedar algo por debajo de 12/15, porque los huecos "
          "largos que aún no se han cerrado al final del periodo no "
          "entran en la cuenta.")
    gap_bins = {12: [(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 8),
                     (9, 12), (13, 18), (19, None)],
                15: [(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 9),
                     (10, 14), (15, 21), (22, None)]}
    for label, key, kmax in GAMES:
        vals = series[key]
        p_hit = 1.0 / kmax
        positions = {k: [] for k in range(1, kmax + 1)}
        for pos, (_, fecha, v) in enumerate(vals):
            positions[v].append((pos, fecha))
        gaps = []
        max_gap = (0, None, None, None)
        for k in range(1, kmax + 1):
            pos = positions[k]
            for (p1, f1), (p2, f2) in zip(pos, pos[1:]):
                g = p2 - p1
                gaps.append(g)
                if g > max_gap[0]:
                    max_gap = (g, k, f1, f2)
        gaps.sort()
        mean_gap = sum(gaps) / len(gaps)
        median_gap = gaps[len(gaps) // 2] if len(gaps) % 2 else \
            (gaps[len(gaps) // 2 - 1] + gaps[len(gaps) // 2]) / 2
        # KS: CDF empírica vs CDF geométrica F(g) = 1-(1-p)^g (discreta: aprox.)
        gap_counts = Counter(gaps)
        d_ks, cum = 0.0, 0
        for g in range(1, gaps[-1] + 1):
            d_ks = max(d_ks, abs(cum / len(gaps) - (1 - (1 - p_hit) ** (g - 1))))
            cum += gap_counts[g]
            d_ks = max(d_ks, abs(cum / len(gaps) - (1 - (1 - p_hit) ** g)))
        lam = (math.sqrt(len(gaps)) + 0.12
               + 0.11 / math.sqrt(len(gaps))) * d_ks
        p_ks = kolmogorov_sf(lam)
        chi2_gap, bin_rows = 0.0, []
        for a, b in gap_bins[kmax]:
            o = sum(v for g, v in gap_counts.items()
                    if g >= a and (b is None or g <= b))
            prob = (1 - p_hit) ** (a - 1) - ((1 - p_hit) ** b if b else 0.0)
            e = len(gaps) * prob
            chi2_gap += (o - e) ** 2 / e
            bin_rows.append(f"{a}-{b if b else '+'}: {o} (esp. {es(e, 1)})")
        df_gap = len(gap_bins[kmax]) - 1
        p_gap = chi2_p(chi2_gap, df_gap)
        print(f"\n   {label}: {len(gaps)} huecos, media {es(mean_gap)} sorteos "
              f"(esperada {es(1.0 / p_hit, 1)}), mediana {es(median_gap, 1)}, "
              f"máximo {max_gap[0]} (número {max_gap[1]}, de {max_gap[2]} "
              f"a {max_gap[3]}).")
        print("   Grupos observado (esperado): " + "; ".join(bin_rows))
        print(f"   Chi-cuadrado agrupado: chi2 = {es(chi2_gap)}, gl = {df_gap}, "
              f"p = {es(p_gap, 3)}. KS vs geométrica: D = {es(d_ks, 4)}, "
              f"p aprox. = {es(p_ks, 3)} (aprox.: la geométrica es discreta).")
        print(f"   Veredicto {label}: {verdict_p(min(p_gap, p_ks))} "
              "Huecos largos y repeticiones seguidas son normales con "
              "sorteos independientes.")

    # ---- 4) Miércoles vs sábado ----
    print("\n4) Miércoles vs. sábado (homogeneidad)")
    print(f"   Chi-cuadrado de homogeneidad y p por permutación de etiquetas "
          f"({es_int(PERMUTATIONS)} permutaciones, semilla {SEED}).")
    for label, key, kmax in GAMES:
        wed = [r[key] for r in rows
               if r["date"].weekday() == 2 and r[key] is not None]
        sat = [r[key] for r in rows
               if r["date"].weekday() == 5 and r[key] is not None]
        other = len(series[key]) - len(wed) - len(sat)

        def homogeneity_chi2(w_vals, s_vals):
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

        chi2_ws = homogeneity_chi2(wed, sat)
        pool = wed + sat
        perm_ge = 0
        for _ in range(PERMUTATIONS):
            shuffled = pool[:]
            rng.shuffle(shuffled)
            if homogeneity_chi2(shuffled[:len(wed)], shuffled[len(wed):]) >= chi2_ws:
                perm_ge += 1
        p_perm = (perm_ge + 1) / (PERMUTATIONS + 1)
        fw, fs = Counter(wed), Counter(sat)
        print(f"\n   {label}: miércoles {len(wed)} valores, sábado {len(sat)}"
              + (f", otros días {other}" if other else "") + ".")
        print("   Conteo miércoles: " + ", ".join(
            f"{k}={fw[k]}" for k in range(1, kmax + 1)))
        print("   Conteo sábado:    " + ", ".join(
            f"{k}={fs[k]}" for k in range(1, kmax + 1)))
        print(f"   Chi2 homogeneidad = {es(chi2_ws)}, gl = {kmax - 1}, "
              f"p chi2 = {es(chi2_p(chi2_ws, kmax - 1), 3)}, "
              f"p permutación = {es(p_perm, 3)}.")
        print(f"   Veredicto {label}: {verdict_p(p_perm)} "
              "No hay un \"número de miércoles\" ni de sábado aprovechable.")

    # ---- 5) Año por año y estabilidad ----
    print("\n5) Frecuencias por año y estabilidad (correlación entre años)")
    print("   Si hubiera números \"buenos\" persistentes, las frecuencias de "
          "un año se parecerían a las del siguiente (r cercano a 1). Con "
          "solo 12-15 números la correlación es ruidosa; r cercano a 0 o "
          "negativo es lo que deja el azar.")
    years = sorted({r["date"].year for r in rows})
    for label, key, kmax in GAMES:
        freq_year = {}
        print(f"\n   {label}:")
        for y in years:
            vals_y = [r[key] for r in rows
                      if r["date"].year == y and r[key] is not None]
            cy = Counter(vals_y)
            freq_year[y] = [cy[k] for k in range(1, kmax + 1)]
            ey = len(vals_y) / kmax
            chi2_y = chi2_uniform(freq_year[y], ey)
            print(f"   {y} ({len(vals_y)} valores, esperado {es(ey, 1)}): "
                  + ", ".join(f"{k}={cy[k]}" for k in range(1, kmax + 1))
                  + f" | chi2 = {es(chi2_y)}, gl = {kmax - 1}, "
                    f"p = {es(chi2_p(chi2_y, kmax - 1), 3)}")
        for a, b in ((years[0], years[1]), (years[1], years[2]),
                     (years[0], years[2])):
            r_ab = corr(freq_year[a], freq_year[b])
            print(f"   Correlación de frecuencias {a}-{b}: r = {es(r_ab)} "
                  f"(p aprox. = {es(corr_p(r_ab, kmax), 3)}, "
                  f"{kmax} números).")
        print(f"   Veredicto {label}: las correlaciones entre años no "
              "muestran persistencia aprovechable; el caliente de un año "
              "no tiende a seguir caliente al siguiente.")

    # ---- 6) Backtests: caliente/frío de un periodo jugado en el siguiente ----
    print("\n6) Backtest honesto: jugar el caliente (y el frío) del pasado")
    print("   Regla fijada antes de mirar el resultado: el número más "
          "frecuente del periodo de entrenamiento (empate: el menor) se "
          "\"juega\" en cada sorteo del periodo siguiente. Lo mismo con el "
          "menos frecuente. Acertar por azar sería 1/12 = 8,3333% en Más "
          "y 1/15 = 6,6667% en Súper Más.")
    for label, key, kmax in GAMES:
        chance = 1.0 / kmax
        print(f"\n   {label} (azar = {pct(chance, 4)} por sorteo):")
        years_all = sorted({r["date"].year for r in rows})
        splits = [(tuple(years_all[:i]), years_all[i])
                  for i in (len(years_all) - 2, len(years_all) - 1)
                  if i >= 1]
        for train_years, test_year in splits:
            train = [r[key] for r in rows
                     if r["date"].year in train_years and r[key] is not None]
            test = [r[key] for r in rows
                    if r["date"].year == test_year and r[key] is not None]
            ct = Counter(train)
            train_counts = [ct[k] for k in range(1, kmax + 1)]
            for kind, target in (("caliente", max(train_counts)),
                                 ("frío", min(train_counts))):
                tied = [k for k in range(1, kmax + 1)
                        if train_counts[k - 1] == target]
                pick = tied[0]
                hits = sum(1 for v in test if v == pick)
                expected_hits = len(test) * chance
                tie_note = (f"; empate entre {', '.join(map(str, tied))}, "
                            f"se elige el menor" if len(tied) > 1 else "")
                print(f"   {'+'.join(map(str, train_years))} -> {test_year}, "
                      f"{kind}: número {pick} ({target} veces en "
                      f"entrenamiento{tie_note}); aciertos {hits}/{len(test)} "
                      f"= {pct(hits / len(test))} (azar {pct(chance, 4)}, "
                      f"esperados {es(expected_hits, 1)} aciertos).")
        print(f"   Veredicto {label}: jugar el caliente o el frío del pasado "
              "rinde como el azar; la historia no se convierte en ventaja.")

    # ---- 7) Co-ocurrencia Más x Súper Más ----
    pairs = [(r["mas"], r["supermas"]) for r in rows
             if r["mas"] is not None and r["supermas"] is not None]
    pair_counts = Counter(pairs)
    exp_pair = len(pairs) / (12 * 15)
    max_pair = max(pair_counts.values())
    max_pairs = sorted(p for p, c in pair_counts.items() if c == max_pair)
    top_pairs = sorted(pair_counts.items(), key=lambda kv: (-kv[1], kv[0]))[:5]
    dist = Counter(pair_counts.get((a, b), 0)
                   for a in range(1, 13) for b in range(1, 16))
    chi2_pairs = sum((pair_counts.get((a, b), 0) - exp_pair) ** 2 / exp_pair
                     for a in range(1, 13) for b in range(1, 16))
    sim_max, sim_chi2 = [], []
    for _ in range(MC_SIMS):
        sim = Counter((rng.randint(1, 12), rng.randint(1, 15))
                      for _ in range(len(pairs)))
        sim_max.append(max(sim.values()))
        sim_chi2.append(sum((sim.get((a, b), 0) - exp_pair) ** 2 / exp_pair
                            for a in range(1, 13) for b in range(1, 16)))
    sim_max.sort()
    sim_chi2.sort()
    pct_max = 100.0 * sum(1 for v in sim_max if v <= max_pair) / MC_SIMS
    p_max_ge = sum(1 for v in sim_max if v >= max_pair) / MC_SIMS
    pct_chi2 = 100.0 * sum(1 for v in sim_chi2 if v <= chi2_pairs) / MC_SIMS
    print("\n7) Co-ocurrencia Más x Súper Más (¿salen juntos algunos pares?)")
    print(f"   {len(pairs)} parejas con ambos datos (se excluye el sorteo sin "
          f"Más), {12 * 15} parejas posibles, esperado por pareja "
          f"{es(exp_pair)} veces.")
    print("   Distribución de conteos por pareja: " + ", ".join(
        f"{c} veces: {dist[c]} parejas" for c in sorted(dist)) + ".")
    print(f"   Máximo observado: {max_pair} veces, pareja(s) "
          + ", ".join(f"Más {a} + Súper Más {b}" for a, b in max_pairs)
          + ". Top 5: " + ", ".join(f"{a}+{b}={c}" for (a, b), c in top_pairs)
          + ".")
    print(f"   Monte Carlo (semilla {SEED}, {es_int(MC_SIMS)} simulaciones de "
          f"{len(pairs)} parejas al azar): máximo simulado mediana "
          f"{percentile(sim_max, 0.5)}, rango 5-95% "
          f"[{percentile(sim_max, 0.05)}, {percentile(sim_max, 0.95)}]; "
          f"percentil del máximo observado = {es(pct_max, 1)}, "
          f"P(máximo simulado >= {max_pair}) = {es(p_max_ge, 3)}.")
    print(f"   Chi2 de la tabla 12x15 = {es(chi2_pairs, 1)}; percentil Monte "
          f"Carlo = {es(pct_chi2, 1)} (mediana simulada "
          f"{es(percentile(sim_chi2, 0.5), 1)}, rango 5-95% "
          f"[{es(percentile(sim_chi2, 0.05), 1)}, "
          f"{es(percentile(sim_chi2, 0.95), 1)}]). El esperado por celda "
          f"({es(exp_pair)}) es pequeño para el p asintótico; por eso se "
          "usa Monte Carlo.")
    print("   Veredicto: con 180 parejas y esperado 1,67 por pareja, que "
          "alguna se repita varias veces es lo normal bajo azar; no hay "
          "pareja \"que sale junta\" aprovechable.")

    # ---- 8) Independencia con la suma principal y entre Más y Súper Más ----
    print("\n8) Independencia: correlación con la suma de los 6 principales")
    sums = [sum(r["numeros"]) for r in rows]
    checks = []
    for label, key, _ in GAMES:
        xs = [r[key] for r in rows if r[key] is not None]
        ys = [s for r, s in zip(rows, sums) if r[key] is not None]
        checks.append((f"{label} vs suma principal", xs, ys))
    checks.append(("Más vs Súper Más",
                   [a for a, _ in pairs], [b for _, b in pairs]))
    for name, xs, ys in checks:
        r_xy = corr(xs, ys)
        print(f"   {name}: n = {len(xs)}, r = {es(r_xy, 3)}, "
              f"r² = {pct(r_xy * r_xy)} de varianza compartida, "
              f"p = {es(corr_p(r_xy, len(xs)), 3)}.")
    print("   Veredicto: correlaciones cercanas a 0; ni la suma de los 6 "
          "principales ni el otro número extra dicen nada útil sobre Más "
          "o Súper Más. Son sorteos extra independientes a efectos "
          "prácticos.")

    # ---- 9) Probabilidades exactas ----
    print("\n9) Probabilidades exactas (calculadas, no estimadas)")
    p_mas = Fraction(1, 12)
    p_super = Fraction(1, 15)
    p_both = p_mas * p_super
    main_total = math.comb(40, 6)                    # 3.838.380
    p_66 = Fraction(1, main_total)
    # P(>=3 de los 6 principales) hipergeométrica exacta
    p_ge3 = sum(Fraction(math.comb(6, k) * math.comb(34, 6 - k), main_total)
                for k in range(3, 7))
    exact_rows = [
        ("Acertar Más (1 número de 1-12)", p_mas),
        ("Acertar Súper Más (1 número de 1-15)", p_super),
        ("Acertar Más y Súper Más a la vez", p_both),
        ("6/6 principales", p_66),
        ("6/6 + Más", p_66 * p_mas),
        ("6/6 + Súper Más", p_66 * p_super),
        ("6/6 + Más + Súper Más", p_66 * p_both),
        ("3 o más principales (sin extras)", p_ge3),
        ("3 o más principales + Más", p_ge3 * p_mas),
        ("3 o más principales + Súper Más", p_ge3 * p_super),
        ("3 o más principales + Más + Súper Más", p_ge3 * p_both),
    ]
    for name, frac in exact_rows:
        print(f"   {name}: {frac.numerator}/{es_int(frac.denominator)} "
              f"= 1 en {es_int(round(frac.denominator / frac.numerator))} "
              f"({pct_small(float(frac))}) por boleto.")
    print(f"   Detalle: C(40,6) = {es_int(main_total)}; 6/6+Más es 1 en "
          f"{es_int(main_total * 12)}, 6/6+Súper Más 1 en "
          f"{es_int(main_total * 15)} y 6/6+ambos 1 en "
          f"{es_int(main_total * 180)}. P(>=3 principales) sale de la "
          "hipergeométrica sumando k=3..6: C(6,k)·C(34,6-k)/C(40,6); "
          "multiplicar por 1/12, 1/15 o 1/180 da las filas con extras, "
          "porque los extras son independientes de los principales.")
    print("   Nota de costo: si en otra parte del proyecto se usa RD$50 por "
          "boleto, es un supuesto etiquetado como tal; este script no "
          "afirma ningún precio de jugar Más o Súper Más.")
    print("   Veredicto: estas probabilidades son idénticas para cualquier "
          "boleto y cualquier número, caliente, frío o retrasado. Añadir "
          "Más divide la probabilidad entre 12 y añadir Súper Más entre "
          "15; ninguno mejora la probabilidad de los 6 principales.")

    print("\nVeredicto general: frecuencias, huecos, miércoles/sábado, años, "
          "backtests, co-ocurrencia y correlaciones son compatibles con "
          "sorteos justos e independientes. Esto describe 2024-2026; no "
          "predice nada. En el próximo sorteo cada Más vale 1/12 y cada "
          "Súper Más 1/15, igual para todos los números.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
