# Herramienta: analyze.py

CLI reproducible, solo con la biblioteca estándar de Python (sin dependencias).

```bash
python3 tools/analyze.py
python3 tools/analyze.py data/loto_leidsa_2025-12-10_a_2026-12-09.csv
```

## Qué hace

1. Lee el CSV y valida cada sorteo: 6 números distintos del 1 al 40.
2. Calcula la frecuencia de cada número 1–40, el % de sorteos, la desviación
   respecto a lo esperado (n_sorteos × 6 / 40) y la última aparición / atraso.
3. Calcula el chi-cuadrado de uniformidad (39 gl) y su valor p aproximado
   con la función gamma incompleta regularizada implementada en el propio
   script (sin SciPy).
4. Ejecuta el backtest con corte el 10 de junio de 2026: elige los 6 números
   más calientes y los 6 más fríos usando solo los primeros 6 meses, y mide
   sus aciertos medios por sorteo en los 6 meses siguientes, junto a dos
   controles fijos (1-2-3-4-5-6 y 5, 10, 15, 20, 25, 30). Lo esperado por
   azar es 0,90 aciertos por sorteo.
5. Imprime también la suma media por sorteo y la distribución par/impar.

## Salida de ejemplo

Ver `ejemplo-salida.txt`, generada corriendo el script sobre el dataset de
103 sorteos. Los números deben coincidir con el informe
(`docs/INFORME_LOTO_12_MESES.md`): 10 = 29 veces, 16 = 7 veces,
χ² ≈ 46,98, backtest caliente ≈ 1,04 aciertos/sorteo.

## Aviso

Esto es estadística histórica descriptiva, no predicción. Cada sorteo es
independiente y la probabilidad de 6/6 con un boleto es 1 en 3.838.380.
