#!/usr/bin/env python3
"""LotoLeidsa Lab — CLI de análisis histórico (solo biblioteca estándar).

Lee el CSV de sorteos del Loto de Leidsa, valida cada sorteo, calcula
frecuencias, atraso, chi-cuadrado de uniformidad y un backtest
caliente vs. fría (entrenar 2024 -> probar 2025, y entrenar
2024-2025 -> probar 2026).

Uso:
    python3 tools/analyze.py [ruta/al/csv]

Aviso: esto es estadística histórica descriptiva, NO predicción.
Cada sorteo es independiente y acertar los 6 números con un boleto
es 1 en 3.838.380 (0,000026%), igual para cualquier boleto.
Licencia Apache 2.0 (ver LICENSE).
"""
import csv
import math
import sys
from collections import Counter
from datetime import date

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
# Backtests: (etiqueta, fin del entrenamiento exclusivo, fin de la prueba exclusivo)
def backtests(rows):
    """Últimas dos divisiones por año: entrenar pasado -> probar año."""
    years = sorted({int(r["fecha"][:4]) for r in rows})
    out = []
    for i in (len(years) - 2, len(years) - 1):
        if i < 1:
            continue
        train, test = years[:i], years[i]
        label = ("entrenar " + "-".join(map(str, train))
                 + f" -> probar {test}")
        out.append((label, f"{test}-01-01",
                    f"{test + 1}-01-01" if i < len(years) - 1
                    else "9999-12-31"))
    return out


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
    # fracción continua para Q(a, x); P = 1 - Q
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


def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            nums = [int(r[k]) for k in ("n1", "n2", "n3", "n4", "n5", "n6")]
            rows.append({"fecha": r["fecha"], "numeros": sorted(nums)})
    rows.sort(key=lambda r: r["fecha"])
    return rows


def validate(rows):
    bad = []
    for r in rows:
        nums = r["numeros"]
        if len(set(nums)) != 6 or any(n < 1 or n > 40 for n in nums):
            bad.append(r)
    return bad


def mean_hits(pick, period):
    if not period:
        return 0.0, 0
    s = set(pick)
    hits = [len(s & set(r["numeros"])) for r in period]
    return sum(hits) / len(hits), max(hits)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_CSV
    rows = load(path)
    bad = validate(rows)
    n = len(rows)
    print("LotoLeidsa Lab — análisis histórico (historia, no pronóstico)")
    print(f"CSV: {path}")
    print(f"Sorteos: {n}  ({rows[0]['fecha']} a {rows[-1]['fecha']})")
    print(f"Sorteos inválidos: {len(bad)}")
    print(f"Números totales: {n * 6} = 6 x {n}")
    if bad:
        for r in bad:
            print("  INVÁLIDO:", r)
        return 1

    freq = Counter()
    last = {}
    for i, r in enumerate(rows):
        for num in r["numeros"]:
            freq[num] += 1
            last[num] = i
    exp = n * 6 / 40
    print(f"\nFrecuencia esperada por número: {exp:.2f} veces ({100 * 6 / 40:.1f}% de los sorteos)")
    print("\nNº  Veces  %sort  Desv.  Última vez  Atraso")
    for num in range(1, 41):
        atraso = n - 1 - last[num]
        print(f"{num:2d}  {freq[num]:5d}  {freq[num] / n * 100:5.1f}%  {freq[num] - exp:+6.1f}  "
              f"{rows[last[num]]['fecha']}  {atraso:3d} sorteos")

    top = sorted(range(1, 41), key=lambda k: (-freq[k], k))
    print("\nTop 5 calientes:", [(k, freq[k]) for k in top[:5]])
    cold = sorted(range(1, 41), key=lambda k: (freq[k], k))
    print("Top 5 fríos:    ", [(k, freq[k]) for k in cold[:5]])

    chi2 = sum((freq[k] - exp) ** 2 / exp for k in range(1, 41))
    print(f"\nChi-cuadrado de uniformidad: chi2 = {chi2:.2f}, gl = 39, "
          f"p = {chi2_p_value(chi2, 39):.3f}")
    print("Interpretación: p > 0.05 -> la distribución es compatible con el azar.")

    # Atraso en días
    d0 = date.fromisoformat(rows[0]["fecha"])
    d1 = date.fromisoformat(rows[-1]["fecha"])
    print(f"\nMás atrasados al {rows[-1]['fecha']}:")
    for k in sorted(range(1, 41), key=lambda k: last[k])[:5]:
        dias = (d1 - date.fromisoformat(rows[last[k]]["fecha"])).days
        print(f"  {k}: última vez {rows[last[k]]['fecha']}, "
              f"{n - 1 - last[k]} sorteos, {dias} días")

    # Backtests: elegir solo con el entrenamiento, probar en el futuro
    for etiqueta, corte, fin in backtests(rows):
        first = [r for r in rows if r["fecha"] < corte]
        second = [r for r in rows if corte <= r["fecha"] < fin]
        if not first or not second:
            continue
        f1 = Counter()
        for r in first:
            f1.update(r["numeros"])
        caliente = sorted(range(1, 41), key=lambda k: (-f1[k], k))[:6]
        fria = sorted(range(1, 41), key=lambda k: (f1[k], k))[:6]
        print(f"\nBacktest — {etiqueta}: entrenar {len(first)} sorteos, probar {len(second)}")
        print(f"  Jugada caliente (solo entrenamiento): {sorted(caliente)}")
        print(f"  Jugada fría    (solo entrenamiento): {sorted(fria)}")
        for nombre, pick in [("Caliente", caliente), ("Fría", fria),
                             ("Control 1-2-3-4-5-6", [1, 2, 3, 4, 5, 6]),
                             ("Control 5,10,15,20,25,30", [5, 10, 15, 20, 25, 30])]:
            media, mx = mean_hits(pick, second)
            print(f"  {nombre:28s} media {media:.3f} aciertos/sorteo, máximo {mx}")
        print("  Azar esperado: 0.900 aciertos/sorteo (6 x 6/40).")

    sums = [sum(r["numeros"]) for r in rows]
    print(f"\nSuma por sorteo: media {sum(sums) / n:.1f} (esperada 123.0), "
          f"mín {min(sums)}, máx {max(sums)}")
    pares = Counter(sum(1 for x in r["numeros"] if x % 2 == 0) for r in rows)
    from math import comb
    esp_pares = {k: round(n * comb(20, k) * comb(20, 6 - k) / comb(40, 6), 1) for k in range(7)}
    print("Números pares por sorteo:", dict(sorted(pares.items())), "(esperado aprox:", esp_pares, ")")
    print("\nConclusión: historia, no pronóstico. Cada sorteo es independiente; "
          "6/6 = 1 en 3.838.380 por boleto.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
