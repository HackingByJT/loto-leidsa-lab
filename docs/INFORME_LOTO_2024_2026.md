# Loto de Leidsa — Informe histórico ampliado 2024–2026

## ¿Aparece un patrón al ampliar desde 2024? No.

<!-- sync:informe-cabecera -->
**Periodo:** 3 de enero de 2024 a 30 de diciembre de 2026.
**Sorteos:** 304 de 313 fechas miércoles/sábado esperadas (**97,1% de cobertura**).
Por año: 2024 = 103/104, 2025 = 100/105, 2026 = 101/104.
Sin sorteo: 25 dic 2024, 1 ene 2025, 22 oct 2025, 25 oct 2025, 24 dic 2025, 31 dic 2025, 19 dic 2026, 23 dic 2026, 26 dic 2026.
No se inventó ningún sorteo. Dataset: `data/loto_leidsa_2024-01-01_a_2026-12-09.csv`.
<!-- /sync:informe-cabecera -->

> **Estadística histórica descriptiva, NO predicción.** Cada sorteo es
> independiente. Ningún número ni boleto tiene más probabilidad en el
> próximo sorteo. 6/6 = 1 en 3.838.380 = **0,000026%** para cualquier boleto.

## Conclusión

<!-- sync:informe-conclusion -->
- **Chi-cuadrado de uniformidad (304 sorteos): χ² = 35,87, 39 gl, p = 0,613.** La distribución es plenamente compatible con el azar. En el informe anterior de 12 meses (103 sorteos) p era 0,178; al casi triplicar los datos, la desviación se acercó más a lo esperado por azar, no apareció ningún patrón.
- Por año también: 2024 χ² = 42,58, p = 0,320; 2025 χ² = 37,60, p = 0,534; 2026 χ² = 41,13, p = 0,378.
- **Backtests** (elegir con el pasado, probar en el futuro; azar = 0,90 aciertos/sorteo):
  - Entrenar 2024 (103 sorteos), probar 2025 (100): caliente [7, 15, 20, 22, 25, 33] = **0,76**, fría [4, 16, 21, 26, 30, 34] = 0,94, control 1-2-3-4-5-6 = 1,07, control 5,10,15,20,25,30 = 0,89. **Azar esperado: 0,90.**
  - Entrenar 2024–2025 (203 sorteos), probar 2026 (101): caliente [2, 3, 6, 7, 20, 22] = **0,97**, fría [4, 21, 26, 34, 37, 39] = 0,90, control 1-2-3-4-5-6 = 0,84, control 5,10,15,20,25,30 = 1,02. **Azar esperado: 0,90.**
  - Máximo en cualquier estrategia/control: 4 aciertos, también alcanzado por controles fijos en el histórico.
- El 10, aparentemente anómalo en 12 meses (29/103 = 28,2%), en 304 sorteos suma 56 (18,4%, esperado 45,60): la anomalía se diluyó, como predice el azar.
- **Historial walk-forward del boleto sugerido (v1.9.0):** Historial *walk-forward* del boleto sugerido (transparencia, no predicción): para cada sorteo evaluado, el sugerido se calcula solo con los sorteos anteriores (6 más frecuentes previos, desempate por el número menor; Más/Súper Más más frecuentes previos), empezando tras 52 sorteos previos. En 252 sorteos evaluados (2024-07-03 a 2026-12-30) acumuló 239 aciertos, media **0,948** por sorteo frente a 0,90 esperado por azar; distribución de aciertos 0/1/2/3/4/5/6 = 77/119/48/8/0/0/0. Más acertado 17 veces (esperado por azar 21,0; 1/12) y Súper Más 20 (esperado 16,8; 1/15). Último evaluado, 2026-12-30: sugerido [2, 3, 10, 20, 22, 35] + Más 1 + Súper Más 1 contra ganador [8, 16, 22, 25, 31, 34] + Más 3 + Súper Más 13 = **1 aciertos**. Es un backtest descriptivo: no da ventaja y 6/6 sigue siendo 1 en 3.838.380 para cualquier boleto. Detalle en la web (pestaña Análisis) y en `api/stats.json` (`historial_sugerido`).
- **Veredicto:** ampliar desde 2024 no revela patrón predictivo alguno. "Afinar el predictor" con más historia confirma lo contrario: no hay señal que afinar. Lo único honesto es historia + probabilidades exactas.
<!-- /sync:informe-conclusion -->

<!-- sync:informe-frecuencias -->
## Frecuencias (304 sorteos; esperado 45,60 por número, 15%)

Más frecuentes: **22 = 63 (20,7%), 35 = 57, 10 = 56, 3 = 54, 20 = 54, 2 = 53**.
Menos frecuentes: **34 = 34 (11,2%), 16 = 35, 37 = 36, 5 = 37, 4 = 38, 18 = 38, 33 = 38**.

| Nº | Veces | % sorteos | Desviación | Última vez | Atraso (sorteos) |
|---:|---:|---:|---:|---|---:|
| 1 | 47 | 15.5% | +1.4 | 2026-11-18 | 9 |
| 2 | 53 | 17.4% | +7.4 | 2026-12-02 | 5 |
| 3 | 54 | 17.8% | +8.4 | 2026-11-25 | 7 |
| 4 | 38 | 12.5% | -7.6 | 2026-11-25 | 7 |
| 5 | 37 | 12.2% | -8.6 | 2026-12-05 | 4 |
| 6 | 48 | 15.8% | +2.4 | 2026-11-11 | 11 |
| 7 | 51 | 16.8% | +5.4 | 2026-11-11 | 11 |
| 8 | 43 | 14.1% | -2.6 | 2026-12-30 | 0 |
| 9 | 47 | 15.5% | +1.4 | 2026-12-05 | 4 |
| 10 | 56 | 18.4% | +10.4 | 2026-11-18 | 9 |
| 11 | 45 | 14.8% | -0.6 | 2026-12-09 | 3 |
| 12 | 42 | 13.8% | -3.6 | 2026-11-21 | 8 |
| 13 | 50 | 16.4% | +4.4 | 2026-11-28 | 6 |
| 14 | 51 | 16.8% | +5.4 | 2026-10-31 | 14 |
| 15 | 50 | 16.4% | +4.4 | 2026-11-28 | 6 |
| 16 | 35 | 11.5% | -10.6 | 2026-12-30 | 0 |
| 17 | 43 | 14.1% | -2.6 | 2026-12-16 | 1 |
| 18 | 38 | 12.5% | -7.6 | 2026-12-05 | 4 |
| 19 | 46 | 15.1% | +0.4 | 2026-12-02 | 5 |
| 20 | 54 | 17.8% | +8.4 | 2026-12-16 | 1 |
| 21 | 39 | 12.8% | -6.6 | 2026-12-09 | 3 |
| 22 | 63 | 20.7% | +17.4 | 2026-12-30 | 0 |
| 23 | 44 | 14.5% | -1.6 | 2026-11-25 | 7 |
| 24 | 49 | 16.1% | +3.4 | 2026-12-05 | 4 |
| 25 | 48 | 15.8% | +2.4 | 2026-12-30 | 0 |
| 26 | 40 | 13.2% | -5.6 | 2026-11-21 | 8 |
| 27 | 45 | 14.8% | -0.6 | 2026-12-12 | 2 |
| 28 | 42 | 13.8% | -3.6 | 2026-12-16 | 1 |
| 29 | 46 | 15.1% | +0.4 | 2026-12-09 | 3 |
| 30 | 46 | 15.1% | +0.4 | 2026-12-12 | 2 |
| 31 | 46 | 15.1% | +0.4 | 2026-12-30 | 0 |
| 32 | 49 | 16.1% | +3.4 | 2026-11-18 | 9 |
| 33 | 38 | 12.5% | -7.6 | 2026-09-30 | 23 |
| 34 | 34 | 11.2% | -11.6 | 2026-12-30 | 0 |
| 35 | 57 | 18.8% | +11.4 | 2026-12-09 | 3 |
| 36 | 44 | 14.5% | -1.6 | 2026-12-12 | 2 |
| 37 | 36 | 11.8% | -9.6 | 2026-11-14 | 10 |
| 38 | 48 | 15.8% | +2.4 | 2026-12-16 | 1 |
| 39 | 43 | 14.1% | -2.6 | 2026-12-09 | 3 |
| 40 | 39 | 12.8% | -6.6 | 2026-12-02 | 5 |

## Más atrasados al 30 dic 2026 (atraso ≠ más probabilidad)

| Nº | Última vez | Sorteos sin salir | Días |
|---:|---|---:|---:|
| 33 | 2026-09-30 | 23 | 91 |
| 14 | 2026-10-31 | 14 | 60 |
| 7 | 2026-11-11 | 11 | 49 |
| 6 | 2026-11-11 | 11 | 49 |
| 37 | 2026-11-14 | 10 | 46 |
| 32 | 2026-11-18 | 9 | 42 |
| 10 | 2026-11-18 | 9 | 42 |
| 1 | 2026-11-18 | 9 | 42 |
| 26 | 2026-11-21 | 8 | 39 |
| 12 | 2026-11-21 | 8 | 39 |

## Otros patrones (compatibles con azar)

- Suma media por sorteo: 121,0 (esperada 123,0), mín 51, máx 207.
- Números pares por sorteo (0–6): [3, 24, 78, 90, 85, 22, 2]; esperado aprox. [3.1, 24.6, 72.9, 102.9, 72.9, 24.6, 3.1].
- Pares más repetidos: 20-22 (15), 10-15 (14), 14-32 (13), 22-39 (13), 2-15 (12), 3-22 (12), 14-17 (12), 20-28 (12), 1-15 (11), 1-26 (11). Esperado por par: 5,85 veces; salieron 776 de 780 pares distintos.
- Bola Más (303 sorteos con dato, esperado 25,2): [31, 20, 22, 26, 31, 25, 26, 25, 18, 31, 22, 26].
- Bola Súper Más (304 sorteos, esperado 20,3): [31, 19, 22, 22, 30, 19, 14, 18, 13, 15, 15, 22, 24, 16, 24].
<!-- /sync:informe-frecuencias -->

## Boleto sugerido y probabilidad real de éxito

Los 6 más frecuentes de 2024–2026 son el boleto sugerido de la web y
del README (bloque sincronizado). Es una referencia histórica, no una
predicción: su probabilidad es idéntica a la
de cualquier boleto (incluido uno al azar, que la web también genera):

| Aciertos | Probabilidad exacta |
|---:|---:|
| 6 | 0.000026% (1 en 3.838.380) |
| 5 | 0.005315% |
| 4 | 0.219% |
| 3 | 3.118% |
| Al menos 3 | 3.343% |
| 2 | 18.123% |
| 1 | 43.496% |
| 0 | 35.038% |

Aciertos esperados por sorteo: 0,90. La web incluye además un **analizador
de boleto**: introduces tus 6 números y obtienes su historia (frecuencia,
atraso, suma, pares/impares, co-ocurrencias, si salió alguna vez, mejor
coincidencia en el historial) y esta misma tabla de probabilidades.

## Análisis avanzado (v1.2.0): más fórmulas, mismo azar

Diez pruebas adicionales, reproducibles con `python3 tools/advanced.py`
(salida en `tools/ejemplo-salida-avanzada.txt`). Hacer el análisis más
preciso no hace el próximo sorteo más predecible: 6/6 = 0,000026% por boleto.

<!-- sync:informe-avanzado -->
| Prueba | Resultado | Interpretación |
|---|---|---|
| Solapamiento consecutivo | Media 0,851 (esperada 0,900); χ² = 4,78, gl 4, p = 0,311 | Un sorteo no hereda números del anterior |
| Huecos entre apariciones | 1.784 huecos, media 6,55 (esperada 6,67), máx 48; KS D = 0,0214, p ≈ 0,381; χ² p = 0,468 | Los atrasos siguen la geométrica(p=0,15) del azar |
| Miércoles (151) vs. sábado (153) | χ² = 46,49, gl 39; p permutación = 0,064 | Sin diferencia significativa entre días |
| Estabilidad por año | χ² p: 2024 = 0,320, 2025 = 0,534, 2026 = 0,378; r = −0,28 / 0,05 / 0,06 | Lo caliente no persiste |
| Pares | Esperado 5,85/par; máximo 20-22 = 15, percentil Monte Carlo 77,2 | Normal con 780 pares posibles |
| Suma / pares-impares | Suma media 121,0 (esperada 123,0; z = −1,33, p = 0,184; desv. 27,1 vs teórica 26,4); pares χ² p = 0,345 | Compatible con el azar |
| Más / Súper Más | Más χ² = 8,01, gl 11, p = 0,712; Súper Más χ² = 20,77, gl 14, p = 0,108 | Compatibles con el azar |
| Bonferroni (40 números) | 22: z = +2,79, p = 0,0052 → p corregido 0,208; 34: z = −1,86 → 1,000; umbral p < 0,00125 (|z| > 3,23) | Ningún número es significativo tras corregir |
| Bayes | 22: 20,7% → 20,9% prior uniforme, 19,3% con contracción Beta(15,85); 34: 11,2% → 11,4% / 12,1% | La estimación se acerca al 15% teórico |
| Monte Carlo (10.000 periodos) | χ² percentil 63,1; frec. máxima 63 percentil 89,0; mínima 34 percentil 76,8; backtest caliente 0,970 percentil 83,1; máx. pares 15 percentil 77,2 (2.000 periodos) | Nada extremo frente a periodos aleatorios |
<!-- /sync:informe-avanzado -->

La web añade además una **calculadora de probabilidad exacta**
(P = n/3.838.380 con n boletos distintos; 90% exige 3.454.542 boletos,
RD$172.727.100 al precio base de RD$50 por jugada; ver nota de precios v1.8.0), un **simulador Monte Carlo** en el navegador (10.000
sorteos jugando el boleto sugerido; media esperada 0,90 aciertos) y una
**sección de fórmulas** con los números puestos.

## Novedades v1.3.0: funciones y pipeline de datos (sin cambios estadísticos)

La v1.3.0 no cambia ninguna cifra de este informe (301 sorteos,
χ² = 37,06, p = 0,559, 22 = 62 veces): añade infraestructura para
mantener el historial al día y reutilizarlo. Todo sigue siendo
estadística histórica descriptiva, no predicción (6/6 = 1 en 3.838.380).

- **Cuenta atrás dinámica** en la web hasta el próximo sorteo
  (miércoles y sábados, 8:55 p. m., hora de República Dominicana),
  calculada en el navegador en vez de una fecha fija.
- **Actualización semiautomática de sorteos:** un workflow programado
  (`update-draws.yml`) ejecuta `tools/fetch_latest.py`, que consulta el
  JSON público de La Banca (labanca.do, datos bajo licencia CC BY 4.0,
  con atribución), lo cruza con una **segunda fuente** y valida el
  sorteo (fecha miércoles/sábado, 6 números distintos del 1 al 40,
  Más 1–12, Súper Más 1–15, sin duplicados ni fechas futuras). Si pasa,
  `tools/build_data.py` regenera `web/data.js`, la API pública y el feed,
  y se abre una **pull request para revisión humana**: nada se publica
  sin revisar. Nunca se hace scraping de leidsa.com, y ante cualquier
  discrepancia el resultado que vale es el **oficial de Leidsa**. Si la
  validación o la segunda fuente fallan, el proceso termina con código
  distinto de cero y no se propone ningún cambio.
- **CI** (`ci.yml`): valida datos, herramientas y web en cada cambio.
- **Compartir:** metadatos Open Graph, URL compartible con el boleto
  analizado y botón para copiar el análisis.
- **API pública estática y feed Atom:**
  https://hackingbyjt.github.io/loto-leidsa-lab/api/draws.json,
  https://hackingbyjt.github.io/loto-leidsa-lab/api/stats.json y
  https://hackingbyjt.github.io/loto-leidsa-lab/feed.xml.
- **Boletos guardados** en el navegador (`localStorage`, sin cuentas ni
  servidor): guardar, comparar entre sí y comprobar aciertos contra una
  fecha concreta del historial. Comprobación histórica, no predicción.
- **CHANGELOG y badges** en el README; historial completo en
  `../CHANGELOG.md`.
- La calculadora de probabilidad exacta usa el boleto base de RD$50
  (precios oficiales verificados en v1.8.0, ver abajo; la probabilidad
  no depende del precio).

Desde v1.9.0, cuando el pipeline añade un sorteo, las cifras
narrativas de este informe (bloques `sync`: cabecera, conclusión,
frecuencias, atrasos, tabla avanzada, tabla Más/Súper Más y apéndice)
se regeneran automáticamente con `tools/sync_texts.py` vía
`tools/build_data.py`, y `--check` falla si quedan desincronizadas;
ver la guía en `../CONTRIBUTING.md`.

## Más y Súper Más (v1.4.0): análisis completo, mismo azar

Análisis reproducible con `python3 tools/mas_supermas.py` (salida en
`tools/ejemplo-salida-mas-supermas.txt`). Historia descriptiva, no
predicción: en el próximo sorteo cada Más tiene probabilidad 1/12
(8,333%) y cada Súper Más 1/15 (6,667%), salga lo que haya salido antes.
<!-- sync:informe-mas -->
El Más de 2024-01-10 no pudo verificarse y sigue en blanco: Más tiene 303 valores, Súper Más 304. Nunca se inventa el dato que falta.

| Prueba | Más (1–12) | Súper Más (1–15) | Interpretación |
|---|---|---|---|
| Frecuencias | Esperado 25,25; calientes 1, 5, 10 = 31 (10,23%), frío 9 = 18 (5,94%) | Esperado 20,27; caliente 1 = 31 (10,20%), frío 9 = 13 (4,28%) | Desviaciones normales para 304 sorteos |
| Chi-cuadrado | χ² = 8,01, gl 11, p = 0,712 | χ² = 20,77, gl 14, p = 0,108 | Compatibles con el azar |
| Bonferroni | Más extremo 9: z = −1,51, p corregido 1,000 | Más extremo 1: z = 2,47, p = 0,0136 → corregido 0,204 | Ningún número significativo tras corregir |
| Atraso máximo (al 30 dic 2026) | 5: 25 sorteos; 7: 24 sorteos; 12: 18 sorteos | 8: 38 sorteos; 11: 30 sorteos; 6: 25 sorteos | Atraso ≠ más probabilidad |
| Huecos vs. geométrica | 291 huecos, media 11,51 (esperada 12,0), máx 52; χ² p = 0,226 | 289 huecos, media 14,21 (esperada 15,0), máx 87; χ² p = 0,449 | Los atrasos siguen el azar |
| Miércoles vs. sábado | χ² = 16,60, gl 11; p permutación = 0,118 | χ² = 6,60, gl 14; p permutación = 0,957 | Sin diferencia entre días |
| Estabilidad anual | χ² p: 0,765 / 0,899 / 0,480; r = 0,39 / −0,13 / −0,14 | χ² p: 0,249 / 0,428 / 0,828; r = 0,35 / 0,26 / 0,19 | Sin persistencia aprovechable |
| Backtest caliente | 2024→2025: núm. 5, 10,00%; 2024–2025→2026: núm. 5, 8,91% (azar 8,33%) | 2024→2025: núm. 5, 8,00%; 2024–2025→2026: núm. 5, 6,93% (azar 6,67%) | Dentro del ruido de ~100 sorteos |
| Independencia | Más vs. suma principal r = 0,071 | Súper Más vs. suma r = 0,030; Más vs. Súper Más r = 0,001 | Sin relación detectable |

**Parejas Más×Súper Más:** 303 parejas, 180 posibles, esperado 1,68 por pareja. Las más repetidas salieron 6 veces (Más 3+Súper 15, Más 5+Súper 13, Más 12+Súper 5), percentil Monte Carlo 72,0: normal por azar.
<!-- /sync:informe-mas -->

**Probabilidades exactas:** Más 1/12 = 8,333%; Súper Más 1/15 = 6,667%;
ambos 1/180 = 0,556%. Combinadas con el premio mayor: 6/6+Más = 1 en
46.060.560 (0,00000217%); 6/6+Súper Más = 1 en 57.575.700
(0,00000174%); 6/6+ambos = 1 en 690.908.400 (0,000000145%). Al menos 3
principales + Más ≈ 1 en 359 (0,2785%); + ambos ≈ 1 en 5.385 (0,0186%).
La web (sección «Más y Súper Más»), el boleto sugerido, el analizador y
`api/stats.json` incluyen estos datos desde v1.4.0.

**Nota v1.8.0 — precios y categorías de premio verificados.** La ficha
oficial de Leidsa (leidsa.com/play/draw/leidsa-loto, consultada el
2026-12-12) publica precios por jugada Loto RD$50, Más RD$100 y Súper
Más RD$200, ganancia con 6/5/4/3 aciertos, acumulado repartido entre
boletos con 6, premio mayor del Más repartido entre 6+1 y premio mayor
del Súper Más repartido entre 6+1+1. Las guías secundarias describen
19 formas de ganar (solo Loto 6/5/4/3; Más añade 6+1…3+1; Súper Más
añade 6+0+1…3+0+1 y 6+1+1…0+1+1), que la pestaña Premios de la web
lista con probabilidad exacta por patrón. Los **montos** no están en
la ficha oficial y las fuentes secundarias se contradicen (dividendos
variables para 3/4 aciertos), así que no se presenta ningún monto como
oficial ni se calcula valor esperado.

## Fuentes, discrepancias y limitaciones

Agregadores: elnumerodehoy.com, deultimominuto.com, elboletoganador.com,
loterianacional.com.do, lotodatard.com, labanca.do, revistamercado.do,
loteriashoy.net, turifamax.com, premios.do, fvdigital.do, enloteria.com,
loterias.com.do, telodije.club / safrareport.com (3 sorteos de junio 2026),
entre otros. Cruce con ≥2 fuentes cuando fue posible. Excepciones:
5 sorteos de 2024 (6, 9, 13, 16 mar y 20 abr) verificados solo en
deultimominuto.com por huecos en el historial de elboletoganador.com;
el Más de 2024-01-10 no pudo verificarse (en blanco); 22 y 26 mar 2025
cruzados vía snippet indexado tras un error 429, más lotodatard/fvdigital.
Discrepancias resueltas por mayoría de fuentes: 2024-12-11 (35, no 33),
2025-11-12 (Más 1, no 8), 2026-08-22 (se descartó un 46 fuera de rango de
una fuente). Una fuente (apuestasrepublicadominicana.com) fue rechazada por
no fiable. Las fuentes no son la web oficial de Leidsa; el resultado que
vale es siempre el oficial. El análisis es descriptivo, no pronóstico.
Para sorteos futuros incorporados por el pipeline semiautomático de
v1.3.0, la fuente primaria es el JSON público de La Banca (labanca.do,
CC BY 4.0, con atribución), siempre cruzado con una segunda fuente y
revisado en pull request antes de publicarse; nunca se hace scraping de
leidsa.com.

## Nota v1.5.0 (presentación, sin cifras nuevas)

La v1.5.0 añade a la web una PWA instalable, tema claro/oscuro y gráficas
descriptivas (mapa de calor frecuencia/atraso, detalle por número,
histograma de sumas con media observada 120,8 frente a la teórica 123,
ventana móvil de últimos 30/90 sorteos y mapa de pares 40×40 con esperado
5,79 por pareja y máximo 20-22 = 15). No introduce pruebas ni afirmaciones
estadísticas nuevas: las ventanas móviles son descripción ruidosa del
pasado reciente y ninguna vista altera la probabilidad futura (15% por
número; 6/6 = 1 en 3.838.380 por boleto).

## Nota v1.6.0 (presentación y comunidad, sin cifras nuevas)

La v1.6.0 añade un widget embebible con el último sorteo
(`web/widget.html`, iframe ~360×260, `?lang=es|en`,
`?theme=auto|light|dark`, aviso de honestidad fijo que ningún parámetro
oculta), la web en español e inglés, plantillas de issues/PR y enlace a
Discussions, y SEO básico (`sitemap.xml` con `lastmod` = fecha del
último sorteo, regenerado por `tools/build_data.py`, y `robots.txt`).
No introduce sorteos, pruebas ni afirmaciones estadísticas nuevas: las
cifras de este informe (301 sorteos, χ² = 37,06, p = 0,559) quedan
igual, y la probabilidad futura sigue siendo 15% por número y
6/6 = 1 en 3.838.380 por boleto. *History, not prediction: every draw
is independent; 6/6 = 1 in 3,838,380 for every ticket.*

## Nota v1.9.0 (historial del sugerido y textos sincronizados)

La v1.9.0 incorpora el **historial público walk-forward del boleto
sugerido** (resumen en la Conclusión, bloque sincronizado; detalle en
la web, pestaña Análisis, y en `api/stats.json` como
`historial_sugerido`): para cada sorteo evaluado, el sugerido se
calcula solo con los sorteos anteriores (6 más frecuentes previos,
desempate por el número menor; Más/Súper Más más frecuentes previos),
empezando tras 52 sorteos previos. Es transparencia/backtest, no
predicción: su media se compara con 0,90 por azar y 6/6 sigue siendo
1 en 3.838.380 para cualquier boleto. Además, las cifras narrativas
del repo se regeneran automáticamente al añadir un sorteo
(`tools/sync_texts.py`, bloques `sync` verificados por
`build_data.py --check`), y las acciones de GitHub se actualizan vía
Dependabot. El dataset pasa a 302 sorteos (hasta 2026-12-12:
08, 25, 27, 28, 30, 36; Más 6; Súper Más 12) con el primer sorteo
incorporado por el pipeline semiautomático y publicado tras revisión
humana; el veredicto no cambia: historia descriptiva, sin patrón.

## Licencia

Apache 2.0. Copyright 2026 Enmanuel / HackingByJT. Ver `LICENSE`:
licenciado bajo la Apache License, Version 2.0.

<!-- sync:informe-apendice -->
## Todos los sorteos (304)

| Fecha | Números | Más | Súper Más | Fuente |
|---|---|---:|---:|---|
| 2024-01-03 | 11, 24, 27, 31, 33, 38 | 11 | 13 | deultimominuto.com;elboletoganador.com |
| 2024-01-06 | 01, 02, 12, 15, 29, 38 | 10 | 1 | deultimominuto.com;elboletoganador.com |
| 2024-01-10 | 08, 14, 15, 20, 32, 33 | — | 11 | elboletoganador.com;enloteria.com (supermas) |
| 2024-01-13 | 18, 22, 24, 26, 28, 33 | 8 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-01-17 | 13, 16, 27, 29, 32, 34 | 7 | 8 | deultimominuto.com;elboletoganador.com;enloteria.com |
| 2024-01-20 | 07, 15, 17, 26, 28, 35 | 2 | 4 | loterias.com.do;elboletoganador.com;enloteria.com;nacionalloteria.com |
| 2024-01-24 | 01, 06, 19, 22, 26, 31 | 9 | 11 | deultimominuto.com;elboletoganador.com |
| 2024-01-27 | 09, 11, 12, 20, 29, 33 | 7 | 15 | deultimominuto.com;elboletoganador.com;enloteria.com (mas) |
| 2024-01-31 | 20, 22, 24, 30, 33, 38 | 2 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-02-03 | 01, 07, 09, 23, 28, 37 | 2 | 7 | deultimominuto.com;elboletoganador.com |
| 2024-02-07 | 07, 11, 24, 25, 28, 38 | 11 | 6 | deultimominuto.com;elboletoganador.com |
| 2024-02-10 | 05, 12, 14, 17, 30, 40 | 7 | 7 | deultimominuto.com;elboletoganador.com |
| 2024-02-14 | 09, 11, 15, 22, 27, 39 | 8 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-02-17 | 03, 14, 15, 17, 18, 37 | 11 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-02-21 | 07, 13, 20, 28, 30, 33 | 4 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-02-24 | 02, 10, 15, 18, 31, 39 | 10 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-02-28 | 07, 08, 15, 17, 25, 30 | 5 | 11 | deultimominuto.com;elboletoganador.com |
| 2024-03-02 | 06, 09, 14, 17, 36, 37 | 10 | 1 | deultimominuto.com;elboletoganador.com |
| 2024-03-06 | 22, 24, 29, 33, 36, 38 | 12 | 5 | deultimominuto.com |
| 2024-03-09 | 05, 07, 18, 33, 38, 40 | 12 | 1 | deultimominuto.com |
| 2024-03-13 | 08, 14, 22, 26, 35, 40 | 3 | 1 | deultimominuto.com |
| 2024-03-16 | 10, 11, 12, 15, 32, 37 | 7 | 8 | deultimominuto.com |
| 2024-03-20 | 04, 15, 17, 19, 25, 33 | 5 | 7 | deultimominuto.com;elboletoganador.com |
| 2024-03-23 | 07, 10, 13, 18, 20, 39 | 3 | 15 | deultimominuto.com;elboletoganador.com |
| 2024-03-27 | 06, 17, 24, 32, 34, 40 | 5 | 1 | deultimominuto.com;elboletoganador.com |
| 2024-03-30 | 11, 19, 31, 37, 38, 40 | 7 | 15 | deultimominuto.com;elboletoganador.com |
| 2024-04-03 | 01, 06, 07, 15, 25, 28 | 1 | 9 | deultimominuto.com;elboletoganador.com |
| 2024-04-06 | 03, 09, 14, 23, 25, 27 | 4 | 6 | deultimominuto.com;elboletoganador.com |
| 2024-04-10 | 02, 08, 11, 19, 23, 29 | 8 | 13 | deultimominuto.com;elboletoganador.com |
| 2024-04-13 | 03, 07, 09, 12, 15, 28 | 3 | 13 | deultimominuto.com;elboletoganador.com |
| 2024-04-17 | 01, 15, 17, 23, 34, 39 | 2 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-04-20 | 02, 06, 07, 15, 21, 29 | 9 | 9 | deultimominuto.com |
| 2024-04-24 | 06, 08, 09, 17, 30, 38 | 4 | 9 | deultimominuto.com;elboletoganador.com |
| 2024-04-27 | 02, 08, 11, 13, 20, 24 | 5 | 3 | deultimominuto.com;elboletoganador.com |
| 2024-05-01 | 12, 18, 19, 20, 37, 40 | 12 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-05-04 | 05, 12, 22, 23, 27, 31 | 1 | 3 | deultimominuto.com;elboletoganador.com |
| 2024-05-08 | 11, 12, 28, 29, 35, 40 | 11 | 9 | deultimominuto.com;elboletoganador.com |
| 2024-05-11 | 02, 03, 27, 29, 33, 37 | 11 | 12 | deultimominuto.com;elboletoganador.com |
| 2024-05-15 | 01, 02, 18, 20, 21, 28 | 1 | 13 | deultimominuto.com;elboletoganador.com |
| 2024-05-18 | 05, 09, 13, 15, 18, 22 | 4 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-05-22 | 01, 04, 09, 21, 25, 26 | 1 | 1 | deultimominuto.com;elboletoganador.com |
| 2024-05-25 | 05, 10, 12, 15, 29, 38 | 1 | 9 | deultimominuto.com;elboletoganador.com |
| 2024-05-29 | 03, 18, 21, 22, 28, 40 | 5 | 13 | deultimominuto.com;elboletoganador.com |
| 2024-06-01 | 05, 07, 17, 27, 29, 40 | 3 | 1 | deultimominuto.com;elboletoganador.com |
| 2024-06-05 | 08, 19, 20, 27, 29, 36 | 8 | 4 | deultimominuto.com;elboletoganador.com |
| 2024-06-08 | 05, 06, 07, 08, 30, 33 | 2 | 9 | deultimominuto.com;elboletoganador.com |
| 2024-06-12 | 01, 06, 11, 22, 32, 39 | 7 | 12 | deultimominuto.com;elboletoganador.com |
| 2024-06-15 | 03, 06, 12, 14, 18, 27 | 5 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-06-19 | 02, 14, 22, 33, 35, 39 | 1 | 15 | deultimominuto.com;elboletoganador.com |
| 2024-06-22 | 06, 16, 25, 26, 27, 33 | 6 | 10 | deultimominuto.com;elboletoganador.com |
| 2024-06-26 | 02, 03, 04, 12, 23, 30 | 8 | 7 | deultimominuto.com;elboletoganador.com |
| 2024-06-29 | 06, 08, 13, 25, 35, 39 | 6 | 5 | deultimominuto.com;elboletoganador.com;fvdigital.do (mas/supermas) |
| 2024-07-03 | 01, 03, 11, 20, 28, 31 | 10 | 5 | deultimominuto.com;elboletoganador.com;fvdigital.do |
| 2024-07-06 | 12, 17, 19, 23, 34, 35 | 8 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-07-10 | 03, 05, 07, 21, 29, 30 | 4 | 13 | deultimominuto.com;elboletoganador.com |
| 2024-07-13 | 13, 16, 29, 31, 32, 33 | 6 | 6 | deultimominuto.com;elboletoganador.com |
| 2024-07-17 | 06, 09, 10, 11, 32, 39 | 4 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-07-20 | 07, 14, 19, 23, 36, 37 | 7 | 10 | deultimominuto.com;elboletoganador.com |
| 2024-07-24 | 10, 15, 18, 24, 31, 34 | 2 | 14 | deultimominuto.com;elboletoganador.com;fvdigital.do |
| 2024-07-27 | 01, 07, 13, 15, 21, 29 | 5 | 4 | deultimominuto.com;elboletoganador.com |
| 2024-07-31 | 01, 08, 12, 19, 20, 22 | 10 | 3 | deultimominuto.com;elboletoganador.com |
| 2024-08-03 | 06, 14, 20, 24, 25, 34 | 4 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-08-07 | 01, 04, 15, 18, 24, 37 | 11 | 6 | deultimominuto.com;elboletoganador.com |
| 2024-08-10 | 07, 10, 18, 19, 20, 28 | 11 | 12 | deultimominuto.com;elboletoganador.com |
| 2024-08-14 | 06, 23, 24, 25, 30, 38 | 4 | 4 | deultimominuto.com;elboletoganador.com |
| 2024-08-17 | 07, 14, 15, 19, 27, 35 | 7 | 10 | deultimominuto.com;elboletoganador.com |
| 2024-08-21 | 06, 07, 25, 31, 32, 33 | 12 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-08-24 | 03, 09, 11, 18, 34, 35 | 12 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-08-28 | 07, 13, 25, 26, 31, 40 | 1 | 13 | deultimominuto.com;elboletoganador.com |
| 2024-08-31 | 04, 20, 22, 23, 36, 37 | 9 | 8 | deultimominuto.com;elboletoganador.com |
| 2024-09-04 | 04, 10, 13, 21, 25, 33 | 11 | 8 | loterias.com.do;elboletoganador.com;conectate.com.do |
| 2024-09-07 | 02, 03, 07, 08, 09, 34 | 12 | 6 | loterias.com.do;elboletoganador.com;nacionalloteria.com |
| 2024-09-11 | 13, 20, 25, 33, 36, 39 | 10 | 11 | loterias.com.do;elboletoganador.com;conectate.com.do |
| 2024-09-14 | 09, 10, 14, 21, 22, 30 | 1 | 4 | deultimominuto.com;elboletoganador.com;fvdigital.do |
| 2024-09-18 | 01, 02, 05, 14, 25, 37 | 6 | 1 | deultimominuto.com;elboletoganador.com |
| 2024-09-21 | 01, 03, 11, 12, 28, 30 | 10 | 15 | deultimominuto.com;elboletoganador.com |
| 2024-09-25 | 01, 05, 17, 24, 31, 33 | 1 | 4 | deultimominuto.com;elboletoganador.com |
| 2024-09-28 | 04, 21, 25, 27, 36, 39 | 12 | 12 | deultimominuto.com;elboletoganador.com |
| 2024-10-02 | 07, 09, 19, 20, 31, 35 | 10 | 12 | deultimominuto.com;elboletoganador.com |
| 2024-10-05 | 02, 13, 14, 27, 32, 33 | 6 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-10-09 | 03, 11, 16, 19, 35, 36 | 8 | 14 | deultimominuto.com;elboletoganador.com |
| 2024-10-12 | 09, 15, 20, 22, 37, 39 | 2 | 1 | deultimominuto.com;elboletoganador.com |
| 2024-10-16 | 08, 23, 25, 29, 32, 38 | 8 | 6 | deultimominuto.com;elboletoganador.com |
| 2024-10-19 | 05, 20, 23, 24, 33, 38 | 10 | 14 | deultimominuto.com;elboletoganador.com |
| 2024-10-23 | 10, 11, 20, 22, 31, 36 | 5 | 7 | deultimominuto.com;elboletoganador.com |
| 2024-10-26 | 01, 07, 20, 23, 26, 40 | 5 | 14 | deultimominuto.com;elboletoganador.com |
| 2024-10-30 | 03, 06, 13, 19, 23, 34 | 6 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-11-02 | 05, 10, 23, 25, 33, 38 | 5 | 6 | deultimominuto.com;elboletoganador.com |
| 2024-11-06 | 13, 22, 24, 33, 36, 38 | 8 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-11-09 | 03, 19, 20, 25, 28, 37 | 2 | 4 | deultimominuto.com;elboletoganador.com |
| 2024-11-13 | 12, 23, 31, 35, 37, 39 | 8 | 15 | loterias.com.do;elboletoganador.com;enloteria.com |
| 2024-11-16 | 03, 23, 32, 33, 35, 39 | 10 | 12 | deultimominuto.com;elboletoganador.com |
| 2024-11-20 | 22, 24, 25, 29, 32, 37 | 8 | 12 | deultimominuto.com;elboletoganador.com |
| 2024-11-23 | 03, 09, 13, 21, 22, 23 | 10 | 15 | deultimominuto.com;elboletoganador.com |
| 2024-11-27 | 13, 23, 24, 32, 33, 34 | 5 | 15 | deultimominuto.com;elboletoganador.com |
| 2024-11-30 | 16, 17, 24, 31, 35, 38 | 3 | 15 | deultimominuto.com;elboletoganador.com |
| 2024-12-04 | 01, 08, 10, 27, 35, 39 | 6 | 3 | deultimominuto.com;elboletoganador.com |
| 2024-12-07 | 02, 06, 08, 13, 24, 37 | 2 | 2 | deultimominuto.com;elboletoganador.com |
| 2024-12-11 | 07, 17, 18, 22, 24, 35 | 9 | 4 | deultimominuto.com;premios.do |
| 2024-12-14 | 19, 20, 22, 26, 27, 32 | 6 | 5 | deultimominuto.com;elboletoganador.com |
| 2024-12-18 | 08, 11, 19, 25, 26, 38 | 7 | 14 | deultimominuto.com;elboletoganador.com |
| 2024-12-21 | 07, 14, 16, 17, 32, 36 | 5 | 3 | deultimominuto.com;elboletoganador.com |
| 2024-12-28 | 03, 04, 10, 11, 22, 37 | 2 | 14 | deultimominuto.com;elboletoganador.com |
| 2025-01-04 | 01, 08, 10, 16, 22, 37 | 12 | 8 | elnumerodehoy.com+deultimominuto.com |
| 2025-01-08 | 03, 09, 15, 17, 36, 38 | 6 | 6 | elnumerodehoy.com+deultimominuto.com |
| 2025-01-11 | 03, 27, 31, 34, 35, 40 | 2 | 11 | elnumerodehoy.com+deultimominuto.com |
| 2025-01-15 | 06, 07, 12, 13, 32, 36 | 7 | 6 | elnumerodehoy.com+deultimominuto.com |
| 2025-01-18 | 10, 12, 15, 16, 26, 31 | 3 | 10 | elnumerodehoy.com+deultimominuto.com |
| 2025-01-22 | 06, 10, 16, 27, 30, 35 | 4 | 12 | elnumerodehoy.com+deultimominuto.com |
| 2025-01-25 | 03, 23, 32, 38, 39, 40 | 6 | 13 | elnumerodehoy.com+deultimominuto.com |
| 2025-01-29 | 01, 03, 06, 08, 22, 36 | 8 | 15 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-01 | 02, 10, 14, 20, 32, 39 | 1 | 5 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-05 | 03, 05, 14, 23, 25, 36 | 5 | 13 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-08 | 01, 03, 04, 05, 09, 29 | 1 | 2 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-12 | 02, 03, 04, 20, 22, 25 | 9 | 13 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-15 | 06, 07, 16, 17, 34, 36 | 4 | 14 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-19 | 07, 12, 22, 30, 32, 34 | 8 | 4 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-22 | 05, 08, 16, 25, 30, 37 | 11 | 8 | elnumerodehoy.com+deultimominuto.com |
| 2025-02-26 | 01, 03, 05, 22, 30, 35 | 7 | 2 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-01 | 09, 15, 17, 20, 24, 29 | 7 | 6 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-05 | 02, 13, 16, 17, 18, 19 | 1 | 6 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-08 | 18, 19, 23, 26, 28, 40 | 11 | 11 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-12 | 01, 02, 05, 21, 28, 38 | 8 | 10 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-15 | 13, 15, 25, 28, 35, 39 | 4 | 12 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-19 | 01, 02, 16, 20, 26, 35 | 5 | 1 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-22 | 02, 21, 24, 28, 35, 40 | 10 | 3 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-26 | 02, 10, 13, 15, 24, 36 | 10 | 10 | elnumerodehoy.com+deultimominuto.com |
| 2025-03-29 | 10, 17, 19, 22, 36, 39 | 6 | 14 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-02 | 13, 16, 18, 23, 29, 38 | 5 | 2 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-05 | 02, 06, 12, 13, 30, 39 | 2 | 7 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-09 | 04, 11, 12, 17, 27, 38 | 2 | 5 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-12 | 01, 09, 20, 23, 26, 38 | 2 | 6 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-16 | 11, 16, 17, 18, 20, 31 | 9 | 9 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-19 | 05, 12, 13, 15, 21, 30 | 7 | 1 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-23 | 03, 06, 09, 11, 32, 34 | 5 | 13 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-26 | 02, 04, 05, 08, 27, 30 | 11 | 1 | elnumerodehoy.com+deultimominuto.com |
| 2025-04-30 | 10, 14, 18, 28, 37, 38 | 10 | 2 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-03 | 01, 21, 22, 26, 27, 36 | 6 | 3 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-07 | 05, 18, 19, 22, 27, 32 | 3 | 15 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-10 | 06, 07, 10, 11, 19, 38 | 9 | 4 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-14 | 03, 05, 20, 22, 24, 40 | 7 | 8 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-17 | 05, 08, 13, 16, 29, 40 | 3 | 5 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-21 | 01, 07, 09, 13, 30, 33 | 5 | 3 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-24 | 08, 11, 17, 21, 31, 32 | 10 | 1 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-28 | 01, 06, 08, 23, 26, 32 | 11 | 15 | elnumerodehoy.com+deultimominuto.com |
| 2025-05-31 | 11, 16, 19, 20, 24, 26 | 11 | 6 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-04 | 06, 09, 13, 20, 24, 40 | 12 | 1 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-07 | 06, 16, 27, 28, 30, 36 | 3 | 4 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-11 | 12, 16, 21, 22, 31, 37 | 9 | 8 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-14 | 03, 04, 14, 19, 22, 32 | 1 | 8 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-18 | 16, 30, 31, 32, 35, 36 | 11 | 5 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-21 | 04, 06, 07, 16, 30, 34 | 5 | 15 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-25 | 12, 14, 15, 27, 30, 36 | 10 | 5 | elnumerodehoy.com+deultimominuto.com |
| 2025-06-28 | 04, 12, 16, 21, 30, 31 | 2 | 11 | elnumerodehoy.com+deultimominuto.com |
| 2025-07-02 | 03, 07, 16, 18, 19, 31 | 9 | 1 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-05 | 10, 15, 21, 23, 30, 35 | 5 | 6 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-09 | 01, 02, 11, 12, 30, 36 | 8 | 14 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-12 | 07, 16, 25, 27, 35, 40 | 7 | 1 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-16 | 02, 06, 15, 26, 34, 35 | 12 | 5 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-19 | 04, 14, 22, 25, 30, 39 | 8 | 11 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-23 | 14, 20, 32, 33, 35, 38 | 1 | 4 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-26 | 01, 04, 19, 26, 31, 35 | 1 | 13 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-07-30 | 03, 16, 22, 23, 25, 31 | 4 | 14 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-02 | 07, 10, 15, 21, 22, 29 | 4 | 3 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-06 | 14, 17, 18, 20, 38, 40 | 7 | 8 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-09 | 04, 05, 09, 33, 38, 40 | 4 | 1 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-13 | 07, 11, 22, 26, 29, 40 | 6 | 1 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-16 | 02, 08, 18, 19, 24, 34 | 5 | 13 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-20 | 02, 17, 18, 24, 26, 38 | 1 | 10 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-23 | 05, 21, 30, 35, 37, 39 | 8 | 11 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-27 | 03, 06, 24, 28, 38, 39 | 4 | 3 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-08-30 | 03, 06, 09, 23, 32, 40 | 3 | 4 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-03 | 03, 08, 14, 17, 32, 35 | 10 | 12 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-06 | 14, 19, 28, 30, 31, 40 | 7 | 9 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-10 | 02, 08, 09, 19, 21, 27 | 10 | 9 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-13 | 06, 14, 20, 21, 33, 35 | 1 | 7 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-17 | 01, 23, 26, 29, 35, 36 | 3 | 11 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-20 | 03, 10, 11, 12, 13, 25 | 4 | 12 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-24 | 03, 09, 25, 30, 31, 38 | 5 | 6 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-09-27 | 02, 09, 10, 14, 27, 32 | 10 | 4 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-10-01 | 03, 13, 16, 27, 34, 38 | 1 | 15 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-10-04 | 02, 12, 18, 22, 36, 40 | 12 | 3 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-10-08 | 12, 19, 24, 28, 34, 36 | 4 | 10 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-10-11 | 02, 04, 09, 27, 35, 40 | 6 | 8 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-10-15 | 06, 14, 24, 31, 35, 36 | 9 | 2 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-10-18 | 07, 14, 17, 18, 23, 36 | 4 | 1 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-10-29 | 02, 03, 11, 25, 29, 32 | 8 | 7 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-01 | 05, 06, 09, 13, 16, 39 | 1 | 5 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-05 | 19, 23, 27, 31, 36, 38 | 12 | 3 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-08 | 02, 03, 08, 13, 22, 27 | 1 | 1 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-12 | 01, 02, 06, 11, 15, 31 | 1 | 3 | turifamax.com+deultimominuto.com+lotodatard.com |
| 2025-11-15 | 12, 14, 20, 22, 28, 31 | 2 | 8 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-19 | 13, 18, 19, 23, 31, 37 | 6 | 12 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-22 | 07, 10, 12, 18, 21, 26 | 2 | 4 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-26 | 01, 05, 10, 11, 28, 35 | 9 | 12 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-11-29 | 03, 04, 21, 25, 26, 27 | 5 | 1 | elnumerodehoy.com+turifamax.com+lotodatard.com |
| 2025-12-03 | 05, 08, 19, 21, 26, 32 | 6 | 12 | elnumerodehoy.com+turifamax.com+deultimominuto.com+lotodatard.com |
| 2025-12-06 | 03, 07, 17, 33, 37, 39 | 4 | 4 | elnumerodehoy.com+deultimominuto.com+lotodatard.com |
| 2025-12-10 | 04, 12, 13, 23, 24, 38 | 8 | 1 | elnumerodehoy.com + turifamax |
| 2025-12-13 | 09, 10, 23, 24, 31, 33 | 4 | 15 | elnumerodehoy.com + turifamax |
| 2025-12-17 | 01, 02, 15, 29, 34, 40 | 12 | 12 | elnumerodehoy.com + premios.do |
| 2025-12-20 | 09, 20, 28, 31, 35, 40 | 7 | 6 | elnumerodehoy.com + premios.do |
| 2025-12-27 | 02, 10, 13, 15, 22, 30 | 11 | 5 | elnumerodehoy.com + turifamax |
| 2026-01-03 | 22, 24, 28, 35, 39, 40 | 5 | 2 | elnumerodehoy.com + loteriasdominicanahoy |
| 2026-01-07 | 07, 12, 13, 19, 28, 29 | 10 | 13 | elnumerodehoy.com + turifamax |
| 2026-01-10 | 02, 03, 14, 17, 24, 35 | 12 | 5 | loteriasdominicanahoy + lotodatard.com |
| 2026-01-14 | 04, 11, 19, 22, 31, 39 | 12 | 8 | elnumerodehoy.com + turifamax |
| 2026-01-17 | 04, 13, 15, 23, 26, 29 | 6 | 14 | loterianacional.com.do + lotodatard.com |
| 2026-01-21 | 01, 03, 06, 09, 25, 37 | 12 | 2 | loterianacional.com.do + lotodatard.com |
| 2026-01-24 | 01, 08, 11, 20, 22, 38 | 6 | 14 | loterianacional.com.do + lotodatard.com |
| 2026-01-28 | 01, 07, 08, 15, 35, 40 | 7 | 5 | loterianacional.com.do + lotodatard.com |
| 2026-01-31 | 04, 09, 10, 18, 32, 38 | 12 | 1 | loterianacional.com.do + lotodatard.com |
| 2026-02-04 | 02, 03, 04, 06, 20, 37 | 5 | 1 | loterianacional.com.do + lotodatard.com |
| 2026-02-07 | 14, 22, 27, 38, 39, 40 | 11 | 10 | loterianacional.com.do + lotodatard.com |
| 2026-02-11 | 04, 07, 08, 16, 21, 30 | 10 | 4 | loterianacional.com.do + lotodatard.com |
| 2026-02-14 | 10, 20, 25, 29, 32, 37 | 6 | 3 | loterianacional.com.do + lotodatard.com |
| 2026-02-18 | 10, 14, 26, 29, 32, 36 | 11 | 12 | loterianacional.com.do + lotodatard.com |
| 2026-02-21 | 08, 10, 14, 17, 25, 36 | 10 | 8 | loterianacional.com.do + lotodatard.com |
| 2026-02-25 | 01, 07, 10, 15, 33, 35 | 8 | 12 | loterianacional.com.do + lotodatard.com |
| 2026-02-28 | 17, 20, 28, 30, 36, 39 | 8 | 8 | loterianacional.com.do + lotodatard.com |
| 2026-03-04 | 03, 04, 19, 21, 22, 29 | 7 | 10 | loterianacional.com.do + lotodatard.com |
| 2026-03-07 | 07, 10, 12, 34, 38, 39 | 3 | 13 | loterianacional.com.do + lotodatard.com |
| 2026-03-11 | 01, 04, 13, 26, 37, 40 | 12 | 1 | loterianacional.com.do + lotodatard.com |
| 2026-03-14 | 02, 07, 16, 24, 32, 39 | 12 | 11 | loterianacional.com.do + lotodatard.com |
| 2026-03-18 | 02, 12, 15, 21, 23, 28 | 7 | 10 | loterianacional.com.do + lotodatard.com |
| 2026-03-21 | 07, 08, 16, 17, 21, 39 | 10 | 7 | loterianacional.com.do + lotodatard.com |
| 2026-03-25 | 10, 14, 15, 20, 22, 35 | 4 | 5 | loterianacional.com.do + lotodatard.com |
| 2026-03-28 | 09, 10, 19, 27, 30, 32 | 12 | 2 | loterianacional.com.do + lotodatard.com |
| 2026-04-01 | 11, 13, 15, 21, 30, 40 | 1 | 1 | loterianacional.com.do |
| 2026-04-04 | 13, 20, 22, 30, 32, 35 | 3 | 5 | loterianacional.com.do |
| 2026-04-08 | 02, 14, 28, 29, 31, 33 | 12 | 1 | loterianacional.com.do |
| 2026-04-11 | 02, 05, 11, 31, 34, 39 | 8 | 13 | loterianacional.com.do |
| 2026-04-15 | 11, 15, 17, 23, 29, 35 | 12 | 3 | loterianacional.com.do |
| 2026-04-18 | 02, 07, 14, 24, 32, 35 | 1 | 14 | loterianacional.com.do |
| 2026-04-22 | 02, 06, 09, 21, 22, 24 | 10 | 14 | loterianacional.com.do |
| 2026-04-25 | 01, 13, 14, 15, 25, 30 | 11 | 10 | loterianacional.com.do |
| 2026-04-29 | 02, 09, 12, 15, 26, 32 | 1 | 1 | loterianacional.com.do |
| 2026-05-02 | 06, 13, 17, 21, 29, 35 | 2 | 12 | loterianacional.com.do |
| 2026-05-06 | 02, 03, 08, 10, 13, 19 | 4 | 10 | loterianacional.com.do |
| 2026-05-09 | 01, 04, 27, 28, 30, 36 | 1 | 8 | loterianacional.com.do |
| 2026-05-13 | 04, 10, 25, 26, 33, 34 | 10 | 2 | loterianacional.com.do |
| 2026-05-16 | 03, 14, 18, 20, 29, 32 | 9 | 12 | loterianacional.com.do |
| 2026-05-20 | 01, 10, 14, 22, 30, 33 | 5 | 13 | loterianacional.com.do |
| 2026-05-23 | 02, 05, 10, 29, 30, 38 | 2 | 8 | loterianacional.com.do |
| 2026-05-27 | 02, 10, 15, 22, 34, 40 | 9 | 3 | loterianacional.com.do |
| 2026-05-30 | 01, 14, 18, 29, 32, 34 | 10 | 3 | loterianacional.com.do + telodije.club |
| 2026-06-03 | 02, 23, 29, 32, 36, 38 | 6 | 4 | loterianacional.com.do |
| 2026-06-06 | 07, 14, 24, 25, 35, 36 | 8 | 15 | loterianacional.com.do |
| 2026-06-10 | 06, 12, 18, 22, 29, 39 | 10 | 9 | loterianacional.com.do |
| 2026-06-13 | 09, 18, 19, 25, 36, 38 | 3 | 15 | revistamercado.do + telodije.club |
| 2026-06-17 | 22, 26, 30, 36, 38, 39 | 5 | 11 | telodije.club + safrareport.com + revistamercado.do |
| 2026-06-20 | 01, 07, 17, 20, 23, 34 | 5 | 14 | telodije.club + safrareport.com |
| 2026-06-24 | 03, 20, 28, 29, 30, 34 | 10 | 5 | revistamercado.do + telodije.club |
| 2026-06-27 | 03, 05, 06, 10, 13, 35 | 7 | 11 | loterianacional.com.do + telodije.club |
| 2026-07-01 | 06, 07, 14, 24, 33, 34 | 5 | 13 | loterianacional.com.do + revistamercado.do |
| 2026-07-04 | 02, 06, 10, 25, 27, 35 | 6 | 6 | loterianacional.com.do |
| 2026-07-08 | 09, 11, 13, 32, 36, 37 | 3 | 13 | loterianacional.com.do |
| 2026-07-11 | 08, 20, 21, 25, 28, 39 | 12 | 12 | loterianacional.com.do + loteriashoy.net |
| 2026-07-15 | 08, 15, 16, 24, 31, 37 | 3 | 11 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-18 | 04, 05, 14, 15, 22, 23 | 1 | 9 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-22 | 13, 19, 20, 22, 27, 39 | 3 | 1 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-25 | 03, 10, 12, 21, 26, 39 | 10 | 15 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-29 | 02, 12, 16, 25, 33, 35 | 3 | 15 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-01 | 07, 14, 16, 21, 27, 29 | 1 | 3 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-05 | 09, 10, 24, 32, 35, 37 | 1 | 13 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-08 | 02, 09, 15, 26, 29, 31 | 8 | 8 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-12 | 26, 32, 35, 37, 38, 39 | 6 | 6 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-15 | 04, 06, 10, 15, 23, 24 | 9 | 15 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-19 | 05, 10, 14, 19, 23, 30 | 7 | 3 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-22 | 11, 14, 17, 19, 28, 40 | 7 | 13 | labanca.do + elnumerodehoy.com + revistamercado.do |
| 2026-08-26 | 01, 05, 12, 16, 25, 27 | 7 | 4 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-29 | 10, 11, 17, 24, 25, 31 | 10 | 10 | labanca.do + elnumerodehoy.com + revistamercado.do |
| 2026-09-02 | 02, 11, 14, 19, 28, 38 | 12 | 5 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-05 | 01, 03, 06, 20, 34, 35 | 5 | 11 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-09 | 03, 04, 18, 20, 22, 31 | 6 | 7 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-12 | 05, 08, 09, 21, 24, 28 | 3 | 3 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-16 | 04, 08, 13, 17, 19, 32 | 4 | 4 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-19 | 05, 13, 22, 36, 37, 38 | 5 | 2 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-23 | 06, 10, 14, 17, 22, 32 | 5 | 6 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-26 | 11, 26, 27, 31, 33, 39 | 7 | 3 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-30 | 04, 06, 10, 31, 33, 38 | 12 | 15 | loterianacional.com.do + elnumerodehoy.com + labanca.do |
| 2026-10-03 | 04, 12, 14, 17, 27, 37 | 1 | 1 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-07 | 09, 22, 25, 34, 36, 39 | 4 | 12 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-10 | 12, 20, 22, 26, 30, 40 | 1 | 7 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-14 | 11, 25, 29, 35, 36, 40 | 9 | 10 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-17 | 05, 07, 09, 26, 32, 38 | 12 | 7 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-21 | 09, 10, 17, 24, 29, 30 | 11 | 7 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-24 | 10, 18, 27, 29, 35, 39 | 10 | 15 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-28 | 13, 17, 18, 20, 28, 37 | 11 | 13 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-31 | 08, 11, 13, 14, 23, 38 | 2 | 9 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-04 | 10, 15, 26, 28, 34, 36 | 4 | 7 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-07 | 01, 08, 15, 20, 27, 35 | 3 | 4 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-11 | 03, 06, 07, 19, 24, 34 | 9 | 9 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-14 | 10, 20, 24, 27, 37, 39 | 11 | 4 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-18 | 01, 08, 09, 10, 26, 32 | 9 | 14 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-21 | 04, 12, 24, 26, 34, 35 | 8 | 5 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-25 | 03, 04, 11, 23, 35, 40 | 11 | 15 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-28 | 13, 15, 21, 22, 27, 28 | 3 | 15 | elnumerodehoy.com + loterianacional.com.do |
| 2026-12-02 | 02, 11, 19, 22, 29, 40 | 4 | 3 | elnumerodehoy.com + loterianacional.com.do |
| 2026-12-05 | 05, 09, 18, 21, 24, 31 | 6 | 13 | elnumerodehoy.com + loterianacional.com.do |
| 2026-12-09 | 11, 21, 29, 35, 36, 39 | 9 | 1 | elnumerodehoy.com + loterianacional.com.do |
| 2026-12-12 | 08, 25, 27, 28, 30, 36 | 6 | 12 | labanca.do (CC BY 4.0) + elnumerodehoy.com |
| 2026-12-16 | 08, 17, 20, 28, 31, 38 | 1 | 2 | labanca.do (CC BY 4.0) + elnumerodehoy.com |
| 2026-12-30 | 08, 16, 22, 25, 31, 34 | 3 | 13 | labanca.do (CC BY 4.0) + elnumerodehoy.com |
<!-- /sync:informe-apendice -->
