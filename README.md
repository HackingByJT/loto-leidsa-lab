[![LotoLeidsa Lab](assets/banner.svg)](https://hackingbyjt.github.io/loto-leidsa-lab/)

[![Despliegue GitHub Pages](https://github.com/HackingByJT/loto-leidsa-lab/actions/workflows/pages.yml/badge.svg?branch=project)](https://github.com/HackingByJT/loto-leidsa-lab/actions/workflows/pages.yml)
[![CI](https://github.com/HackingByJT/loto-leidsa-lab/actions/workflows/ci.yml/badge.svg?branch=project)](https://github.com/HackingByJT/loto-leidsa-lab/actions/workflows/ci.yml)
[![Licencia Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
![Sorteos analizados: 301](https://img.shields.io/badge/sorteos-301-blue.svg)

# LotoLeidsa Lab — Análisis histórico honesto del Loto de Leidsa

> **⚠️ Esto es estadística histórica descriptiva, NO una predicción.**
> Cada sorteo del Loto de Leidsa es independiente. Ningún número tiene más
> probabilidad de salir en el próximo sorteo por haber salido mucho o poco
> antes. La probabilidad de acertar los 6 números con un solo boleto es
> **1 en 3.838.380 (0,000026%)**, la misma para cualquier boleto. Un "90% de
> exactitud" en el boleto ganador es imposible: costaría comprar el 90% de
> todas las combinaciones, 3.454.542 boletos × RD$50 = **RD$172.727.100**
> (boleto base; con Más la jugada es RD$100 y con Súper Más RD$200,
> según la ficha oficial de Leidsa consultada el 2026-12-12).

**Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/ (v1.8.0) ·
**Comunidad:** [Discussions](https://github.com/HackingByJT/loto-leidsa-lab/discussions)

**Datos públicos y feed (v1.3.0):**
[sorteos en JSON](https://hackingbyjt.github.io/loto-leidsa-lab/api/draws.json) ·
[estadísticas en JSON](https://hackingbyjt.github.io/loto-leidsa-lab/api/stats.json) ·
[feed Atom de últimos resultados](https://hackingbyjt.github.io/loto-leidsa-lab/feed.xml) ·
[historial de cambios](CHANGELOG.md)

**Periodo analizado:** 3 de enero de 2024 a 9 de diciembre de 2026 ·
**301 sorteos** de 307 fechas miércoles/sábado esperadas (**98,0% de cobertura**).
Sin sorteo: 25 dic 2024, 1 ene 2025, 22 y 25 oct 2025 (suspensión por lluvias), 24 y 31 dic 2025. No se inventó ningún sorteo.

## Qué es

LotoLeidsa Lab recopila, verifica y analiza los resultados históricos del
Loto de Leidsa (6 números del 1 al 40, sorteos miércoles y sábados a las
8:55 p. m., hora de República Dominicana), y demuestra con datos por qué
**no se puede predecir el boleto ganador**, ni siquiera ampliando el
análisis a casi 3 años (2024–2026).

Incluye:

- 🌐 **Plataforma web estática** (`web/`) — frecuencias, atrasos, buscador por
  fecha, todos los sorteos, backtests, **boleto sugerido con su probabilidad
  real de éxito**, **analizador de boleto**, **análisis estadístico avanzado**,
  **calculadora de probabilidad exacta** (precios por jugada según la
  ficha oficial de Leidsa, consultada el 2026-12-12: Loto RD$50,
  Más RD$100, Súper Más RD$200),
  **simulador Monte Carlo**, **sección de fórmulas**, **cuenta atrás dinámica**
  hasta el próximo sorteo (miércoles y sábados, 8:55 p. m. hora RD),
  **boletos guardados** en tu navegador (`localStorage`) para compararlos y
  comprobarlos contra una fecha del historial, y **compartir boleto/análisis**
  por URL con vista previa Open Graph o copiando el texto. Sin dependencias
  externas ni build. GitHub Pages.
- 🧩 **Widget embebible (v1.6.0)** (`web/widget.html`) — último sorteo y
  próximo sorteo en un iframe de ~360×260, en español o inglés
  (`?lang=es|en`), tema claro/oscuro/automático (`?theme=auto|light|dark`)
  y aviso de honestidad **fijo**, que ningún parámetro puede ocultar.
- 🌍 **Español e inglés (v1.6.0)** — la web tiene selector ES/EN; el
  disclaimer de honestidad se muestra en ambos idiomas.
- 🗂️ **Navegación por pestañas (v1.7.0)** — la web se organiza en
  **Inicio**, **Mi boleto**, **Premios**, **Estadísticas**, **Análisis**,
  **Herramientas**, **Sorteos** y **Metodología**, con menú lateral
  desplegable (colapsable a iconos en escritorio, drawer con ☰ en
  móvil) y rutas por hash (`#inicio`, `#boleto`, `#premios`,
  `#estadisticas`, `#analisis`, `#herramientas`, `#sorteos`,
  `#metodologia`). El aviso de honestidad queda siempre visible.
- 🏆 **Premios (v1.8.0)** — pestaña con las **19 formas de ganar**
  (solo Loto 6/5/4/3; con Más 6+1…3+1; con Súper Más 6+0+1…3+0+1 y
  6+1+1…0+1+1), su **probabilidad exacta** por patrón y tipo de premio,
  más un **comprobador**: digitas tu boleto y modalidad (Loto RD$50 /
  Más RD$100 / Súper Más RD$200 por jugada, ficha oficial de Leidsa
  consultada el 2026-12-12), eliges un sorteo del historial o digitas
  los números ganadores, y te dice la categoría alcanzada; también
  comprueba tus boletos guardados contra el último sorteo. Los
  **montos no están publicados en la ficha oficial** (dividendos
  variables): no se promete ningún monto, verifica el vigente con
  Leidsa. Sin valor esperado calculado, por no tener montos oficiales.
- 🔒 **Seguridad (v1.8.0)** — sitio estático sin cuentas ni servidor:
  ningún dato sale de tu navegador (solo `localStorage` local).
  Content-Security-Policy estricta por meta (`script-src 'self'`,
  `style-src 'self'`, sin inline), `security.txt`, CodeQL y Dependabot
  para las acciones. Detalle y limitaciones de GitHub Pages en
  [`SECURITY.md`](SECURITY.md).
- 🧠 **Skill para Claude Code y Codex** (`skills/loto-leidsa/SKILL.md`).
- 🔌 **Plugin de Claude Code** (`.claude-plugin/`).
- 🐍 **CLI reproducible** (`tools/analyze.py` + `tools/advanced.py`, solo
  biblioteca estándar).
- 📊 **Datos** (`data/`) — los 301 sorteos en CSV, con fuentes, más la
  **API pública estática** `api/draws.json` + `api/stats.json` y el
  **feed Atom** `feed.xml` (enlaces arriba).
- 🔄 **Actualización semiautomática de sorteos (v1.3.0)** — un workflow
  programado consulta el JSON público de La Banca (labanca.do, CC BY 4.0,
  con atribución), lo cruza con una segunda fuente, lo valida y abre una
  **pull request para revisión humana**; nada se publica sin revisar y
  nunca se hace scraping de leidsa.com. El resultado que vale es siempre
  el oficial de Leidsa. **CI** (`ci.yml`) valida datos, herramientas y web
  en cada cambio.

## Qué NO es

- ❌ No predice números ganadores.
- ❌ No vende ni recomienda jugadas. El "boleto sugerido" de la web es solo
  los 6 números más frecuentes de la historia (o uno al azar si pulsas el
  botón), con **exactamente la misma probabilidad** que cualquier otro boleto.
- ❌ Ningún número "caliente", "frío" o "atrasado" tiene más probabilidad en
  el próximo sorteo.

## Hallazgos clave (301 sorteos, 2024–2026)

Frecuencia esperada por número, por puro azar: **45,15 veces** (301 × 6 / 40),
es decir, salir en el 15% de los sorteos.

| | Números |
|---|---|
| **Más frecuentes** | **22 = 62 veces (20,6%)**, 35 = 57, 10 = 56, 3 = 54, 2 = 53, 20 = 53 |
| **Menos frecuentes** | **34 = 33 veces (11,0%)**, 16 = 34, 37 = 36, 5 = 37, 4 = 38, 18 = 38 |
| **Más atrasados al 9 dic 2026** | 16 (30 sorteos, 105 días), 33 (20 sorteos, 70 días), 25 (16 sorteos, 56 días) |

- **Chi-cuadrado de uniformidad:** χ² = 37,06 con 39 grados de libertad,
  **p = 0,559**. Con casi el triple de datos que el informe de 12 meses
  (p = 0,178), la distribución es **todavía más compatible con el azar**:
  no apareció ningún patrón al ampliar desde 2024.
- **Backtests (la prueba clave), entrenar con el pasado y probar en el futuro:**
  - Entrenar 2024 (103 sorteos), probar 2025 (100): caliente **0,76**
    aciertos/sorteo, fría 0,94, control 1-2-3-4-5-6 1,07, control
    5,10,15,20,25,30 0,89. **Azar esperado: 0,90.** La caliente quedó
    *por debajo* del azar. Correlación de frecuencias 2024→2025: r = −0,28.
  - Entrenar 2024–2025 (203 sorteos), probar 2026 (98): caliente **0,98**,
    fría 0,92, controles 0,87 y 1,01. Azar esperado: 0,90.
    Correlación de frecuencias: r = 0,10 (débil).
  - Ninguna estrategia llegó nunca a 5 ni 6 aciertos; el máximo fue 4,
    y eso también lo lograron los controles fijos.
- El 10, que en 12 meses parecía anómalo (29 en 103), con 301 sorteos queda
  en 56 (esperado 45,15): la "anomalía" se diluyó al ampliar el periodo,
  justo lo que se espera del azar.
- Suma media por sorteo: 120,8 (esperada: 123,0). Pares/impares y
  pares de números: compatibles con el azar.
- **Análisis avanzado (v1.2.0, `tools/advanced.py`):** solapamiento entre
  sorteos consecutivos media 0,843 (esperada 0,900; p = 0,276); huecos entre
  apariciones media 6,54 (esperada 6,67; KS p ≈ 0,388); miércoles vs. sábado
  p permutación = 0,082; correlaciones anuales r = −0,28 / 0,05 / 0,07;
  par más repetido 20-22 = 15 (percentil Monte Carlo 79,7); Más p = 0,713,
  Súper Más p = 0,110; el 22 (z = +2,72, p = 0,0065) deja de ser
  significativo tras Bonferroni (p = 0,261); Monte Carlo de 10.000 periodos:
  χ² observado en percentil 68,1 y backtest caliente en percentil 85,0.
  **Ninguna fórmula encuentra un patrón aprovechable.**

- **Más y Súper Más (v1.4.0, `tools/mas_supermas.py`):** análisis completo
  de los números extra, con el mismo veredicto de azar. **Más** (1–12,
  300 valores; falta el de 2024-01-10, nunca inventado): esperado 25,00
  por número; calientes 5 y 10 = 31 veces (10,33%), frío 9 = 18 (6,00%);
  χ² = 8,00, gl 11, **p = 0,713**. **Súper Más** (1–15, 301 valores):
  esperado 20,07; caliente 1 = 31 (10,30%), frío 9 = 13 (4,32%);
  χ² = 20,68, gl 14, **p = 0,110**. Ningún número es significativo tras
  Bonferroni (el más extremo, Súper Más 1, z = +2,53, p corregido 0,173);
  huecos, miércoles vs. sábado (p permutación 0,112 / 0,961), estabilidad
  anual y backtests de calientes (Más 10,00% y 9,18% vs. 8,33% por azar;
  Súper Más 8,00% y 7,14% vs. 6,67%) son compatibles con el azar; la
  pareja Más×Súper Más más repetida salió 6 veces (percentil Monte Carlo
  74,0) y no hay correlación con la suma principal (r = 0,078 / 0,028).
  Probabilidades exactas: Más **1/12 = 8,333%**, Súper Más **1/15 =
  6,667%**, ambos **1/180 = 0,556%**; 6/6+Más = 1 en 46.060.560,
  6/6+Súper Más = 1 en 57.575.700, 6/6+ambos = 1 en 690.908.400.
  Cada número tiene la misma probabilidad en el próximo sorteo.

El informe completo, sorteo por sorteo, está en
[`docs/INFORME_LOTO_2024_2026.md`](docs/INFORME_LOTO_2024_2026.md).

## Boleto sugerido y analizador (en la web)

- **Boleto sugerido:** los 6 más frecuentes de 2024–2026 son
  **[2, 3, 10, 20, 22, 35]**. Su probabilidad de éxito es la de cualquier
  boleto: 6/6 = **0,000026%** (1 en 3.838.380), 5/6 = 0,005315%,
  4/6 = 0,219%, 3/6 = 3,118%, al menos 3 aciertos = 3,343%.
  La web también genera un boleto al azar, con idéntica probabilidad.
- **Analizador de boleto:** introduces tus 6 números y la web te muestra su
  frecuencia histórica, atraso, suma, pares/impares, co-ocurrencias,
  si esa combinación exacta salió alguna vez en 301 sorteos, su mejor
  coincidencia histórica y la tabla exacta de probabilidades. Es historia,
  no un veredicto de "buen" o "mal" boleto: todos tienen la misma probabilidad.
  Desde v1.4.0 el boleto sugerido añade el Más (5, empatado con 10 a 31
  veces; 1/12) y el Súper Más (1, 31 veces; 1/15) más frecuentes, y el
  analizador acepta Más (1–12) y Súper Más (1–15) opcionales, también en
  la URL compartida (`?boleto=…&mas=&supermas=`) y en los boletos guardados.
- **Compartir y guardar (v1.3.0):** el análisis de un boleto se puede
  compartir por URL (con vista previa Open Graph) o copiar como texto, y
  puedes **guardar boletos en tu navegador** (`localStorage`, sin cuenta ni
  servidor), compararlos entre sí y comprobar cuántos aciertos habrían
  tenido en una fecha concreta del historial. Guardar o compartir un boleto
  no cambia su probabilidad: 6/6 = 1 en 3.838.380.

## Cómo usar la web

Abre https://hackingbyjt.github.io/loto-leidsa-lab/ o, en local:

- **Gráficas y exploración (v1.5.0):** mapa de calor de frecuencia/atraso de
  los 40 números, detalle por número al tocarlo (o con `?numero=22` en la
  URL), histograma de la suma de los 6 números frente a la media teórica
  123, ventana móvil de últimos 30/90 sorteos frente al histórico completo
  y mapa de pares 40×40 (esperado por azar: 5,79 por pareja; la más
  repetida, 20-22 con 15, es normal al mirar 780 parejas). Todo es
  descripción del pasado: la probabilidad de cada número en el próximo
  sorteo sigue siendo 15% (6/40) y la de 6/6, 1 en 3.838.380.
- **Tema claro/oscuro (v1.5.0):** sigue la preferencia de tu sistema y se
  puede cambiar con el botón de la cabecera; tu elección se guarda en el
  navegador.
- **Instalar como app (PWA, v1.5.0):** la web es instalable y funciona sin
  conexión tras la primera visita (los datos se refrescan en segundo plano
  cuando hay red).
  - **Android (Chrome):** abre la web y toca «📲 Instalar app» si aparece,
    o menú ⋮ → «Añadir a pantalla de inicio» / «Instalar aplicación».
  - **iPhone/iPad (Safari):** abre la web, toca Compartir → «Añadir a
    pantalla de inicio».
  Instalarla no cambia ninguna probabilidad: historia, no pronóstico.

```bash
cd web && python3 -m http.server 8000
# abre http://localhost:8000
```

## Widget embebible (v1.6.0)

Pega este iframe en tu página para mostrar el último sorteo y la fecha del
próximo (miércoles/sábado, 8:55 p. m. hora RD):

```html
<iframe src="https://hackingbyjt.github.io/loto-leidsa-lab/widget.html"
        width="360" height="260" loading="lazy"
        title="LotoLeidsa Lab — último sorteo del Loto de Leidsa"
        style="border:0;max-width:100%"></iframe>
```

Parámetros opcionales: `?lang=en` para inglés (defecto español) y
`?theme=dark` o `?theme=light` (defecto `auto`, sigue tu sistema), p. ej.
`widget.html?lang=en&theme=dark`. El aviso «Historia, no predicción: cada
sorteo es independiente; 6/6 = 1 en 3.838.380 para cualquier boleto»
("History, not prediction: every draw is independent; 6/6 = 1 in
3,838,380 for every ticket") es **fijo**: forma parte del widget y ningún
parámetro lo oculta ni lo modifica. Licencia Apache 2.0.

## Idioma ES/EN (v1.6.0)

La web y el widget están en español e inglés: usa el selector ES/EN de la
web o el parámetro `?lang=es|en` del widget. Las cifras, probabilidades y
el disclaimer son los mismos en ambos idiomas; historia, no predicción.

## Comunidad y SEO (v1.6.0)

- **Discussions:** dudas, ideas y conversación en
  https://github.com/HackingByJT/loto-leidsa-lab/discussions
- **Issues con plantillas:** reporte de error, propuesta de mejora y
  corrección de datos de un sorteo (con fuentes; el resultado oficial de
  Leidsa prevalece), más plantilla de pull request con el checklist de
  honestidad.
- **SEO:** `sitemap.xml` (regenerado por `tools/build_data.py` con
  `lastmod` = fecha del último sorteo) y `robots.txt` en la raíz del
  sitio: https://hackingbyjt.github.io/loto-leidsa-lab/sitemap.xml ·
  https://hackingbyjt.github.io/loto-leidsa-lab/robots.txt

## Cómo usar la skill (Claude Code y Codex)

La skill está en `skills/loto-leidsa/SKILL.md`.

```bash
mkdir -p ~/.claude/skills/loto-leidsa   # Claude Code
cp skills/loto-leidsa/SKILL.md ~/.claude/skills/loto-leidsa/
mkdir -p ~/.codex/skills/loto-leidsa    # Codex
cp skills/loto-leidsa/SKILL.md ~/.codex/skills/loto-leidsa/
```

## Cómo usar el CLI

```bash
python3 tools/analyze.py
python3 tools/analyze.py data/loto_leidsa_2024-01-01_a_2026-12-09.csv
python3 tools/advanced.py   # 10 pruebas avanzadas, ~25 s
python3 tools/mas_supermas.py   # análisis completo Más y Súper Más (v1.4.0)
python3 tools/fetch_latest.py --dry-run   # busca/valida el último sorteo, sin escribir
python3 tools/build_data.py              # regenera web/data.js, web/api/*.json, web/feed.xml y web/sitemap.xml
```

Ver [`tools/README.md`](tools/README.md) para flags y códigos de salida.

## Estructura del repo

```text
loto-leidsa-lab/
├── README.md
├── CHANGELOG.md               Historial de versiones (v1.0.0–v1.8.0)
├── SECURITY.md                Seguridad y cómo reportar (v1.8.0)
├── LICENSE                    Apache 2.0
├── CONTRIBUTING.md
├── .github/
│   ├── ISSUE_TEMPLATE/        Plantillas de issues (v1.6.0)
│   ├── PULL_REQUEST_TEMPLATE.md  Checklist de PR (v1.6.0)
│   └── workflows/
│       ├── pages.yml          Despliegue a GitHub Pages
│       ├── codeql.yml         Análisis de seguridad CodeQL (v1.8.0)
│       ├── ci.yml             Integración continua (v1.3.0)
│       └── update-draws.yml   Actualización semiautomática vía PR (v1.3.0)
├── assets/
│   ├── banner.svg / banner.png   Banner del proyecto (1280×640)
│   ├── logo.svg
│   └── favicon.svg
├── web/                       Plataforma web (GitHub Pages)
│   ├── index.html             Cuenta atrás, boleto sugerido, analizador,
│   │                          boletos guardados, compartir y gráficas
│   ├── styles.css             Tema claro/oscuro y accesibilidad (v1.5.0)
│   ├── app.js
│   ├── manifest.webmanifest   PWA instalable (v1.5.0)
│   ├── sw.js                  Service worker: offline + refresco (v1.5.0)
│   ├── data.js                Sorteos embebidos (generado por build_data.py)
│   ├── api/
│   │   ├── draws.json         API pública: todos los sorteos (v1.3.0)
│   │   └── stats.json         API pública: estadísticas descriptivas (v1.3.0)
│   ├── widget.html            Widget embebible ES/EN (v1.6.0)
│   ├── widget.css / widget.js Estilos/lógica del widget (v1.8.0, CSP)
│   ├── boot.js                Arranque tema/idioma (v1.8.0, CSP)
│   ├── .well-known/security.txt  Contacto de seguridad (v1.8.0)
│   ├── sitemap.xml            Sitemap SEO, lastmod = último sorteo (v1.6.0)
│   ├── robots.txt             Robots + enlace al sitemap (v1.6.0)
│   ├── feed.xml               Feed Atom de últimos resultados (v1.3.0)
│   └── assets/                Banner (banner.png/banner.svg), logo y favicon
├── skills/loto-leidsa/SKILL.md
├── .claude/skills/loto-leidsa/SKILL.md
├── .claude-plugin/            plugin.json + marketplace.json (v1.3.0)
├── tools/                     analyze.py + advanced.py + build_data.py
│                              + fetch_latest.py + ejemplos
├── data/
│   ├── loto_leidsa_2024-01-01_a_2026-12-09.csv
│   └── README.md
└── docs/
    └── INFORME_LOTO_2024_2026.md
```

## Fuentes y limitaciones

Fuentes: elnumerodehoy.com, deultimominuto.com, elboletoganador.com,
loterianacional.com.do, lotodatard.com, labanca.do, revistamercado.do,
loteriashoy.net, turifamax.com, premios.do, fvdigital.do, entre otros
agregadores. Cada sorteo se cruzó con al menos 2 fuentes cuando fue posible;
las excepciones y discrepancias resueltas están documentadas en el informe.
Desde v1.3.0, los sorteos nuevos llegan por el pipeline semiautomático:
JSON público de La Banca (labanca.do, licencia CC BY 4.0, con atribución en
`data/README.md`) cruzado con una segunda fuente, validado y publicado solo
tras revisión humana de la pull request; nunca se hace scraping de
leidsa.com.
Las fuentes son agregadores, no la web oficial de Leidsa; el resultado que
vale es siempre el oficial. 6 fechas sin sorteo (ver arriba); el Más de
2024-01-10 no pudo verificarse y queda en blanco en el CSV.

## Juego responsable

La lotería es entretenimiento, nunca una fuente de ingresos. Juega solo
dinero que puedas permitirte perder, solo si eres mayor de edad, y con un
límite fijado antes de empezar.

## Licencia

**Apache 2.0.** Ver [`LICENSE`](LICENSE).
Copyright 2026 Enmanuel / HackingByJT. Licenciado bajo la Apache License,
Version 2.0; puedes usar, copiar, modificar y distribuir este proyecto
cumpliendo las condiciones de esa licencia.
