# Datos

## Archivo

`loto_leidsa_2024-01-01_a_2026-12-09.csv` — dataset histórico ampliado.

<!-- sync:datos-resumen -->
- **Periodo:** 3 de enero de 2024 a 30 de diciembre de 2026.
- **Sorteos:** 304 de 313 fechas miércoles/sábado esperadas (97,1%).
  Por año: 2024 = 103/104, 2025 = 100/105, 2026 = 101/104.
  Sin sorteo: 25 dic 2024, 1 ene 2025, 22 oct 2025, 25 oct 2025, 24 dic 2025, 31 dic 2025, 19 dic 2026, 23 dic 2026, 26 dic 2026. No se inventó ningún sorteo.
- **Columnas:** `fecha,n1,n2,n3,n4,n5,n6,mas,supermas,fuente`
  - `n1`–`n6`: 6 números principales 1–40, distintos por sorteo.
  - `mas` 1–12 (en blanco el 2024-01-10, no verificado), `supermas` 1–15.
  - `fuente`: agregador(es) consultado(s) para ese sorteo.
- **Validación:** 1.824 números = 6 × 304, 0 sorteos inválidos, sin fechas duplicadas.
<!-- /sync:datos-resumen -->

## Fuentes

elnumerodehoy.com, deultimominuto.com, elboletoganador.com,
loterianacional.com.do, lotodatard.com, labanca.do, revistamercado.do,
loteriashoy.net, turifamax.com, premios.do, fvdigital.do, enloteria.com,
loterias.com.do, entre otros. Cruce con al menos 2 fuentes cuando fue
posible; excepciones y discrepancias resueltas en
`docs/INFORME_LOTO_2024_2026.md`. Agregadores, no la web oficial de Leidsa;
el resultado que vale es siempre el oficial.

## Actualización semiautomática (v1.3.0) y atribución

Desde v1.3.0, los sorteos nuevos se proponen con un pipeline
semiautomático; **ningún sorteo entra en el CSV sin revisión humana**:

1. Un workflow programado (`update-draws.yml`, mañanas posteriores a cada
   sorteo) ejecuta `tools/fetch_latest.py`.
2. La fuente primaria es el JSON público de **La Banca**
   (`labanca.do/api/draws/latest.json`), cuyos datos se publican bajo
   licencia **Creative Commons Atribución 4.0 Internacional (CC BY 4.0)**.
   **Atribución:** datos de sorteos incorporados por esta vía procedentes
   de La Banca (labanca.do), CC BY 4.0
   (https://creativecommons.org/licenses/by/4.0/). La columna `fuente`
   del CSV identifica el origen de cada sorteo.
3. El resultado se **cruza con una segunda fuente** independiente y se
   **valida** (fecha miércoles/sábado no futura, 6 números distintos del
   1 al 40, Más 1–12, Súper Más 1–15, sin fechas duplicadas). Si la
   validación o la segunda fuente fallan, el proceso termina con código
   distinto de cero y no se propone ningún cambio.
4. `tools/build_data.py` regenera `web/data.js`,
   `web/api/draws.json`, `web/api/stats.json` (desde v1.4.0 incluye
   secciones `mas`, `supermas` y `probabilidades_combinadas`; desde
   v1.9.0 también `historial_sugerido`, el historial walk-forward del
   boleto sugerido), `web/feed.xml`, `web/sitemap.xml` y los bloques
   `sync` de textos narrativos (README, skill, informe, este archivo,
   `tools/README.md`, web) desde el CSV, y el workflow abre una
   **pull request** para que una persona
   revise el sorteo contra las fuentes antes de publicarlo.
5. **Nunca se hace scraping de leidsa.com.** Las fuentes son agregadores;
   ante cualquier discrepancia, **el resultado que vale es siempre el
   oficial de Leidsa**, y el CSV se corrige citando la fuente.

<!-- sync:datos-total -->
Los 304 sorteos históricos (2024–2026) se recopilaron y cruzaron manualmente como se describe en «Fuentes», arriba (los incorporados por el pipeline llevan su fuente en el CSV).
<!-- /sync:datos-total -->

## API pública y feed (v1.3.0)

Los mismos datos se publican como JSON estático y feed Atom en GitHub
Pages (regenerados por `tools/build_data.py` desde este CSV):

- https://hackingbyjt.github.io/loto-leidsa-lab/api/draws.json
- https://hackingbyjt.github.io/loto-leidsa-lab/api/stats.json
- https://hackingbyjt.github.io/loto-leidsa-lab/feed.xml

## Licencia y advertencia

Licencia Apache 2.0 (ver `../LICENSE`): puedes usar, copiar y
redistribuir este contenido cumpliendo las condiciones de esa licencia.
Excepción de atribución: los sorteos incorporados desde v1.3.0 por el
pipeline automático proceden de La Banca (labanca.do) bajo CC BY 4.0;
mantén esa atribución al reutilizarlos.

Estos datos son **historia, no pronóstico**. Cada sorteo es independiente
(6/40 = 15% por número; 6/6 = 1 en 3.838.380 = 0,000026% por boleto).
