# Changelog — LotoLeidsa Lab

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

> **Estadística histórica descriptiva, NO predicción.** Cada sorteo del
> Loto de Leidsa es independiente. Acertar los 6 números con un boleto es
> **1 en 3.838.380 (0,000026%)**, la misma probabilidad para cualquier
> boleto. Ninguna versión de este proyecto predice números ganadores.

## [1.10.0] - 2026-12-21

### Corregido

- **Premios: probabilidad de la categoría según la modalidad jugada.**
  Al comprobar un boleto con Más o Súper Más, las categorías heredadas
  de una modalidad menor (p. ej. `6` jugando con Más, o `5+1` jugando con
  Súper Más) mostraban la probabilidad de la otra modalidad, sin los
  factores de fallar el Más (× 11/12) o el Súper Más (× 14/15). Ejemplo:
  `5+1` con Súper Más es 1 en 241.915, no 1 en 225.787; `6+1` con Súper
  Más es 1 en 49.350.600, no 1 en 46.060.560. La probabilidad del patrón
  de aciertos ya era correcta; ahora también lo es la de la categoría
  alcanzada y la «siguiente».
- **CLI:** `analyze.py`, `advanced.py` y `mas_supermas.py` buscan el CSV
  más reciente de `data/` relativo a la raíz del proyecto (antes era una
  ruta fija relativa a la carpeta actual y fallaba fuera de la raíz).

### Añadido

- **Portada del último sorteo** en Inicio: bolas 3D animadas, Más y
  Súper Más, y KPIs con contador animado (sorteos, cobertura, p-valor χ²,
  combinaciones posibles).
- **Aviso de sorteos pendientes**: si ya se celebraron sorteos (mié/sáb
  8:55 p. m. hora RD) que aún no están en el dataset, la web lo dice con
  sus fechas, en lugar de presentar los datos como al día.
- **Probabilidad de ganar alguna categoría** por modalidad en Premios:
  Loto y Más 1 en 29,9 (3,343%); Súper Más 1 en 25,8 (3,880%), porque
  también paga 0/1/2 aciertos + Más + Súper Más.

### Cambiado

- **Diseño modernizado**: tipografía del sistema, tarjetas con sombra y
  aparición suave al hacer scroll, cabecera fija con desenfoque, banner
  grande solo en Inicio, tablas y botones renovados, mapa de calor y
  cuenta atrás animados. Todo respeta `prefers-reduced-motion` y la CSP
  sin estilos ni scripts inline.
- Service worker con caché `v1.10.0` para que los navegadores reciban
  el nuevo diseño.

## [1.9.0] - 2026-12-14

<!-- Esta sección sirve también como notas de la release v1.9.0 en GitHub. -->

### Resumen de la release

LotoLeidsa Lab v1.9.0 cierra el primer ciclo completo de actualización
semiautomática: el sorteo del **2026-12-12 (08, 25, 27, 28, 30, 36;
Más 6; Súper Más 12)** entró por el pipeline, se revisó en pull request
y se publicó, llevando el dataset a **302 sorteos** (2024-01-03 a
2026-12-12, 302/308 = 98,1% de cobertura). Todas las cifras se
recalcularon con 302 sorteos (χ² = 36,48, 39 gl, p = 0,586: compatible
con el azar; boleto sugerido sin cambios, [2, 3, 10, 20, 22, 35] + Más
5 + Súper Más 1, que contra el sorteo del 2026-12-12 hizo 0 aciertos).
Se añade el **historial público walk-forward del boleto sugerido**
(transparencia/backtest) y la **sincronización automática de textos**
al añadir un sorteo, y se fusionan las **actualizaciones de acciones
de Dependabot**. Historia, no predicción: cada sorteo es
independiente; 6/6 = 1 en 3.838.380 para cualquier boleto. *History,
not prediction: every draw is independent; 6/6 = 1 in 3,838,380 for
every ticket.*

- **Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/
- **Licencia:** Apache 2.0 (sin cambios).

### Añadido

- **Historial público del boleto sugerido (walk-forward)**: para cada
  sorteo evaluado, el sugerido se calcula solo con los sorteos
  anteriores (6 más frecuentes previos, desempate por el número menor;
  Más/Súper Más más frecuentes previos), empezando tras 52 sorteos
  previos, sin sesgo de selección. Con 302 sorteos: 250 evaluados,
  237 aciertos, media 0,948 por sorteo frente a 0,90 esperado por
  azar; distribución 0/1/2/3/4/5/6 = 77/117/48/8/0/0/0; Más acertado
  17 veces (esperado 20,8) y Súper Más 20 (esperado 16,7); el último
  evaluado (2026-12-12) hizo 0 aciertos. Visible en la web (pestaña
  Análisis, ES/EN, calculado en el navegador desde los datos) y en
  `api/stats.json` (`historial_sugerido`, con los últimos 20
  registros). Es transparencia/backtest, no predicción ni ventaja.
- **`tools/sync_texts.py`**: regenera automáticamente las cifras
  narrativas al añadir un sorteo. Bloques marcados `<!-- sync:… -->`
  (en `web/app.js`, `// sync:i18n-generado`) en README, skill (x2,
  idénticas), `data/README.md`, `tools/README.md`, informe
  (cabecera, conclusión, frecuencias/atrasos, tabla avanzada, tabla
  Más/Súper Más y apéndice con todos los sorteos) y `web/index.html`
  (nota Más, backtests, tabla avanzada, fórmulas observadas, con sus
  traducciones EN generadas en el diccionario i18n). Donde no caben
  marcadores (frontmatter de la skill, `plugin.json`/
  `marketplace.json`) se sustituye conteo/periodo con regex.
  `build_data.py` lo invoca al regenerar (y `fetch_latest.py` a través
  de él), de modo que el PR de actualización ya trae los textos con
  las cifras nuevas; `build_data.py --check` y `sync_texts.py --check`
  fallan si algún bloque queda desincronizado. Idempotente.
  `stats.json` gana la sección `historial_sugerido`.

### Cambiado

- **Dataset a 302 sorteos** (hasta 2026-12-12) y **todas las cifras
  recalculadas**: χ² = 36,48, p = 0,586; esperado 45,30 por número;
  calientes 22 = 62, 35 = 57, 10 = 56, 3 = 54, 2/20 = 53; fríos
  34 = 33, 16 = 34, 37 = 36, 5 = 37; backtest entrenar 2024–2025 →
  probar 2026 (99 sorteos): caliente 0,97, fría 0,91, controles 0,86
  y 1,02 (azar 0,90); tabla avanzada completa, Más (301 valores,
  p = 0,720) y Súper Más (302 valores, p = 0,108) actualizados en
  web, README, informe, skill y salidas de ejemplo
  (`tools/ejemplo-salida*.txt` regeneradas).
- **Acciones de GitHub actualizadas** fusionando las pull requests de
  Dependabot (#1–#5).
- Backtests de `analyze.py`/`advanced.py`/`mas_supermas.py`
  generalizados por año (últimas dos divisiones), para que sigan
  funcionando al crecer el dataset; `advanced.py` expone `compute()`
  reutilizable por `sync_texts.py` (salida CLI sin cambios).
- Versión 1.9.0 en plugin/marketplace y caché del service worker
  (`lotoleidsa-lab-v1.9.0`).

### Notas

- Sin cambios de honestidad: historia descriptiva, sorteos
  independientes, 6/6 = 1 en 3.838.380 para cualquier boleto; ningún
  número «caliente», «frío» o atrasado tiene ventaja. Los montos de
  premio siguen sin estar publicados en la ficha oficial de Leidsa:
  no se promete ningún monto ni se calcula valor esperado.
- Coste conocido: `build_data.py` y su `--check` ejecutan ahora el
  análisis avanzado completo (Monte Carlo) al sincronizar textos
  (~25 s).

## [1.8.0] - 2026-12-12

<!-- Esta sección sirve también como notas de la release v1.8.0 en GitHub. -->

### Resumen de la release

LotoLeidsa Lab v1.8.0 añade la pestaña **Premios** (19 formas de ganar
con probabilidad exacta y comprobador de boleto) y **endurecimiento de
seguridad** del sitio estático (CSP estricta, `security.txt`, CodeQL y
Dependabot). Precios por jugada verificados en la ficha oficial de
Leidsa (consultada el 2026-12-12): Loto RD$50, Más RD$100, Súper Más
RD$200. Los montos de premio **no** están publicados en la ficha
oficial (dividendos variables), así que no se promete ningún monto.
Historia, no predicción: cada sorteo es independiente; 6/6 = 1 en
3.838.380 para cualquier boleto. *History, not prediction: every draw
is independent; 6/6 = 1 in 3,838,380 for every ticket.*

- **Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/
- **Licencia:** Apache 2.0 (sin cambios).

### Añadido

- **Pestaña Premios (`#premios`)**: tabla de las 19 categorías
  agrupadas por modalidad (solo Loto 6/5/4/3; con Más 6+1/5+1/4+1/3+1;
  con Súper Más 6+0+1…3+0+1 y 6+1+1…0+1+1) con probabilidad exacta
  del patrón (hipergeométrica × 1/12 o 11/12 × 1/15 o 14/15) y tipo de
  premio (acumulado/premio mayor que se reparte, o dividendo variable
  con monto no publicado en la ficha oficial).
- **Comprobador de premios**: boleto + modalidad jugada, contra un
  sorteo del historial (por defecto el último) o números ganadores
  digitados; dice aciertos, categoría alcanzada o «sin premio»,
  probabilidad exacta del patrón y la categoría siguiente. Precarga
  desde `?boleto=&mas=&supermas=`, botón para usar el boleto del
  analizador y comprobación de los boletos guardados contra el último
  sorteo. Todo en el navegador, ES/EN.
- **Seguridad**: CSP por meta en `index.html` y `widget.html`
  (`script-src 'self'`, `style-src 'self'`, sin scripts/estilos
  inline: `web/boot.js`, `web/widget.css`, `web/widget.js`),
  `referrer` estricto, enlaces externos `noopener noreferrer`,
  auditoría XSS de entradas del usuario, `web/.well-known/security.txt`,
  `SECURITY.md`, workflow CodeQL (JavaScript + Python, push/PR y
  semanal) y Dependabot semanal para GitHub Actions.
- **PWA:** caché del service worker subida a `lotoleidsa-lab-v1.8.0`.

### Cambiado

- La calculadora y las fórmulas ya no «asumen» RD$50: citan los
  precios oficiales por jugada (Loto RD$50, Más RD$100, Súper Más
  RD$200, ficha oficial de Leidsa consultada el 2026-12-12); el coste
  de varios boletos sigue siendo el del boleto base.

### Sin cambios

- Los datos (301 sorteos), el análisis, el pipeline de actualización
  semiautomática y la licencia Apache 2.0. No se calcula valor
  esperado: los montos oficiales no están publicados.

## [1.7.0] - 2026-12-12

<!-- Esta sección sirve también como notas de la release v1.7.0 en GitHub. -->

### Resumen de la release

LotoLeidsa Lab v1.7.0 **reorganiza la web por pestañas con menú lateral
desplegable**, para que la página ya no sea una sola columna interminable.
Mismo contenido, mismos 301 sorteos y mismas cifras: solo cambia la
navegación. Historia, no predicción: cada sorteo es independiente;
6/6 = 1 en 3.838.380 para cualquier boleto. *History, not prediction:
every draw is independent; 6/6 = 1 in 3,838,380 for every ticket.*

- **Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/
- **Licencia:** Apache 2.0 (sin cambios).

### Cambiado

- **Navegación por pestañas (v1.7.0):** la web se organiza en 7
  pestañas — **Inicio** (resumen, cuenta atrás, último sorteo y boleto
  sugerido), **Mi boleto** (analizador, guardados/comparar y comprobar
  por fecha), **Estadísticas** (frecuencias, gráficas, detalle por
  número, pares y Más/Súper Más), **Análisis** (backtests, análisis
  avanzado y fórmulas), **Herramientas** (calculadora exacta, simulador
  Monte Carlo y widget embebible), **Sorteos** (buscar por fecha y
  todos los sorteos) y **Metodología**. Solo se muestra una pestaña a la
  vez; el aviso de honestidad y el pie quedan siempre visibles.
- **Menú lateral desplegable:** en escritorio, barra lateral que se
  colapsa a iconos (preferencia guardada en el navegador); en móvil,
  botón ☰ que abre un drawer con fondo oscurecido, cierre con ✕, fondo
  o tecla Esc. Navegación accesible por teclado (flechas/Home/End en la
  lista de pestañas) y en español e inglés.
- **Rutas por hash y enlaces profundos:** `#inicio`, `#boleto`,
  `#estadisticas`, `#analisis`, `#herramientas`, `#sorteos` y
  `#metodologia` (mismos hashes en ES y EN); atrás/adelante del
  navegador funciona, la última pestaña se recuerda, `?boleto=…` abre
  **Mi boleto** y analiza, `?numero=N` abre **Estadísticas** con el
  detalle, y las anclas antiguas (p. ej. `#analizador`, `#mas-supermas`)
  siguen llevando a su pestaña. El enlace de compartir boleto ahora
  termina en `#boleto`.
- **Sin JavaScript** todo el contenido sigue visible apilado, como
  antes (mejora progresiva).
- **PWA:** caché del service worker subida a `lotoleidsa-lab-v1.7.0`.

### Sin cambios

- Los datos (301 sorteos), el análisis, el pipeline de actualización
  semiautomática, la API/feed, el widget y la licencia Apache 2.0. La
  calculadora sigue etiquetando el coste como asumiendo RD$50 por
  boleto; verifica el precio actual.

## [1.6.0] - 2026-12-11

<!-- Esta sección sirve también como notas de la release v1.6.0 en GitHub. -->

### Resumen de la release

LotoLeidsa Lab v1.6.0 hace el proyecto **embebible, bilingüe y más fácil
de encontrar y de conversar**: un widget iframe con el último sorteo, la
web en español e inglés (ES/EN), plantillas de comunidad de GitHub con
enlace a Discussions y SEO básico (`sitemap.xml` + `robots.txt`), sobre
los mismos 301 sorteos (3 ene 2024 – 9 dic 2026). No hay cifras
estadísticas nuevas ni ninguna afirmación nueva. Historia, no
predicción: cada sorteo es independiente; 6/6 = 1 en 3.838.380 para
cualquier boleto. *History, not prediction: every draw is independent;
6/6 = 1 in 3,838,380 for every ticket.*

- **Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/
- **Widget:** https://hackingbyjt.github.io/loto-leidsa-lab/widget.html
- **Licencia:** Apache 2.0 (sin cambios).

### Añadido

- **Widget embebible (`web/widget.html`):** página independiente y
  compacta (~360×260) para iframe, con el último sorteo (6 números, Más
  y Súper Más), la fecha del próximo sorteo (miércoles/sábado, 8:55 p. m.
  hora RD, calculada en el navegador) y enlace al sitio completo.
  Parámetros `?lang=es|en` (defecto español) y `?theme=auto|light|dark`
  (defecto automático según el sistema). El aviso de honestidad es
  **fijo**: ningún parámetro lo oculta ni lo modifica, en ninguno de los
  dos idiomas. Sin recursos externos salvo `data.js`.
- **Español e inglés (ES/EN):** selector de idioma en la web y en el
  widget, con el disclaimer de honestidad en ambos idiomas y las mismas
  cifras y probabilidades exactas.
- **Comunidad GitHub:** plantillas de issues (reporte de error, propuesta
  de mejora y corrección de datos de un sorteo con fecha, números
  publicados/correctos, Más/Súper Más y fuentes, recordando que el
  resultado oficial de Leidsa prevalece), plantilla de pull request con
  checklist (disclaimer ES/EN preservado, sin afirmaciones de
  predicción, fuentes y validación de datos, tests/CI, Apache 2.0) y
  enlace a
  [Discussions](https://github.com/HackingByJT/loto-leidsa-lab/discussions)
  para dudas e ideas.
- **SEO:** `web/sitemap.xml` (inicio, widget, API JSON y feed, con
  `lastmod` = fecha del último sorteo, regenerado de forma determinista
  por `tools/build_data.py` y cubierto por `--check`) y `web/robots.txt`
  que permite todo el sitio y enlaza el sitemap. CI valida el sitemap,
  `robots.txt`, el widget y las plantillas YAML.
- **PWA:** caché del service worker subida a `lotoleidsa-lab-v1.6.0`, con
  el widget (y sitemap/robots) precargados; datos/API/feed siguen en
  stale-while-revalidate.

### Sin cambios

- Los datos (301 sorteos), el análisis, el pipeline de actualización
  semiautomática, la API/feed y la licencia Apache 2.0. La calculadora
  sigue etiquetando el coste como asumiendo RD$50 por boleto; verifica el
  precio actual.

## [1.5.0] - 2026-12-11

<!-- Esta sección sirve también como notas de la release v1.5.0 en GitHub. -->

### Resumen de la release

LotoLeidsa Lab v1.5.0 convierte la web en una **app instalable (PWA)** con
funcionamiento sin conexión y añade **gráficas y exploración por número**
sobre los mismos 301 sorteos (3 ene 2024 – 9 dic 2026), sin librerías
externas. No hay cifras estadísticas nuevas ni ninguna afirmación nueva:
las ventanas móviles y los mapas son descripción del pasado. Historia
descriptiva, no predicción: cada número tiene probabilidad 15% (6/40) en
el próximo sorteo y 6/6 sigue siendo 1 en 3.838.380 por boleto.

- **Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/
- **Licencia:** Apache 2.0 (sin cambios).

### Añadido

- **PWA instalable y offline:** `web/manifest.webmanifest` (iconos
  192/512 + maskable generados del logo del proyecto) y service worker
  `web/sw.js` con caché versionada del app shell y
  stale-while-revalidate para datos/API/feed, de modo que los sorteos
  nuevos llegan al volver la conexión. Botón «📲 Instalar app» cuando el
  navegador ofrece la instalación. En Android: Chrome → Instalar
  aplicación; en iOS: Safari → Compartir → Añadir a pantalla de inicio.
- **Mapa de calor de los 40 números** con alternancia frecuencia/atraso y
  **detalle por número** al tocarlo o con el teclado (veces, %, última
  vez, atraso, hueco medio/máximo, apariciones por año, co-ocurrencias
  principales y apariciones recientes), también enlazable con
  `?numero=N`.
- **Histograma de la suma** de los 6 números (media observada 120,8
  frente a la teórica 123) y **ventana móvil** de últimos 30/90 sorteos
  frente al histórico completo, con aviso de ruido en muestras pequeñas.
- **Mapa de pares 40×40:** veces que cada pareja salió junta frente al
  esperado por azar (5,79 por pareja; máximo 20-22 = 15, normal al mirar
  780 parejas).
- **Tema claro/oscuro:** sigue `prefers-color-scheme`, con interruptor
  persistente en el navegador y sin destello de tema incorrecto.
- **Accesibilidad:** enlace para saltar al contenido, foco visible,
  navegación por teclado en números y controles, contraste revisado en
  ambos temas, `prefers-reduced-motion` y tablas como alternativa en
  texto de cada gráfico.

### Sin cambios

- Los datos (301 sorteos), el análisis, el pipeline de actualización
  semiautomática, la API/feed y la licencia Apache 2.0. La calculadora
  sigue etiquetando el coste como asumiendo RD$50 por boleto; verifica el
  precio actual.

## [1.4.0] - 2026-12-11

<!-- Esta sección sirve también como notas de la release v1.4.0 en GitHub. -->

### Resumen de la release

LotoLeidsa Lab v1.4.0 extiende el análisis histórico completo (301 sorteos,
3 ene 2024 – 9 dic 2026) a los números extra **Más** (1–12, 300 valores;
el de 2024-01-10 sigue en blanco, nunca inventado) y **Súper Más** (1–15,
301 valores). El veredicto es el mismo que para los 6 principales: azar,
sin patrón aprovechable. Historia descriptiva, no predicción: cada Más
tiene probabilidad 1/12 (8,333%) y cada Súper Más 1/15 (6,667%) en el
próximo sorteo, y 6/6 sigue siendo 1 en 3.838.380 por boleto.

- **Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/
- **Licencia:** Apache 2.0 (sin cambios).

### Añadido

- **Análisis completo de Más y Súper Más** (`tools/mas_supermas.py`,
  salida en `tools/ejemplo-salida-mas-supermas.txt`): frecuencias,
  atrasos, chi-cuadrado (Más χ² = 8,00, p = 0,713; Súper Más χ² = 20,68,
  p = 0,110), Bonferroni (ningún número significativo; el más extremo,
  Súper Más 1, p corregido 0,173), huecos vs. geométrica, miércoles vs.
  sábado, estabilidad anual, backtests de calientes, parejas
  Más×Súper Más (máximo 6 veces, percentil Monte Carlo 74,0),
  independencia frente a la suma principal y probabilidades exactas
  combinadas (6/6+Más = 1 en 46.060.560; 6/6+Súper Más = 1 en
  57.575.700; 6/6+ambos = 1 en 690.908.400).
- **Sección web «➕ Más y Súper Más»:** tablas de frecuencia con barras,
  calientes/fríos, atrasos, veredicto chi-cuadrado y tabla de
  probabilidades exactas, todo derivado de los datos.
- **Boleto sugerido con extras:** añade el Más (5, empatado con 10 a 31
  veces) y el Súper Más (1, 31 veces) más frecuentes, con su probabilidad
  real (1/12 y 1/15): la misma que cualquier otro número.
- **Analizador con Más/Súper Más opcionales:** frecuencia y atraso de cada
  extra, combinación exacta histórica incluyendo los extras y probabilidad
  conjunta exacta. La URL compartida admite `&mas=` y `&supermas=`, y los
  boletos guardados almacenan los extras (compatibles con los guardados
  anteriores).
- **API:** `api/stats.json` gana las secciones `mas`, `supermas` y
  `probabilidades_combinadas`.

### Sin cambios

- Las cifras de los 6 números principales, el pipeline de actualización
  semiautomática, la CI y la licencia Apache 2.0. La calculadora sigue
  etiquetando el coste como asumiendo RD$50 por boleto; verifica el
  precio actual (no se afirman precios de Más/Súper Más).

## [1.3.0] - 2026-12-11

<!-- Esta sección sirve también como notas de la release v1.3.0 en GitHub. -->

### Resumen de la release

LotoLeidsa Lab v1.3.0 mantiene intacto el análisis histórico (301 sorteos,
3 ene 2024 – 9 dic 2026; χ² = 37,06, p = 0,559; número más frecuente
22 = 62 veces) y añade infraestructura para que el proyecto se mantenga
actualizado y sea más fácil de compartir y reutilizar. Sigue siendo
historia descriptiva, no predicción: 6/6 = 1 en 3.838.380 por boleto.

- **Web en vivo:** https://hackingbyjt.github.io/loto-leidsa-lab/
- **Datos públicos (JSON):**
  https://hackingbyjt.github.io/loto-leidsa-lab/api/draws.json y
  https://hackingbyjt.github.io/loto-leidsa-lab/api/stats.json
- **Feed Atom de últimos resultados:**
  https://hackingbyjt.github.io/loto-leidsa-lab/feed.xml
- **Licencia:** Apache 2.0 (sin cambios).

### Añadido

- **Cuenta atrás dinámica** en la web hasta el próximo sorteo (miércoles
  y sábados, 8:55 p. m., hora de República Dominicana), calculada en el
  navegador en vez de una fecha fija escrita a mano.
- **Actualización semiautomática de sorteos:** un workflow programado
  (`update-draws.yml`) consulta el JSON público de La Banca
  (labanca.do, datos bajo licencia CC BY 4.0, con atribución), lo cruza
  con una segunda fuente, valida el resultado (fecha miércoles/sábado,
  6 números distintos del 1 al 40, Más 1–12, Súper Más 1–15, sin
  duplicados) y abre una **pull request para revisión humana**. Nada se
  publica sin revisar. Nunca se hace scraping de leidsa.com; ante
  cualquier discrepancia, el resultado que vale es el oficial de Leidsa.
- **Herramientas de datos:** `tools/fetch_latest.py` (busca el sorteo más
  reciente, lo valida contra una segunda fuente y prepara la actualización;
  admite `--dry-run` y `--fixture`) y `tools/build_data.py` (regenera
  `web/data.js`, `web/api/draws.json`, `web/api/stats.json` y
  `web/feed.xml` desde el CSV). Ver `tools/README.md`.
- **Integración continua (CI):** workflow `ci.yml` que valida los datos,
  ejecuta las herramientas y comprueba la web en cada cambio.
- **Compartir boleto y análisis:** metadatos Open Graph para la vista
  previa al compartir, URL compartible con el boleto analizado y botón
  para copiar el análisis. Compartir un boleto no cambia su probabilidad:
  6/6 sigue siendo 1 en 3.838.380.
- **API pública estática:** `api/draws.json` (todos los sorteos) y
  `api/stats.json` (estadísticas descriptivas) servidos desde GitHub
  Pages, más un **feed Atom** (`feed.xml`) con los últimos resultados.
- **Boletos guardados:** guarda tus boletos en el navegador
  (`localStorage`, sin cuentas ni servidor), compáralos entre sí y
  comprueba cuántos aciertos habrían tenido en una fecha concreta del
  historial. Es una comprobación histórica, no una predicción.
- **Este CHANGELOG** y **badges** en el README (despliegue de GitHub
  Pages, CI, licencia Apache-2.0 y 301 sorteos).

### Cambiado

- Documentación actualizada (README, informe, skill, plugin,
  `data/README.md`, `tools/README.md`, `CONTRIBUTING.md`) con las
  funciones de v1.3.0, el pipeline de datos y la atribución a La Banca
  (CC BY 4.0) para los sorteos incorporados por la vía automática.
- La calculadora de probabilidad exacta etiqueta su coste como
  **asumiendo RD$50 por boleto; verifica el precio actual** (el precio
  del boleto no está verificado; la probabilidad 1 en 3.838.380 no
  depende del precio).

### Notas

- Sin cambios en las estadísticas publicadas: 301 sorteos, p = 0,559,
  22 = 62 veces, boleto sugerido histórico [2, 3, 10, 20, 22, 35] con la
  misma probabilidad que cualquier otro boleto.
- Los boletos guardados viven solo en tu navegador (`localStorage`);
  borrar los datos del sitio los elimina.

## [1.2.0] - 2026-12-11

### Añadido

- **Análisis estadístico avanzado** (`tools/advanced.py`): 10 pruebas
  reproducibles sobre los 301 sorteos — solapamiento entre sorteos
  consecutivos, huecos entre apariciones, miércoles vs. sábado,
  estabilidad por año, co-ocurrencia de pares, suma y pares/impares,
  Más y Súper Más, z por número con corrección de Bonferroni,
  contracción bayesiana y Monte Carlo de 10.000 periodos. Todas
  compatibles con el azar (p. ej. el 22, z = +2,72, deja de ser
  significativo tras Bonferroni: p corregido = 0,261).
- **Calculadora de probabilidad exacta** en la web
  (P = n/3.838.380 con n boletos distintos; un 90% de probabilidad de
  6/6 exigiría 3.454.542 boletos, RD$172.727.100
  asumiendo RD$50 por boleto; verifica el precio actual).
- **Simulador Monte Carlo** en el navegador (10.000 sorteos jugando el
  boleto sugerido; media esperada 0,90 aciertos por sorteo).
- **Sección de fórmulas** en la web y tabla de análisis avanzado en el
  informe (`docs/INFORME_LOTO_2024_2026.md`).

## [1.1.1] - 2026-12-11

### Cambiado

- **Licencia Apache 2.0** (elegida frente a MIT) para todo el proyecto:
  código, datos y documentación. Ver `LICENSE`.

## [1.1.0] - 2026-12-11

### Añadido

- **Dataset ampliado a 301 sorteos** (3 ene 2024 – 9 dic 2026, 98,0% de
  cobertura de las 307 fechas miércoles/sábado esperadas), cruzado con
  al menos 2 fuentes cuando fue posible. Sin sorteos inventados.
- **Boleto sugerido** en la web: los 6 números más frecuentes de la
  historia, [2, 3, 10, 20, 22, 35], más un generador de boleto al azar,
  ambos con su probabilidad real (6/6 = 0,000026%, 1 en 3.838.380).
- **Analizador de boleto** en la web: frecuencia histórica, atraso,
  suma, pares/impares, co-ocurrencias, si la combinación exacta salió
  alguna vez, mejor coincidencia histórica y tabla exacta de
  probabilidades. Sin veredicto de boleto «bueno» o «malo».
- **Banner del proyecto** y vista previa social (social preview).
- Informe ampliado 2024–2026: χ² = 37,06, p = 0,559, distribución
  compatible con el azar; backtests calientes/fríos en o por debajo del
  azar esperado (0,90 aciertos/sorteo).

### Cambiado

- La licencia pasó brevemente por una licencia restrictiva temporal
  antes de fijarse en Apache 2.0 en v1.1.1.

## [1.0.0] - 2026-12-11

### Añadido

- Versión inicial: análisis de **103 sorteos** (10 dic 2025 – 9 dic 2026)
  con informe histórico (χ² p = 0,178, compatible con el azar) y la
  conclusión de que un «90% de exactitud» en el boleto ganador es
  imposible.
- **Plataforma web estática** (`web/`, GitHub Pages): frecuencias,
  atrasos, buscador por fecha, todos los sorteos y backtests.
- **Skill para Claude Code y Codex** (`skills/loto-leidsa/SKILL.md`).
- **Plugin de Claude Code** (`.claude-plugin/`).
- **CLI reproducible** (`tools/analyze.py`, solo biblioteca estándar).
- Licencia inicial MIT (sustituida después; desde v1.1.1, Apache 2.0).

[1.3.0]: https://github.com/HackingByJT/loto-leidsa-lab/releases/tag/v1.3.0
[1.2.0]: https://github.com/HackingByJT/loto-leidsa-lab/releases/tag/v1.2.0
[1.1.1]: https://github.com/HackingByJT/loto-leidsa-lab/releases/tag/v1.1.1
[1.1.0]: https://github.com/HackingByJT/loto-leidsa-lab/releases/tag/v1.1.0
[1.0.0]: https://github.com/HackingByJT/loto-leidsa-lab/releases/tag/v1.0.0
