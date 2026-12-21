# Herramientas (tools/)

CLI reproducibles, solo biblioteca estándar de Python 3. Sin dependencias
externas. Licencia Apache 2.0 (ver `../LICENSE`).

```bash
python3 tools/analyze.py
python3 tools/analyze.py data/loto_leidsa_2024-01-01_a_2026-12-09.csv
python3 tools/advanced.py            # 10 pruebas avanzadas, ~25 s
python3 tools/fetch_latest.py --dry-run
python3 tools/build_data.py
python3 tools/sync_texts.py --check   # verifica textos sync (v1.9.0)
```

> Estadística histórica descriptiva, no predicción. 6/6 = 1 en 3.838.380
> (0,000026%) por boleto, igual para cualquier boleto.

## analyze.py — análisis histórico

1. Lee el CSV y valida cada sorteo: 6 números distintos del 1 al 40.
2. Frecuencia 1–40, % de sorteos, desviación vs esperado (n × 6 / 40),
   última aparición y atraso.
3. Chi-cuadrado de uniformidad (39 gl) y p aproximado sin SciPy.
4. Backtests por año (últimas dos divisiones: entrenar con los años
   anteriores, probar en el año siguiente). Calientes/fríos elegidos
   solo con el entrenamiento, dos controles fijos, azar esperado 0,90
   aciertos/sorteo.
5. Suma media por sorteo y distribución par/impar.

<!-- sync:tools-analyze -->
Salida de ejemplo en `ejemplo-salida.txt` (303 sorteos). Debe coincidir con el informe: 22 = 62 veces, 34 = 33 veces, χ² ≈ 36,30, p ≈ 0,594.
<!-- /sync:tools-analyze -->

## advanced.py — análisis estadístico avanzado

<!-- sync:tools-advanced -->
Diez pruebas reproducibles (semilla fija) sobre los 303 sorteos: solapamiento entre sorteos consecutivos, huecos entre apariciones vs. geométrica, miércoles vs. sábado (permutación), estabilidad por año, co-ocurrencia de pares, suma y pares/impares, Más y Súper Más, z por número con corrección de Bonferroni, contracción bayesiana y Monte Carlo (10.000 periodos de 303 sorteos). Tarda ~25 s.
<!-- /sync:tools-advanced -->
Salida de ejemplo en `ejemplo-salida-avanzada.txt`. Veredicto: todo
compatible con el azar; ninguna prueba predice el próximo sorteo.

## mas_supermas.py — análisis completo de Más y Súper Más (v1.4.0)

```bash
python3 tools/mas_supermas.py
python3 tools/mas_supermas.py data/loto_leidsa_2024-01-01_a_2026-12-09.csv
```

<!-- sync:tools-mas -->
Solo biblioteca estándar, semilla fija 20261211. Analiza Más (1–12, 302 valores; el de 2024-01-10 está en blanco y se excluye, nunca se inventa) y Súper Más (1–15, 303 valores): frecuencias y atrasos, chi-cuadrado de uniformidad (Más p = 0,683; Súper Más p = 0,115), Bonferroni, huecos vs. geométrica, miércoles vs. sábado, estabilidad anual, backtests de calientes/fríos, parejas Más×Súper Más con Monte Carlo, independencia frente a la suma principal y probabilidades exactas combinadas (6/6+Más = 1 en 46.060.560; 6/6+ambos = 1 en 690.908.400). Historia descriptiva, no predicción: cada Más 1/12 y cada Súper Más 1/15.
<!-- /sync:tools-mas -->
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
python3 tools/build_data.py --check      # valida CSV, sitemap y textos sync, sin escribir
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
- `web/sitemap.xml` — sitemap SEO (`lastmod` = fecha del último sorteo).
- Los bloques `sync` de textos narrativos (ver `sync_texts.py`, abajo)
  y, dentro de `stats.json`, la sección `historial_sugerido`.

Ejecútalo tras cualquier cambio en el CSV y commitea los archivos
generados junto con el CSV, para que web, API, feed y textos nunca
diverjan de los datos. `--check` falla si el CSV es inválido, si
`web/sitemap.xml` no coincide con el generado o si algún bloque `sync`
está desincronizado (lo usa CI).

## sync_texts.py — textos narrativos sincronizados (v1.9.0)

```bash
python3 tools/sync_texts.py           # regenera los bloques sync
python3 tools/sync_texts.py --check   # verifica sin escribir
```

Al añadir un sorteo, las cifras de los textos se regeneran solas.
`build_data.py` lo invoca automáticamente (y `fetch_latest.py` a través
de `build_data.py`), así que el PR de actualización ya trae README,
skill, informe y web con las cifras nuevas. Solo se reescribe el
interior de bloques marcados, de forma idempotente:

```markdown
<!-- sync:nombre -->
…contenido generado, no editar a mano…
<!-- /sync:nombre -->
```

(en `web/app.js`: `// sync:i18n-generado` … `// /sync:i18n-generado`,
con las traducciones EN de los textos generados de `web/index.html`).

Archivos con bloques `sync`: `README.md` (badge, periodo, hallazgos,
resúmenes avanzado y Más/Súper Más, boleto sugerido, historial),
`data/README.md`, `tools/README.md` (este archivo),
`skills/loto-leidsa/SKILL.md` y `.claude/skills/loto-leidsa/SKILL.md`
(idénticas), `docs/INFORME_LOTO_2024_2026.md` (cabecera, conclusión,
frecuencias/atrasos, tabla avanzada, tabla Más/Súper Más, apéndice con
todos los sorteos), `web/index.html` (nota Más, backtests, tabla
avanzada, fórmulas observadas) y `web/app.js` (diccionario i18n
generado). Donde no caben marcadores (frontmatter de la skill,
`plugin.json`/`marketplace.json`) se sustituye el conteo/periodo con
regex. `build_data.py --check` y `sync_texts.py --check` fallan si
algún bloque no coincide con lo generado desde el CSV.

El mismo módulo calcula el **historial walk-forward del boleto
sugerido** (`historial_sugerido` en `stats.json`): para cada sorteo
evaluado, el sugerido son los 6 números más frecuentes de los sorteos
*anteriores* (desempate: el número menor), con el Más/Súper Más más
frecuentes previos, empezando tras 52 sorteos previos. Es
transparencia/backtest, no predicción: 6/6 = 1 en 3.838.380 para
cualquier boleto.

Coste: regenerar los bloques ejecuta el análisis avanzado completo
(Monte Carlo), así que `build_data.py`/`--check` tardan ~25 s.

## Aviso

Estadística histórica descriptiva, no predicción. 6/6 = 1 en 3.838.380
(0,000026%) por boleto, igual para cualquier boleto. La calculadora de
probabilidad exacta de la web usa los precios oficiales por jugada
(Loto RD$50, Más RD$100, Súper Más RD$200; ficha de Leidsa, 2026-12-12).
Licencia Apache 2.0 (ver `../LICENSE`).
