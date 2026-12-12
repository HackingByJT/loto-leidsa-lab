# Herramientas (tools/)

CLI reproducibles, solo biblioteca estándar de Python 3. Sin dependencias
externas. Licencia Apache 2.0 (ver `../LICENSE`).

```bash
python3 tools/analyze.py
python3 tools/analyze.py data/loto_leidsa_2024-01-01_a_2026-12-09.csv
python3 tools/advanced.py            # 10 pruebas avanzadas, ~25 s
python3 tools/fetch_latest.py --dry-run
python3 tools/build_data.py
```

> Estadística histórica descriptiva, no predicción. 6/6 = 1 en 3.838.380
> (0,000026%) por boleto, igual para cualquier boleto.

## analyze.py — análisis histórico

1. Lee el CSV y valida cada sorteo: 6 números distintos del 1 al 40.
2. Frecuencia 1–40, % de sorteos, desviación vs esperado (n × 6 / 40),
   última aparición y atraso.
3. Chi-cuadrado de uniformidad (39 gl) y p aproximado sin SciPy.
4. Backtests: entrenar 2024 → probar 2025, y entrenar 2024–2025 → probar
   2026. Calientes/fríos elegidos solo con el entrenamiento, dos controles
   fijos, azar esperado 0,90 aciertos/sorteo.
5. Suma media por sorteo y distribución par/impar.

Salida de ejemplo en `ejemplo-salida.txt` (301 sorteos). Debe coincidir
con el informe: 22 = 62 veces, 34 = 33 veces, χ² ≈ 37,06, p ≈ 0,559.

## advanced.py — análisis estadístico avanzado

Diez pruebas reproducibles (semilla fija) sobre los 301 sorteos:
solapamiento entre sorteos consecutivos, huecos entre apariciones vs.
geométrica, miércoles vs. sábado (permutación), estabilidad por año,
co-ocurrencia de pares, suma y pares/impares, Más y Súper Más,
z por número con corrección de Bonferroni, contracción bayesiana y
Monte Carlo (10.000 periodos de 301 sorteos). Tarda ~25 s.
Salida de ejemplo en `ejemplo-salida-avanzada.txt`. Veredicto: todo
compatible con el azar; ninguna prueba predice el próximo sorteo.

## mas_supermas.py — análisis completo de Más y Súper Más (v1.4.0)

```bash
python3 tools/mas_supermas.py
python3 tools/mas_supermas.py data/loto_leidsa_2024-01-01_a_2026-12-09.csv
```

Solo biblioteca estándar, semilla fija 20261211. Analiza Más (1–12, 300
valores; el de 2024-01-10 está en blanco y se excluye, nunca se inventa)
y Súper Más (1–15, 301 valores): frecuencias y atrasos, chi-cuadrado de
uniformidad (Más p = 0,713; Súper Más p = 0,110), Bonferroni, huecos vs.
geométrica, miércoles vs. sábado, estabilidad anual, backtests de
calientes/fríos, parejas Más×Súper Más con Monte Carlo, independencia
frente a la suma principal y probabilidades exactas combinadas
(6/6+Más = 1 en 46.060.560; 6/6+ambos = 1 en 690.908.400). Historia
descriptiva, no predicción: cada Más 1/12 y cada Súper Más 1/15.
Salida de ejemplo: `ejemplo-salida-mas-supermas.txt`.

## fetch_latest.py — buscar y validar el sorteo más reciente (v1.3.0)

```bash
python3 tools/fetch_latest.py              # busca, valida y prepara la actualización
python3 tools/fetch_latest.py --dry-run    # busca y valida, sin escribir archivos
python3 tools/fetch_latest.py --fixture <archivo.json>   # usa un JSON local (pruebas/CI)
python3 tools/fetch_latest.py --dry-run --fixture <archivo.json>
```

Qué hace:

1. Consulta el JSON público de La Banca
   (`labanca.do/api/draws/latest.json`, datos CC BY 4.0, con atribución
   en `data/README.md`). Con `--fixture <archivo.json>` lee ese archivo
   local en lugar de la red (para pruebas y CI, sin tocar la red).
   **Nunca hace scraping de leidsa.com.**
2. Lo cruza con una **segunda fuente** independiente: los 6 números, el
   Más y el Súper Más deben coincidir.
3. **Valida** el sorteo: fecha miércoles o sábado y no futura, 6 números
   distintos del 1 al 40, Más 1–12, Súper Más 1–15, y que la fecha no
   esté ya en el CSV.
4. Si hay un sorteo nuevo y válido (y no es `--dry-run`), lo añade al CSV
   con su fuente; el workflow `update-draws.yml` abre después una
   **pull request para revisión humana** antes de publicar nada. Ante
   cualquier discrepancia, el resultado que vale es el oficial de Leidsa.
5. Con `--dry-run` no escribe ningún archivo: solo informa de lo que
   haría.

Flags adicionales (uso avanzado/workflow): `--csv <ruta>` (CSV a
actualizar; por defecto el más reciente en `data/`), `--root <ruta>`
(raíz del proyecto), `--second-source-url <plantilla con {fecha}>`
(segunda fuente; por defecto elnumerodehoy.com, configurable también con
la variable `LOTO_SECOND_SOURCE_URL`), `--pr-body-file <ruta>` (escribe el
cuerpo de la PR), `--fixture-second <archivo.html>` (segunda fuente local
para pruebas). `--allow-single-source` y `--skip-second-source-for-test`
existen solo para uso manual con revisión humana y para pruebas con
`--fixture`, respectivamente; el workflow programado no los usa: la
segunda fuente es obligatoria en la vía automática.

Códigos de salida:

| Código | Significado |
|---:|---|
| `0` | Sin sorteo nuevo (ya está en el CSV) o actualización preparada correctamente |
| ≠ `0` | Error de validación, desacuerdo o fallo de la segunda fuente, o error de red/lectura: no se propone ningún cambio |

## build_data.py — regenerar los datos de la web y la API (v1.3.0)

```bash
python3 tools/build_data.py              # regenera todo desde el CSV más reciente
python3 tools/build_data.py --check      # solo valida el CSV, sin escribir
python3 tools/build_data.py data/loto_leidsa_2024-01-01_a_2026-12-09.csv
```

Lee el CSV de `data/` (la única fuente de verdad) y regenera, de forma
determinista:

- `web/data.js` — sorteos embebidos que usa la web.
- `web/api/draws.json` — API pública con todos los sorteos
  (https://hackingbyjt.github.io/loto-leidsa-lab/api/draws.json).
- `web/api/stats.json` — API pública con estadísticas descriptivas
  (https://hackingbyjt.github.io/loto-leidsa-lab/api/stats.json).
- `web/feed.xml` — feed Atom con los últimos resultados
  (https://hackingbyjt.github.io/loto-leidsa-lab/feed.xml).

Ejecútalo tras cualquier cambio en el CSV y commitea los archivos
generados junto con el CSV, para que web, API y feed nunca diverjan de
los datos. Las cifras narrativas (README, informe) no se regeneran solas:
hay que refrescarlas con `analyze.py`/`advanced.py` (ver
`../CONTRIBUTING.md`).

## Aviso

Estadística histórica descriptiva, no predicción. 6/6 = 1 en 3.838.380
(0,000026%) por boleto, igual para cualquier boleto. La calculadora de
probabilidad exacta de la web usa los precios oficiales por jugada
(Loto RD$50, Más RD$100, Súper Más RD$200; ficha de Leidsa, 2026-12-12).
Licencia Apache 2.0 (ver `../LICENSE`).
