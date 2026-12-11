# Herramienta: analyze.py

CLI reproducible, solo biblioteca estándar de Python.

```bash
python3 tools/analyze.py
python3 tools/analyze.py data/loto_leidsa_2024-01-01_a_2026-12-09.csv
python3 tools/advanced.py
```

## Qué hace

1. Lee el CSV y valida cada sorteo: 6 números distintos del 1 al 40.
2. Frecuencia 1–40, % de sorteos, desviación vs esperado (n × 6 / 40),
   última aparición y atraso.
3. Chi-cuadrado de uniformidad (39 gl) y p aproximado sin SciPy.
4. Backtests: entrenar 2024 → probar 2025, y entrenar 2024–2025 → probar
   2026. Calientes/fríos elegidos solo con el entrenamiento, dos controles
   fijos, azar esperado 0,90 aciertos/sorteo.
5. Suma media por sorteo y distribución par/impar.

## advanced.py — análisis estadístico avanzado

Diez pruebas reproducibles (semilla fija) sobre los 301 sorteos:
solapamiento entre sorteos consecutivos, huecos entre apariciones vs.
geométrica, miércoles vs. sábado (permutación), estabilidad por año,
co-ocurrencia de pares, suma y pares/impares, Más y Súper Más,
z por número con corrección de Bonferroni, contracción bayesiana y
Monte Carlo (10.000 periodos de 301 sorteos). Tarda ~25 s.
Salida de ejemplo en `ejemplo-salida-avanzada.txt`. Veredicto: todo
compatible con el azar; ninguna prueba predice el próximo sorteo.

## Salida de ejemplo

Ver `ejemplo-salida.txt` (301 sorteos). Debe coincidir con el informe:
22 = 62 veces, 34 = 33 veces, χ² ≈ 37,06, p ≈ 0,559.

## Aviso

Estadística histórica descriptiva, no predicción. 6/6 = 1 en 3.838.380
(0,000026%) por boleto, igual para cualquier boleto.
Licencia Apache 2.0 (ver `../LICENSE`).
