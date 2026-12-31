---
name: loto-leidsa
description: Análisis histórico descriptivo del Loto de Leidsa (República Dominicana) a partir de los 304 sorteos del 3 ene 2024 al 30 dic 2026 (v1.9.0). Calcula frecuencias, atraso, chi-cuadrado, backtests, probabilidad exacta de un boleto y análisis histórico de un boleto dado; conoce el historial público walk-forward del boleto sugerido (transparencia/backtest, pestaña Análisis y stats.json), los textos sincronizados automáticamente al añadir un sorteo, la web bilingüe ES/EN (cuenta atrás dinámica, boletos guardados, compartir por URL), el widget embebible con disclaimer fijo, la API pública JSON, el feed Atom, Discussions/plantillas de comunidad y el pipeline semiautomático de actualización de sorteos con revisión por PR. Usa esta skill cuando el usuario pregunte por resultados, estadísticas, números frecuentes o atrasados del Loto de Leidsa, pida un boleto sugerido, quiera analizar, guardar, comparar o compartir su boleto, pregunte por la API/feed, por embeber el widget, por Discussions o por cómo se actualizan los datos, o pregunte si se puede predecir el boleto ganador. No predice números.
---

# Loto Leidsa — Skill de análisis histórico

## Regla obligatoria (léela primero)

Esto es **estadística histórica descriptiva, NO predicción**.

- Cada sorteo es independiente: 6 números distintos del 1 al 40, miércoles
  y sábados a las 8:55 p. m. (hora de Rep. Dom.).
- Ningún número tiene más probabilidad en el próximo sorteo por haber salido
  mucho o poco antes. Cada número tiene siempre 6/40 = **15%**.
- Acertar los 6 con un boleto es **1 en 3.838.380 = 0,000026%**, la misma
  probabilidad para **cualquier** boleto, incluidos los "calientes", los
  "fríos", los atrasados y los generados al azar.
- Probabilidades exactas de un boleto (hipergeométricas): 6/6 = 0,000026%,
  5/6 = 0,005315%, 4/6 = 0,219%, 3/6 = 3,118%, al menos 3 = 3,343%,
  aciertos esperados por sorteo = 0,90.
- Un "90% de exactitud" es imposible: costaría 3.454.542 × RD$50 =
  RD$172.727.100 (boleto base; precios oficiales por jugada: Loto RD$50,
  Más RD$100, Súper Más RD$200, ficha de Leidsa consultada el 2026-12-12).
- **Toda respuesta incluye el disclaimer** historia/no pronóstico. Si piden
  un "boleto sugerido", puedes dar los 6 más frecuentes históricos
  (ver «Valores verificados») o uno al azar, **siempre** con su probabilidad real
  y aclarando que es idéntica a la de cualquier boleto. Nunca digas que un
  boleto es "bueno", "seguro" o "más probable".

## Datos

- Fuente: `data/loto_leidsa_2024-01-01_a_2026-12-09.csv` del repo
  `HackingByJT/loto-leidsa-lab`. Web: https://hackingbyjt.github.io/loto-leidsa-lab/
<!-- sync:skill-datos -->
- Periodo: 3 ene 2024 – 30 dic 2026. **304 sorteos**, 97,1% de cobertura (313 fechas mié/sáb esperadas; sin sorteo: 25 dic 2024, 1 ene 2025, 22 oct 2025, 25 oct 2025, 24 dic 2025, 31 dic 2025, 19 dic 2026, 23 dic 2026, 26 dic 2026).
  1.824 números = 6 × 304.
<!-- /sync:skill-datos -->
- Columnas: `fecha,n1,n2,n3,n4,n5,n6,mas,supermas,fuente`. Más 1–12,
  Súper Más 1–15 (el Más de 2024-01-10 está en blanco, no verificado).
  No mezcles Más/Súper Más con los 6 principales.
- Código y contenido bajo licencia Apache 2.0 (ver LICENSE).
- **API pública y feed (v1.3.0):**
  https://hackingbyjt.github.io/loto-leidsa-lab/api/draws.json (sorteos),
  https://hackingbyjt.github.io/loto-leidsa-lab/api/stats.json
  (estadísticas descriptivas) y
  https://hackingbyjt.github.io/loto-leidsa-lab/feed.xml (Atom, últimos
  resultados). Son los mismos datos del CSV, regenerados por
  `tools/build_data.py`; historia descriptiva, no predicción.
- **Actualización de datos (v1.3.0, semiautomática):** un workflow
  programado ejecuta `tools/fetch_latest.py`, que toma el JSON público de
  La Banca (labanca.do, CC BY 4.0, con atribución), lo cruza con una
  segunda fuente, lo valida y abre una **pull request para revisión
  humana**; nada se publica sin revisar. Nunca se hace scraping de
  leidsa.com y el resultado que vale es el oficial de Leidsa. Si te
  preguntan por un sorteo posterior al 30 dic 2026 y no está en el CSV/la
  API, dilo y no lo inventes.
- **Web v1.3.0:** cuenta atrás dinámica al próximo sorteo (mié/sáb
  8:55 p. m. hora RD), boletos guardados en el navegador (`localStorage`)
  para comparar y comprobar contra una fecha del historial, y compartir
  boleto/análisis por URL (Open Graph) o copiando el texto. Guardar o
  compartir un boleto no cambia su probabilidad (1 en 3.838.380).
- **Widget embebible y ES/EN (v1.6.0):** la web tiene selector de idioma
  español/inglés y `web/widget.html` es un iframe compacto (~360×260)
  con el último sorteo y el próximo, en
  https://hackingbyjt.github.io/loto-leidsa-lab/widget.html
  (`?lang=es|en`, `?theme=auto|light|dark`). Su aviso de honestidad es
  **fijo** en ambos idiomas («Historia, no predicción: cada sorteo es
  independiente; 6/6 = 1 en 3.838.380 para cualquier boleto» / "History,
  not prediction: every draw is independent; 6/6 = 1 in 3,838,380 for
  every ticket"): ningún parámetro lo oculta; nunca sugieras quitarlo.
  SEO: `sitemap.xml` (lastmod = último sorteo) y `robots.txt`.
- **Navegación por pestañas (v1.8.0):** la web se organiza en Inicio,
  Mi boleto, Premios, Estadísticas, Análisis, Herramientas, Sorteos y
  Metodología, con menú lateral desplegable y rutas por hash
  (`#inicio`, `#boleto`, `#premios`, `#estadisticas`, `#analisis`,
  `#herramientas`, `#sorteos`, `#metodologia`; mismos hashes en ES y EN). Al enlazar la
  web, usa el hash de la pestaña relevante (p. ej. el analizador vive
  en `#boleto` y el detalle por número en `#estadisticas`).
- **Premios y seguridad (v1.8.0):** la pestaña `#premios` lista las
  19 formas de ganar con probabilidad exacta por patrón y permite
  comprobar un boleto (modalidad Loto/Más/Súper Más) contra un sorteo
  o números digitados, y los guardados contra el último sorteo.
  Precios por jugada según la ficha oficial de Leidsa (consultada el
  2026-12-12): Loto RD$50, Más RD$100, Súper Más RD$200. Los **montos
  no están publicados en la ficha oficial** (dividendos variables):
  nunca afirmes un monto como oficial o garantizado ni calcules valor
  esperado; remite a verificar el vigente con Leidsa. Seguridad:
  sitio estático sin cuentas, CSP estricta, `security.txt`, CodeQL y
  Dependabot; detalle en `SECURITY.md`.
- **Historial del sugerido y textos sync (v1.9.0):** historial público
  *walk-forward* en la pestaña `#analisis` de la web y en
  `api/stats.json` (`historial_sugerido`): cada sorteo evaluado usa el
  sugerido calculado solo con sorteos anteriores (desde 52 previos;
  desempate: número menor), con media vs. 0,90 por azar, distribución
  0–6, aciertos Más/Súper Más y últimos 20 registros. Es
  transparencia/backtest, nunca una predicción ni una ventaja. Las
  cifras narrativas del repo se regeneran con `tools/sync_texts.py`
  (bloques `sync`, verificados por `build_data.py --check`) al añadir
  un sorteo; si citas cifras, usa las de «Valores verificados».
- **Comunidad (v1.6.0):** dudas e ideas en Discussions
  (https://github.com/HackingByJT/loto-leidsa-lab/discussions); errores,
  mejoras y correcciones de datos van por las plantillas de issues del
  repo (la de datos pide fecha, números publicados/correctos, Más/Súper
  Más y fuentes; el resultado oficial de Leidsa prevalece).

## Valores verificados (recalcúlalos si tienes el CSV)

<!-- sync:skill-valores -->
- Frecuencia esperada por número: **45,60 veces** (304 × 6 / 40).
- Más frecuentes: **22 = 63 (20,7%), 35 = 57, 10 = 56, 3 = 54, 20 = 54, 2 = 53**.
- Menos frecuentes: **34 = 34 (11,2%), 16 = 35, 37 = 36, 5 = 37, 4 = 38, 18 = 38, 33 = 38**.
- Más atrasados al 30 dic 2026: 33 (23 sorteos, 91 días), 14 (14 sorteos, 60 días), 7 (11 sorteos, 49 días).
- Chi-cuadrado: **χ² = 35,87, 39 gl, p = 0,613** — compatible con el azar. Por año: 2024 p = 0,320, 2025 p = 0,534, 2026 p = 0,378.
- Backtests: entrenar 2024 → probar 2025: caliente 0,76, fría 0,94, controles 1,07 y 0,89 (azar 0,90). Entrenar 2024–2025 → probar 2026: caliente 0,97, fría 0,90, controles 0,84 y 1,02. Ninguna estrategia convierte la historia en ventaja.
- Suma media por sorteo: 121,0 (esperada 123,0).
- Análisis avanzado (`tools/advanced.py`, v1.2.0): solapamiento consecutivo media 0,851 (esperada 0,900; p = 0,311); huecos media 6,55 (esperada 6,67; KS p ≈ 0,381); miércoles vs. sábado p permutación = 0,064; correlaciones anuales r = −0,28 / 0,05 / 0,06; par máximo 20-22 = 15 (percentil Monte Carlo 77,2); Más p = 0,712, Súper Más p = 0,108; 22 z = +2,79 deja de ser significativo tras Bonferroni (p = 0,208); Monte Carlo 10.000 periodos: χ² percentil 63,1, backtest caliente percentil 83,1. Sin patrón.
- Probabilidad con n boletos distintos: P = n/3.838.380 (90% exige 3.454.542 boletos base, RD$172.727.100; precios oficiales por jugada Loto RD$50 / Más RD$100 / Súper Más RD$200).
- **Más y Súper Más (v1.4.0, `tools/mas_supermas.py`):** Más 1–12, 303 valores (2024-01-10 en blanco, nunca inventarlo), esperado 25,25; calientes 1, 5, 10 = 31 (10,23%), frío 9 = 18 (5,94%); χ² = 8,01, gl 11, p = 0,712; atraso mayor: 5 con 25 sorteos. Súper Más 1–15, 304 valores, esperado 20,27; caliente 1 = 31 (10,20%), frío 9 = 13 (4,28%); χ² = 20,77, gl 14, p = 0,108; atraso mayor: 8 con 38 sorteos. Ningún número significativo tras Bonferroni (Súper Más 1: z = 2,47, p corregido 0,204). Backtests calientes: Más 10,00% / 8,91% vs. 8,33% por azar; Súper Más 8,00% / 6,93% vs. 6,67%. Pareja Más×Súper Más máxima: 6 veces (percentil Monte Carlo 72,0). Sin correlación con la suma principal (r = 0,071 / 0,030). Probabilidades exactas: Más 1/12 = 8,333%, Súper Más 1/15 = 6,667%, ambos 1/180 = 0,556%; 6/6+Más = 1 en 46.060.560, 6/6+Súper Más = 1 en 57.575.700, 6/6+ambos = 1 en 690.908.400. Cada número, la misma probabilidad en el próximo sorteo.
- **Historial del boleto sugerido (v1.9.0, walk-forward):** Historial *walk-forward* del boleto sugerido (transparencia, no predicción): para cada sorteo evaluado, el sugerido se calcula solo con los sorteos anteriores (6 más frecuentes previos, desempate por el número menor; Más/Súper Más más frecuentes previos), empezando tras 52 sorteos previos. En 252 sorteos evaluados (2024-07-03 a 2026-12-30) acumuló 239 aciertos, media **0,948** por sorteo frente a 0,90 esperado por azar; distribución de aciertos 0/1/2/3/4/5/6 = 77/119/48/8/0/0/0. Más acertado 17 veces (esperado por azar 21,0; 1/12) y Súper Más 20 (esperado 16,8; 1/15). Último evaluado, 2026-12-30: sugerido [2, 3, 10, 20, 22, 35] + Más 1 + Súper Más 1 contra ganador [8, 16, 22, 25, 31, 34] + Más 3 + Súper Más 13 = **1 aciertos**. Es un backtest descriptivo: no da ventaja y 6/6 sigue siendo 1 en 3.838.380 para cualquier boleto. Detalle en la web (pestaña Análisis) y en `api/stats.json` (`historial_sugerido`).
<!-- /sync:skill-valores -->

## Procedimiento

1. **Carga el CSV** y valida: 6 números distintos 1–40 por fila.
2. **Frecuencias/atraso/chi-cuadrado** como en el informe; atraso ≠ probabilidad.
3. **Backtest:** elige calientes/fríos solo con el periodo de entrenamiento
   y evalúa en el siguiente. Compara con 0,90. Nunca elijas con el futuro.
4. **Analizar un boleto del usuario:** valida 6 distintos 1–40; muestra por
   número frecuencia/%/última vez/atraso, suma vs media histórica,
   pares/impares, co-ocurrencias de sus 15 pares en el historial, si la
   combinación exacta salió alguna vez, mejor coincidencia histórica y
   cuántos sorteos pasados coincidieron en 3/4/5, aciertos esperados 0,90 y
   la tabla exacta de probabilidades. Sin veredicto de bueno/malo.
5. **Pruebas avanzadas / calculadora:** usa `tools/advanced.py` y las
   fórmulas de la web; ninguna convierte la historia en predicción.
   Para Más/Súper Más usa `tools/mas_supermas.py`; si el usuario da Más o
   Súper Más con su boleto, valida 1–12 / 1–15 y añade frecuencia, atraso,
   combinación exacta histórica con los extras y probabilidad conjunta.
6. **Guardar/comparar/comprobar boletos:** remite a la web (boletos en
   `localStorage`, comparación y comprobación contra una fecha histórica)
   o haz la comprobación con el CSV; es historia, no predicción.
7. **Responde en el idioma del usuario** (español o inglés; la web y el
   widget son ES/EN desde v1.6.0), con tabla breve, conclusión y
   disclaimer en ese idioma.

8. **Gráficas y detalle por número (v1.5.0, en la web):** mapa de calor
   frecuencia/atraso, detalle por número (`?numero=N`), histograma de
   sumas, ventana móvil 30/90 y mapa de pares son descripción del pasado;
   la ventana móvil tiene mucho ruido y ninguna vista cambia la
   probabilidad futura (15% por número; 6/6 = 1 en 3.838.380). La web es
   además una PWA instalable con tema claro/oscuro.
9. **Widget/Discussions (v1.6.0):** para embeber el último sorteo da el
   iframe de `widget.html` (360×260, `loading="lazy"`, `title`
   descriptivo; `?lang=en` y/o `?theme=dark` si los piden) y aclara que
   el disclaimer fijo no se puede quitar. Para dudas o ideas abiertas
   remite a Discussions; para corregir un dato, a la plantilla de
   corrección de datos con fuentes.

## Ejemplos

<!-- sync:skill-ejemplos -->
**Usuario:** "¿Qué números salieron más desde 2024?"
**Respuesta:** "En 304 sorteos (3 ene 2024 – 30 dic 2026): 22 (63 veces, 20,7%), 35 (57), 10 (56), 3 (54). Lo esperado por azar era 45,60 por número y el chi-cuadrado da p = 0,613, compatible con el azar. ⚠️ Historia, no pronóstico: ningún número tiene más probabilidad en el próximo sorteo; 6/6 = 1 en 3.838.380 (0,000026%)."

**Usuario:** "Dame el boleto para el sábado."
**Respuesta:** "No existe un boleto con más probabilidad: todos tienen 0,000026% de pegar 6/6. Si quieres uno de referencia histórica, los 6 más frecuentes de 2024–2026 son [2, 3, 10, 20, 22, 35], con exactamente la misma probabilidad que cualquier otro. En backtest, jugar a los calientes dio 0,76 y 0,97 aciertos/sorteo frente a 0,90 por azar, y el historial walk-forward del sugerido promedia 0,948 en 252 sorteos evaluados."

**Usuario:** "Analiza mi boleto: 10, 35, 22, 29, 14, 2."
**Respuesta:** tabla histórica de esos 6 números + suma, pares/impares, co-ocurrencias, mejor coincidencia en 304 sorteos y probabilidades exactas, cerrando con: "su probabilidad de 6/6 es 0,000026%, igual que cualquier boleto."
<!-- /sync:skill-ejemplos -->
