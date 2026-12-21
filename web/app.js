/* LotoLeidsa Lab — app.js
   Estadística histórica descriptiva, NO predicción.
   Datos en data.js (LOTO_DRAWS), generados desde el CSV real.
   Licencia Apache 2.0 (ver LICENSE). */
(function () {
  'use strict';
  var draws = (typeof LOTO_DRAWS !== 'undefined') ? LOTO_DRAWS : [];
  var total = draws.length;
  var expected = total * 6 / 40;
  var el = function (id) { return document.getElementById(id); };

  // --- v1.6.0: i18n ES/EN -------------------------------------------------
  // Enfoque gettext: la clave es el texto en español (con {marcadores} en las
  // plantillas dinámicas) y EN guarda su traducción. El español es el idioma
  // por defecto; ?lang=en|es manda sobre localStorage ('lotoleidsa.lang').
  // El texto estático de index.html se captura al cargar (nodos de texto y
  // atributos aria-label/placeholder/alt/title/content) y se restaura tal
  // cual al volver a ES; el contenido dinámico se vuelve a renderizar con t().
  // Historia, no pronóstico en ambos idiomas: 6/6 = 1 en 3.838.380 (ES) /
  // 1 in 3,838,380 (EN), igual para cualquier boleto.
  var LANG_KEY = 'lotoleidsa.lang';
  function langParam() {
    try {
      var search = (typeof location !== 'undefined' && location.search) || '';
      if (typeof URLSearchParams !== 'undefined')
        return new URLSearchParams(search).get('lang');
      var m = /[?&]lang=([^&]*)/.exec(search);
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  }
  function initialLang() {
    var q = langParam();
    if (q === 'en' || q === 'es') {
      try { localStorage.setItem(LANG_KEY, q); } catch (e) {}
      return q;
    }
    try {
      var stored = localStorage.getItem(LANG_KEY);
      if (stored === 'en' || stored === 'es') return stored;
    } catch (e) {}
    return 'es';
  }
  var currentLang = initialLang();
  var EN = {
  " (6 números + {extras})": " (6 numbers + {extras})",
  " (empatado con {nums})": " (tied with {nums})",
  " (la combinación exacta{extras} nunca salió completa en el dataset)": " (the exact combination{extras} never came up in full in the dataset)",
  " (la combinación exacta{extras} salió el {fechas})": " (the exact combination{extras} came up on {fechas})",
  " (sin dato el {fechas})": " (no data on {fechas})",
  " con ese Más/Súper Más": " with that Más/Súper Más",
  " con {extras}": " with {extras}",
  "% de valores": "% of values",
  "% sorteos": "% of draws",
  "(1 en 3.838.380) · 5/6 = 0,005315% · 4/6 = 0,219% · 3/6 = 3,118% · al menos 3 = 3,343% · aciertos esperados: 0,90 por sorteo. Es la misma tabla para el boleto sugerido, el de azar y el tuyo.": "(1 in 3,838,380) · 5/6 = 0.005315% · 4/6 = 0.219% · 3/6 = 3.118% · at least 3 = 3.343% · expected matches: 0.90 per draw. It is the same table for the suggested ticket, the random one, and yours.",
  "({nums} — 6/6 = 0,000026%, igual que cualquier boleto)": "({nums} — 6/6 = 0.000026%, the same as any ticket)",
  "({veces} veces)": "({veces} times)",
  "). Hacer el análisis más preciso": "). Making the analysis more precise",
  "). Sin sorteo en el dataset:": "). No draw in the dataset:",
  "); chi-cuadrado de uniformidad con 11 y 14 grados de libertad, respectivamente (ver": "); chi-square uniformity test with 11 and 14 degrees of freedom, respectively (see",
  ", calculada desde los sorteos del dataset.": ", computed from the draws in the dataset.",
  ", como referencia histórica.": ", as a historical reference.",
  ", igual para cualquier boleto. El 90% de exactitud es imposible.": ", the same for any ticket. 90% accuracy is impossible.",
  ". Cada sorteo es independiente. Ningún número ni boleto tiene más probabilidad en el próximo sorteo por haber salido mucho o poco antes. Acertar los 6 números con un boleto es": ". Each draw is independent. No number or ticket is more likely in the next draw for having come up often or rarely before. Matching all 6 numbers with one ticket is",
  ". No hay fórmula que mejore eso: solo comprar más combinaciones.": ". No formula improves on that: only buying more combinations does.",
  "0,000026%": "0.000026%",
  "0,87": "0.87",
  "0,89": "0.89",
  "0,90": "0.90",
  "0,92": "0.92",
  "0,94": "0.94",
  "1 en 3.838.380 (0,000026%)": "1 in 3,838,380 (0.000026%)",
  "1 en {den} (1/{den})": "1 in {den} (1/{den})",
  "1,01": "1.01",
  "1,07": "1.07",
  "1.919.190": "1,919,190",
  "3.454.542": "3,454,542",
  "38.384": "38,384",
  "383.838": "383,838",
  "46.060.560": "46,060,560",
  "57.575.700": "57,575,700",
  "690.908.400": "690,908,400",
  ": cada sorteo es independiente y 6/6 = 0,000026% para cualquier boleto.": ": each draw is independent and 6/6 = 0.000026% for any ticket.",
  "; todos tienen 6/6 = 1 en 3.838.380 y 0,90 aciertos esperados por sorteo. No hay ranking de «calidad».": "; they all have 6/6 = 1 in 3,838,380 and 0.90 expected matches per draw. There is no “quality” ranking.",
  "<li class=\"small\">Todavía no has guardado ningún boleto.</li>": "<li class=\"small\">You have not saved any ticket yet.</li>",
  "<li><strong>Aciertos esperados por sorteo:</strong> 0,90</li>": "<li><strong>Expected matches per draw:</strong> 0.90</li>",
  "<li><strong>Co-ocurrencias de tus pares</strong> (veces que salieron juntos en {total} sorteos): {pairs}</li>": "<li><strong>Your pairs' co-occurrences</strong> (times they came up together in {total} draws): {pairs}</li>",
  "<li><strong>Combinación exacta{extras}:</strong> {result}</li>": "<li><strong>Exact combination{extras}:</strong> {result}</li>",
  "<li><strong>Los 6 números sin Más/Súper Más:</strong> salieron el {fechas}.</li>": "<li><strong>The 6 numbers without Más/Súper Más:</strong> came up on {fechas}.</li>",
  "<li><strong>Mejor coincidencia histórica:</strong> {best} aciertos. Sorteos pasados con 3 aciertos: {h3}, con 4: {h4}, con 5: {h5}, con 6: {h6}.</li>": "<li><strong>Best historical match:</strong> {best} matches. Past draws with 3 matches: {h3}, with 4: {h4}, with 5: {h5}, with 6: {h6}.</li>",
  "<li><strong>Pares/impares:</strong> {pares} pares, {impares} impares</li>": "<li><strong>Even/odd:</strong> {pares} even, {impares} odd</li>",
  "<li><strong>Suma:</strong> {suma} (media histórica por sorteo: {media}; esperada por azar: 123,0)</li>": "<li><strong>Sum:</strong> {suma} (historical mean per draw: {media}; expected by chance: 123.0)</li>",
  "<li><strong>{label} {valor}:</strong> salió {veces} veces en {valores} valores ({pct}%; esperado por azar: {esperado} veces), última vez el {ultima}, atraso de {atraso} sorteo(s). Probabilidad exacta de acertarlo: 1 en {den} ({prob}), la misma que cualquier {label}.</li>": "<li><strong>{label} {valor}:</strong> came up {veces} times in {valores} values ({pct}%; expected by chance: {esperado} times), last time on {ultima}, overdue by {atraso} draw(s). Exact probability of matching it: 1 in {den} ({prob}), the same as any {label}.</li>",
  "<li><strong>{label}:</strong> tu {mine} vs. {drawn} del sorteo — <strong>{result}</strong> (probabilidad exacta de acertarlo: 1 en {den}, igual que cualquier {label}).</li>": "<li><strong>{label}:</strong> your {mine} vs. {drawn} in the draw — <strong>{result}</strong> (exact probability of matching it: 1 in {den}, the same as any {label}).</li>",
  "<li><strong>{label}:</strong> tu {mine} — sin dato en ese sorteo del dataset, no se puede comprobar.</li>": "<li><strong>{label}:</strong> your {mine} — no data for that draw in the dataset, cannot be checked.</li>",
  "<p class=\"small\"><strong>Apariciones recientes:</strong> {fechas}. Historia descriptiva, no predicción.</p>": "<p class=\"small\"><strong>Recent appearances:</strong> {fechas}. Descriptive history, not a prediction.</p>",
  "<p class=\"small\">El almacenamiento local no está disponible en este navegador (p. ej. modo privado), así que no se pueden guardar boletos.</p>": "<p class=\"small\">Local storage is not available in this browser (e.g. private mode), so tickets cannot be saved.</p>",
  "<p class=\"small\">Historia, no pronóstico: ese resultado pasado no cambia tu probabilidad en el próximo sorteo (6/6 = 1 en 3.838.380, igual que cualquier boleto).</p>": "<p class=\"small\">History, not a forecast: that past result does not change your probability in the next draw (6/6 = 1 in 3,838,380, the same as any ticket).</p>",
  "<p class=\"small\">Selecciona un número en el mapa o en la tabla de frecuencia para ver su detalle histórico.</p>": "<p class=\"small\">Select a number in the map or in the frequency table to see its historical detail.</p>",
  "<p class=\"small\">Si añades Más y/o Súper Más arriba, aquí verás también su probabilidad conjunta exacta (6/6+Más = 1 en 46.060.560; 6/6+Súper Más = 1 en 57.575.700; 6/6+ambos = 1 en 690.908.400).</p>": "<p class=\"small\">If you add Más and/or Súper Más above, you will also see their exact joint probability here (6/6+Más = 1 in 46,060,560; 6/6+Súper Más = 1 in 57,575,700; 6/6+both = 1 in 690,908,400).</p>",
  "<p class=\"small\">Todos tienen la misma probabilidad exacta: 6/6 = 1 en 3.838.380; cualquier Más vale 1/12 y cualquier Súper Más 1/15. Las diferencias de la tabla son solo historia.</p>": "<p class=\"small\">They all have the same exact probability: 6/6 = 1 in 3,838,380; every Más is 1/12 and every Súper Más 1/15. The differences in the table are only history.</p>",
  "<p class=\"small\">⚠️ Historia, no pronóstico: esta probabilidad es idéntica para cualquier boleto. Que tus números hayan salido mucho o poco antes no cambia su probabilidad en el próximo sorteo (6/6 = 0,000026%).</p>": "<p class=\"small\">⚠️ History, not a forecast: this probability is identical for any ticket. Your numbers having come up often or rarely before does not change their probability in the next draw (6/6 = 0.000026%).</p>",
  "<p class=\"small\">⚠️ Simulación del azar, no predicción: cualquier otro boleto daría la misma distribución. Pegar los 6 sigue siendo 0,000026% por sorteo.</p>": "<p class=\"small\">⚠️ Simulation of chance, not a prediction: any other ticket would give the same distribution. Matching all 6 is still 0.000026% per draw.</p>",
  "<p><strong>Probabilidad conjunta exacta de 6/6 + {extras}:</strong> 1 en {den} ({pct}), igual para cualquier combinación. {both}</p>": "<p><strong>Exact joint probability of 6/6 + {extras}:</strong> 1 in {den} ({pct}), the same for any combination. {both}</p>",
  "<span><strong>Atraso:</strong> {atraso} sorteos</span>": "<span><strong>Overdue:</strong> {atraso} draws</span>",
  "<span><strong>Hueco medio/máx:</strong> {medio} / {max} sorteos</span>": "<span><strong>Mean/max gap:</strong> {medio} / {max} draws</span>",
  "<span><strong>Por año:</strong> {years}</span>": "<span><strong>By year:</strong> {years}</span>",
  "<span><strong>Probabilidad próximo sorteo:</strong> 15% (6/40), igual que cualquier número</span>": "<span><strong>Next-draw probability:</strong> 15% (6/40), the same as any number</span>",
  "<span><strong>Veces:</strong> {veces} ({pct}% de los sorteos; esperado {esperado})</span>": "<span><strong>Times:</strong> {veces} ({pct}% of draws; expected {esperado})</span>",
  "<span><strong>Última vez:</strong> {ultima}</span>": "<span><strong>Last time:</strong> {ultima}</span>",
  "<strong>Al menos 3 aciertos</strong>": "<strong>At least 3 matches</strong>",
  "<strong>Al menos 3</strong>": "<strong>At least 3</strong>",
  "<strong>Más y Súper Más más frecuentes (descriptivo):</strong>": "<strong>Most frequent Más and Súper Más (descriptive):</strong>",
  "<strong>Suele salir junto a:</strong> {list}.": "<strong>Often comes up with:</strong> {list}.",
  "<strong>{n}</strong> — {veces} veces ({pct}% de los sorteos)": "<strong>{n}</strong> — {veces} times ({pct}% of draws)",
  "<strong>{valores} valores</strong> registrados{missing}. Esperado por azar: <strong>{esperado} veces</strong> por número ({pct}% de los valores). Más frecuente(s): <strong>{hot}</strong>. Menos frecuente(s): <strong>{cold}</strong>. Chi-cuadrado de uniformidad: <strong>χ² = {chi2}, {df} gl, p = {p}</strong> — {verdict} Cualquier {label} tiene la misma probabilidad en el próximo sorteo.": "<strong>{valores} values</strong> recorded{missing}. Expected by chance: <strong>{esperado} times</strong> per number ({pct}% of values). Most frequent: <strong>{hot}</strong>. Least frequent: <strong>{cold}</strong>. Chi-square uniformity test: <strong>χ² = {chi2}, {df} df, p = {p}</strong> — {verdict} Every {label} has the same probability in the next draw.",
  "Acertar Más y Súper Más": "Matching Más and Súper Más",
  "Acertar ambos (Más y Súper Más, sin contar los 6): 1 en 180 (0,556%). ": "Matching both (Más and Súper Más, not counting the 6): 1 in 180 (0.556%). ",
  "Acertar el Más": "Matching the Más",
  "Acertar el Súper Más": "Matching the Súper Más",
  "Acierto": "Match",
  "Aciertos": "Matches",
  "Aciertos esperados por boleto:": "Expected matches per ticket:",
  "Aciertos esperados/sorteo": "Expected matches/draw",
  "Al mirar 40 números, que uno destaque así es esperable por azar. No es significativo.": "When looking at 40 numbers, one standing out like this is expected by chance. It is not significant.",
  "Analizar mi boleto": "Analyze my ticket",
  "Atraso": "Overdue",
  "Atraso (sorteos)": "Overdue (draws)",
  "Barra": "Bar",
  "Boleto cargado desde el enlace y analizado abajo. Historia, no pronóstico: 6/6 = 1 en 3.838.380.": "Ticket loaded from the link and analyzed below. History, not a forecast: 6/6 = 1 in 3,838,380.",
  "Boleto jugado: <strong>{nums}</strong> en {n} sorteos simulados.": "Ticket played: <strong>{nums}</strong> in {n} simulated draws.",
  "Boleto {n}": "Ticket {n}",
  "Boleto «{name}» borrado.": "Ticket “{name}” deleted.",
  "Boleto «{name}» cargado y analizado arriba.": "Ticket “{name}” loaded and analyzed above.",
  "Boleto: {nums}{extras}": "Ticket: {nums}{extras}",
  "Boletos distintos": "Distinct tickets",
  "Borrar": "Delete",
  "Borrar el boleto guardado {name}": "Delete saved ticket {name}",
  "Buscar": "Search",
  "C(40,6) = 40!/(6!·34!) = 3.838.380.": "C(40,6) = 40!/(6!·34!) = 3,838,380.",
  "Cada número debe ser un entero entre 1 y 40.": "Each number must be a whole number between 1 and 40.",
  "Calculando…": "Calculating…",
  "Calcular": "Calculate",
  "Caliente": "Hot",
  "Calientes (top 5)": "Hot (top 5)",
  "Cargar": "Load",
  "Cargar y analizar el boleto {name}": "Load and analyze ticket {name}",
  "Chi-cuadrado de uniformidad:": "Chi-square uniformity test:",
  "Color más intenso = más frecuente en la historia. ": "More intense color = more frequent in history. ",
  "Color más intenso = más frecuente en la historia. La tabla de frecuencia de arriba es la alternativa en texto de este gráfico.": "More intense color = more frequent in history. The frequency table above is the text alternative for this chart.",
  "Color más intenso = más sorteos sin salir (atraso histórico). ": "More intense color = more draws without coming up (historical overdue gap). ",
  "Combinaciones posibles:": "Possible combinations:",
  "Combinadas con los 6 números:": "Combined with the 6 numbers:",
  "Comparación descriptiva (sin ranking: ninguno tiene más probabilidad)": "Descriptive comparison (no ranking: none is more likely)",
  "Compartir boleto": "Share ticket",
  "Compatible con el azar.": "Consistent with chance.",
  "Compatible con el azar: un sorteo no “hereda” números del anterior.": "Consistent with chance: a draw does not “inherit” numbers from the previous one.",
  "Comprobar": "Check",
  "Con": "With",
  "Con <strong>{n}</strong> boleto(s) distinto(s): probabilidad de pegar los 6 = <strong>{pct}</strong> (1 en {unoEn}), costo <strong>RD${costo}</strong>. Es la misma probabilidad por boleto para cualquier combinación: solo sube comprando más combinaciones distintas. (Boleto base de RD$50; con Más RD$100 y con Súper Más RD$200 por jugada, ficha oficial de Leidsa.)": "With <strong>{n}</strong> distinct ticket(s): probability of matching all 6 = <strong>{pct}</strong> (1 in {unoEn}), cost <strong>RD${costo}</strong>. It is the same probability per ticket for any combination: it only goes up by buying more distinct combinations. (RD$50 base ticket; with Más RD$100 and with Súper Más RD$200 per play, Leidsa's official game page.)",
  "Con Más y/o Súper Más, el denominador exacto crece: 6/6+Más = 1 en 46.060.560, 6/6+Súper Más = 1 en 57.575.700 y 6/6+ambos = 1 en 690.908.400 (ver": "With Más and/or Súper Más, the exact denominator grows: 6/6+Más = 1 in 46,060,560, 6/6+Súper Más = 1 in 57,575,700, and 6/6+both = 1 in 690,908,400 (see",
  "Contracción bayesiana": "Bayesian shrinkage",
  "Copia el texto del cuadro que se abrió.": "Copy the text from the box that opened.",
  "Copia este texto:": "Copy this text:",
  "Copiar análisis": "Copy analysis",
  "Copiar código del widget": "Copy widget code",
  "Corrección de Bonferroni:": "Bonferroni correction:",
  "Costo": "Cost",
  "Código HTML del widget embebible": "HTML code for the embeddable widget",
  "Código para copiar:": "Code to copy:",
  "Código y datos en GitHub — HackingByJT/loto-leidsa-lab": "Code and data on GitHub — HackingByJT/loto-leidsa-lab",
  "Datos JSON (api/draws.json)": "JSON data (api/draws.json)",
  "Datos reconstruidos sorteo por sorteo desde agregadores públicos (elnumerodehoy.com, deultimominuto.com, elboletoganador.com, loterianacional.com.do, lotodatard.com, entre otros), cruzados con al menos 2 fuentes cuando fue posible. El resultado que vale es siempre el oficial de Leidsa. Informe completo en el repositorio:": "Data reconstructed draw by draw from public aggregators (elnumerodehoy.com, deultimominuto.com, elboletoganador.com, loterianacional.com.do, lotodatard.com, among others), cross-checked with at least 2 sources where possible. The result that counts is always Leidsa's official one. Full report in the repository:",
  "Desviación": "Deviation",
  "Detalle histórico del número {n}": "Historical detail for number {n}",
  "Diferencia": "Difference",
  "Déjalos vacíos si no juegas Más/Súper Más. Cualquier valor tiene la misma probabilidad: Más 1/12 y Súper Más 1/15.": "Leave them empty if you don't play Más/Súper Más. Every value has the same probability: Más 1/12 and Súper Más 1/15.",
  "Ej.: Mi boleto": "E.g.: My ticket",
  "Ejemplo: 10, 35, 22, 29, 14, 2": "Example: 10, 35, 22, 29, 14, 2",
  "El boleto del enlace no es válido: deben ser 6 números distintos entre 1 y 40.": "The ticket in the link is not valid: it must be 6 distinct numbers between 1 and 40.",
  "El enlace no es válido: {error}": "The link is not valid: {error}",
  "El par más repetido es normal cuando hay 780 pares posibles.": "The most repeated pair is normal when there are 780 possible pairs.",
  "El {label} debe ser un entero entre 1 y {max} (o déjalo vacío).": "The {label} must be a whole number between 1 and {max} (or leave it empty).",
  "En ventana": "In window",
  "Entrenar con el pasado, probar en el futuro. Azar esperado:": "Train on the past, test on the future. Expected by chance:",
  "Esperado por azar: {esperado} veces por pareja (780 parejas). La más repetida es {a}-{b} con {veces} veces (marcada en rojo), normal al mirar tantas parejas. Ninguna pareja tiene ventaja en el próximo sorteo.": "Expected by chance: {esperado} times per pair (780 pairs). The most repeated is {a}-{b} with {veces} times (outlined in red), normal when looking at so many pairs. No pair has an advantage in the next draw.",
  "Estabilidad por año": "Year-to-year stability",
  "Estadística histórica descriptiva del Loto de Leidsa. Boleto sugerido con probabilidad real y analizador de boleto. Historia, no pronóstico: 6/6 = 1 en 3.838.380 para cualquier boleto.": "Descriptive historical statistics for the Leidsa Loto. Suggested ticket with its real probability and a ticket analyzer. History, not a forecast: 6/6 = 1 in 3,838,380 for any ticket.",
  "Estadísticas JSON (api/stats.json)": "JSON statistics (api/stats.json)",
  "Esto es estadística histórica descriptiva,": "This is descriptive historical statistics,",
  "Fecha": "Date",
  "Fecha (miércoles o sábado):": "Date (Wednesday or Saturday):",
  "Fecha del sorteo contra el que comprobar el boleto": "Date of the draw to check the ticket against",
  "Fecha del sorteo:": "Draw date:",
  "Feed RSS (feed.xml)": "RSS feed (feed.xml)",
  "Frecuencia": "Frequency",
  "Frecuencia de cada número (1–40)": "Frequency of each number (1–40)",
  "Frecuencia esperada de Más/Súper Más:": "Expected Más/Súper Más frequency:",
  "Frecuencia esperada por número:": "Expected frequency per number:",
  "Frecuencia media histórica": "Mean historical frequency",
  "Frecuencia por número (esperado: {expected})": "Frequency by number (expected: {expected})",
  "Fría": "Cold",
  "Fríos (top 5)": "Cold (top 5)",
  "Generar un boleto al azar": "Generate a random ticket",
  "Gráfico de barras de frecuencia por número": "Bar chart of frequency by number",
  "Guardar boleto actual": "Save current ticket",
  "Histograma de la suma de los 6 números": "Histogram of the sum of the 6 numbers",
  "Histograma de la suma de los 6 números en {total} sorteos; media observada {media}, media teórica 123": "Histogram of the sum of the 6 numbers in {total} draws; observed mean {media}, theoretical mean 123",
  "Historia descriptiva del": "Descriptive history of the",
  "Historia, no pronóstico. Estadística histórica descriptiva del Loto de Leidsa: ningún boleto tiene ventaja y 6/6 = 1 en 3.838.380 para cualquier boleto.": "History, not a forecast. Descriptive historical statistics for the Leidsa Loto: no ticket has an advantage and 6/6 = 1 in 3,838,380 for any ticket.",
  "Historia, no pronóstico: el pasado no cambia la probabilidad del próximo sorteo.": "History, not a forecast: the past does not change the next draw's probability.",
  "Histórico": "History",
  "Hueco medio entre apariciones:": "Mean gap between appearances:",
  "Huecos entre apariciones": "Gaps between appearances",
  "Interpretación": "Interpretation",
  "Introduce exactamente 6 números.": "Enter exactly 6 numbers.",
  "Introduce tus 6 números (1–40, sin repetir) y mira su historia en": "Enter your 6 numbers (1–40, no repeats) and see their history across",
  "Introduce un entero entre 1 y 3.838.380 boletos distintos.": "Enter a whole number between 1 and 3,838,380 distinct tickets.",
  "Juego responsable:": "Responsible play:",
  "La estimación se acerca al 15% teórico; elegir el máximo sesga al alza.": "The estimate moves toward the theoretical 15%; picking the maximum biases it upward.",
  "La tabla de frecuencia de arriba es la alternativa en texto de este gráfico. Ni la frecuencia ni el atraso cambian la probabilidad del próximo sorteo (15% por número).": "The frequency table above is the text alternative for this chart. Neither frequency nor overdue gap changes the next draw's probability (15% per number).",
  "Lo caliente un año no se mantiene caliente al siguiente.": "What is hot one year does not stay hot the next.",
  "Los 6 números deben ser distintos, sin repetir.": "The 6 numbers must be distinct, with no repeats.",
  "Los 6 números más frecuentes de": "The 6 most frequent numbers from",
  "Los atrasos siguen la geométrica del azar. Estar atrasado no acerca la salida.": "Overdue gaps follow the geometric distribution of chance. Being overdue does not bring a number closer to coming up.",
  "LotoLeidsa Lab © 2026 Enmanuel / HackingByJT · Estadística histórica descriptiva, no pronóstico: 6/6 = 1 en 3.838.380 para cualquier boleto.": "LotoLeidsa Lab © 2026 Enmanuel / HackingByJT · Descriptive historical statistics, not a forecast: 6/6 = 1 in 3,838,380 for any ticket.",
  "LotoLeidsa Lab — Análisis histórico honesto del Loto de Leidsa": "LotoLeidsa Lab — Honest historical analysis of the Leidsa Loto",
  "LotoLeidsa Lab — Análisis histórico honesto del Loto de Leidsa, historia, no pronóstico": "LotoLeidsa Lab — Honest historical analysis of the Leidsa Loto, history, not a forecast",
  "LotoLeidsa Lab — análisis histórico de mi boleto": "LotoLeidsa Lab — historical analysis of my ticket",
  "LotoLeidsa Lab — último sorteo del Loto de Leidsa (historia, no pronóstico)": "LotoLeidsa Lab — latest Leidsa Loto draw (history, not a forecast)",
  "Mapa de calor de los 40 números": "Heat map of the 40 numbers",
  "Mapa de calor de pares: veces que cada pareja de números salió junta. Esperado por azar {esperado} por pareja; máximo {a}-{b} con {veces} veces": "Pair heat map: times each pair of numbers came up together. Expected by chance {esperado} per pair; maximum {a}-{b} with {veces} times",
  "Mapa de calor: cada celda es un número del 1 al 40; actívala para ver su detalle": "Heat map: each cell is a number from 1 to 40; activate it to see its detail",
  "Mapa de pares (qué números salen juntos)": "Pair map (which numbers come up together)",
  "Media observada: {media} frente a 123,0 teórica en {total} sorteos. La forma es la campana esperada por azar; una suma «típica» no tiene más probabilidad de ganar.": "Observed mean: {media} vs. 123.0 theoretical in {total} draws. The shape is the bell curve expected by chance; a “typical” sum is no more likely to win.",
  "Media: <strong>{media} aciertos/sorteo</strong> (esperado por azar: 0,900) · Máximo: <strong>{max}</strong> · Al menos 3 aciertos: <strong>{pct}</strong> (teórico: 3,343%).": "Mean: <strong>{media} matches/draw</strong> (expected by chance: 0.900) · Maximum: <strong>{max}</strong> · At least 3 matches: <strong>{pct}</strong> (theoretical: 3.343%).",
  "Mejor coincidencia histórica": "Best historical match",
  "Mejor coincidencia histórica: {best} aciertos en {total} sorteos{exact}": "Best historical match: {best} matches in {total} draws{exact}",
  "Menos frecuente(s). Es solo una descripción del pasado: estar «caliente», «frío» o atrasado no cambia la probabilidad del próximo sorteo.": "Least frequent. This is only a description of the past: being “hot”, “cold”, or overdue does not change the next draw's probability.",
  "Metodología y limitaciones": "Methodology and limitations",
  "Misma probabilidad exacta que el sugerido.": "Exactly the same probability as the suggested one.",
  "Modo del mapa de calor": "Heat map mode",
  "Muestra el último sorteo del Loto de Leidsa en tu sitio web o blog pegando este código donde quieras que aparezca. El widget incluye siempre, fijo y sin opción de quitarlo, el aviso de honestidad: es historia, no pronóstico, y 6/6 = 1 en 3.838.380 para cualquier boleto.": "Show the latest Leidsa Loto draw on your website or blog by pasting this code where you want it to appear. The widget always includes, fixed with no option to remove it, the honesty disclaimer: this is history, not a forecast, and 6/6 = 1 in 3,838,380 for any ticket.",
  "Más (1–12)": "Más (1–12)",
  "Más (1–12) y Súper Más (1–15)": "Más (1–12) and Súper Más (1–15)",
  "Más (opcional, 1–12):": "Más (optional, 1–12):",
  "Más frecuente(s) en la historia ·": "Most frequent in history ·",
  "Más opcional, de 1 a 12": "Optional Más, from 1 to 12",
  "Más por debajo de su histórico (últimos {n})": "Most below their history (last {n})",
  "Más por encima de su histórico (últimos {n})": "Most above their history (last {n})",
  "Más y Súper Más": "Más and Súper Más",
  "Más y Súper Más más frecuentes: calculando…": "Most frequent Más and Súper Más: calculating…",
  "Más y Súper Más:": "Más and Súper Más:",
  "NO una predicción": "NOT a prediction",
  "Nada extremo: periodos puramente aleatorios producen lo mismo o más.": "Nothing extreme: purely random periods produce the same or more.",
  "No es una predicción:": "This is not a prediction:",
  "No hay sorteo registrado el {fecha} en este dataset{rango}": "There is no draw recorded on {fecha} in this dataset{rango}",
  "No se pudo copiar automáticamente en este navegador.": "Could not copy automatically in this browser.",
  "No tienen más probabilidad que cualquier otro boleto.": "They are no more likely than any other ticket.",
  "Nombre": "Name",
  "Nombre para guardar el boleto": "Name for saving the ticket",
  "Nombre:": "Name:",
  "Nota: el aviso de «historia, no pronóstico» va fijo dentro del widget y forma parte del código embebido; no se puede desactivar. Ningún boleto tiene ventaja: todas las combinaciones tienen la misma probabilidad (6/6 = 1 en 3.838.380).": "Note: the “history, not a forecast” disclaimer is fixed inside the widget and is part of the embedded code; it cannot be turned off. No ticket has an advantage: every combination has the same probability (6/6 = 1 in 3,838,380).",
  "Número": "Number",
  "Número 1": "Number 1",
  "Número 2": "Number 2",
  "Número 3": "Number 3",
  "Número 4": "Number 4",
  "Número 5": "Number 5",
  "Número 6": "Number 6",
  "Número de boletos distintos:": "Number of distinct tickets:",
  "Número {n}: {label}. Ver detalle": "Number {n}: {label}. View detail",
  "Números": "Numbers",
  "P = n / 3.838.380. Para 90%: n = 0,90 × 3.838.380 = 3.454.542 boletos × RD$50 = RD$172.727.100 (boleto base; con Más la jugada es RD$100 y con Súper Más RD$200, según la ficha oficial de Leidsa consultada el 2026-12-12).": "P = n / 3,838,380. For 90%: n = 0.90 × 3,838,380 = 3,454,542 tickets × RD$50 = RD$172,727,100 (base ticket; with Más a play is RD$100 and with Súper Más RD$200, according to Leidsa's official game page checked on 2026-12-12).",
  "P(6/6+Más) = 1/(3.838.380 × 12) = 1 en": "P(6/6+Más) = 1/(3,838,380 × 12) = 1 in",
  "P(Más) = 1/12 = 8,333% · P(Súper Más) = 1/15 = 6,667% · P(ambos) = 1/12 × 1/15 = 1/180 = 0,556%, igual para cualquier valor elegido.": "P(Más) = 1/12 = 8.333% · P(Súper Más) = 1/15 = 6.667% · P(both) = 1/12 × 1/15 = 1/180 = 0.556%, the same for any chosen value.",
  "P(k) = C(6,k)·C(34,6−k) / C(40,6). Para k = 6: 1/3.838.380 = 0,000026%.": "P(k) = C(6,k)·C(34,6−k) / C(40,6). For k = 6: 1/3,838,380 = 0.000026%.",
  "Par {a}-{b}: {veces} veces (esperado {esperado})": "Pair {a}-{b}: {veces} times (expected {esperado})",
  "Pares": "Even",
  "Pares que salen juntos": "Pairs that come up together",
  "Periodo:": "Period:",
  "Porcentaje": "Percentage",
  "Preferencias de la aplicación": "App preferences",
  "Probabilidad": "Probability",
  "Probabilidad con n boletos distintos:": "Probability with n distinct tickets:",
  "Probabilidad conjunta exacta de 6/6 + {extras}: 1 en {den} ({pct}), igual para cualquier combinación.": "Exact joint probability of 6/6 + {extras}: 1 in {den} ({pct}), the same for any combination.",
  "Probabilidad de 6/6": "Probability of 6/6",
  "Probabilidad de k aciertos (hipergeométrica):": "Probability of k matches (hypergeometric):",
  "Probabilidad de éxito de cualquier boleto": "Success probability of any ticket",
  "Probabilidad exacta": "Exact probability",
  "Probabilidad exacta de 6/6: 1 en 3.838.380 (0,000026%), igual que cualquier boleto.": "Exact probability of 6/6: 1 in 3,838,380 (0.000026%), the same as any ticket.",
  "Probabilidad exacta de tu boleto en el próximo sorteo": "Exact probability of your ticket in the next draw",
  "Probabilidades exactas (iguales para cualquier número)": "Exact probabilities (the same for any number)",
  "Prueba": "Test",
  "Próximo sorteo: calculando…": "Next draw: calculating…",
  "Próximo sorteo: {fecha}, 8:55 p. m. (hora de Rep. Dom.) — faltan {dias} día(s), {horas} h, {mins} min, {segs} s.": "Next draw: {fecha}, 8:55 p.m. (Dominican Republic time) — {dias} day(s), {horas} h, {mins} min, {segs} s to go.",
  "Que un número haya salido más no significa que saldrá más en el próximo sorteo.": "A number having come up more does not mean it will come up more in the next draw.",
  "RD$1.919.200": "RD$1,919,200",
  "RD$172.727.100": "RD$172,727,100",
  "RD$19.191.900": "RD$19,191,900",
  "RD$95.959.500": "RD$95,959,500",
  "Resultado": "Result",
  "Resumen del periodo": "Period summary",
  "Saltar al contenido": "Skip to content",
  "Se guardan solo en este navegador (localStorage), en el orden en que los añadas. La comparación es descriptiva:": "They are saved only in this browser (localStorage), in the order you add them. The comparison is descriptive:",
  "Selecciona un número en el mapa o en la tabla de frecuencia para ver su detalle histórico.": "Select a number in the map or in the frequency table to see its historical detail.",
  "Simula 10.000 sorteos aleatorios y juega el boleto sugerido [": "Simulates 10,000 random draws and plays the suggested ticket [",
  "Simular 10.000 sorteos": "Simulate 10,000 draws",
  "Sin diferencia significativa entre días.": "No significant difference between days.",
  "Solapamiento entre sorteos consecutivos": "Overlap between consecutive draws",
  "Solapamiento esperado entre sorteos consecutivos:": "Expected overlap between consecutive draws:",
  "Sorteos:": "Draws:",
  "Suma": "Sum",
  "Suma de los 6 números (rangos de 10)": "Sum of the 6 numbers (ranges of 10)",
  "Suma y pares/impares": "Sum and even/odd",
  "Suma {desde}–{hasta}: {veces} sorteos": "Sum {desde}–{hasta}: {veces} draws",
  "Suma: {suma} · Pares: {pares}, impares: {impares}": "Sum: {suma} · Even: {pares}, odd: {impares}",
  "Súper Más (1–15)": "Súper Más (1–15)",
  "Súper Más (opcional, 1–15):": "Súper Más (optional, 1–15):",
  "Súper Más opcional, de 1 a 15": "Optional Súper Más, from 1 to 15",
  "Tamaño de la ventana móvil": "Rolling window size",
  "También compatibles con el azar.": "Also consistent with chance.",
  "Todos los sorteos (": "All draws (",
  "Tu boleto ({nums}{extras}) habría tenido <strong>{hits} acierto(s)</strong>{list}.": "Your ticket ({nums}{extras}) would have had <strong>{hits} match(es)</strong>{list}.",
  "Tu boleto: {nums}{extras}": "Your ticket: {nums}{extras}",
  "Usa los 6 números de arriba (y el Más/Súper Más opcionales, si los pusiste) y una fecha del dataset. Es historia: acertar en el pasado no cambia la probabilidad futura (6/6 = 1 en 3.838.380).": "Uses the 6 numbers above (and the optional Más/Súper Más, if you entered them) and a date from the dataset. This is history: matching in the past does not change future probability (6/6 = 1 in 3,838,380).",
  "Veces": "Times",
  "Veces en {total} sorteos": "Times in {total} draws",
  "Ventana móvil: últimos sorteos vs. histórico completo": "Rolling window: latest draws vs. full history",
  "Ver detalle del número {n}": "View detail for number {n}",
  "Veredicto:": "Verdict:",
  "Visualizaciones descriptivas de la historia registrada. Toca o pulsa Enter en cualquier número para ver su detalle. Que un número se vea «caliente», «frío» o atrasado": "Descriptive visualizations of the recorded history. Tap or press Enter on any number to see its detail. A number looking “hot”, “cold”, or overdue",
  "] en todos. Sirve para ver cómo se comporta el azar: la media debe rondar 0,90 aciertos por sorteo y pegar 6 es 0,000026% por sorteo, igual que con cualquier boleto.": "] in all of them. It shows how chance behaves: the mean should be around 0.90 matches per draw and matching 6 is 0.000026% per draw, the same as with any ticket.",
  "acierto ✅": "match ✅",
  "aciertos/sorteo.": "matches/draw.",
  "boletos distintos, la probabilidad de pegar los 6 con al menos uno es exactamente": "distinct tickets, the probability of matching all 6 with at least one is exactly",
  "calculando…": "calculating…",
  "compatible con el azar (p &gt; 0,05); no hay patrón aprovechable.": "consistent with chance (p &gt; 0.05); there is no exploitable pattern.",
  "de": "of",
  "de cobertura": "coverage",
  "en el próximo sorteo cualquier valor del Más tiene exactamente la misma probabilidad (1/12 = 8,333%) y cualquier valor del Súper Más también (1/15 = 6,667%), haya salido mucho, poco o nada antes.": "in the next draw every Más value has exactly the same probability (1/12 = 8.333%) and so does every Súper Más value (1/15 = 6.667%), whether it came up often, rarely, or never before.",
  "en el próximo sorteo: cada número sale con probabilidad 6/40 = 15%.": "in the next draw: each number comes up with probability 6/40 = 15%.",
  "esperado {expected}": "expected {expected}",
  "fechas esperadas (": "expected dates (",
  "la lotería es entretenimiento, nunca una fuente de ingresos. Juega solo dinero que puedas permitirte perder y solo si eres mayor de edad.": "the lottery is entertainment, never a source of income. Only play money you can afford to lose, and only if you are of legal age.",
  "media teórica 123": "theoretical mean 123",
  "n / 3.838.380": "n / 3,838,380",
  "ninguna": "none",
  "ninguna prueba encuentra un patrón aprovechable. La precisión está en medir bien el azar, no en predecirlo.": "no test finds an exploitable pattern. The precision is in measuring chance well, not in predicting it.",
  "ningún boleto guardado tiene más probabilidad que otro": "no saved ticket is more likely than another",
  "no cambia su probabilidad": "does not change its probability",
  "no hace el próximo sorteo más predecible": "does not make the next draw more predictable",
  "nunca salió completa{extras} en los {total} sorteos del dataset": "never came up in full{extras} in the {total} draws in the dataset",
  "por debajo de 0,05; aun así no convierte el pasado en predicción.": "below 0.05; even so, it does not turn the past into a prediction.",
  "salió {count} vez/veces en el dataset: el {fechas}": "came up {count} time(s) in the dataset: on {fechas}",
  "sin acierto": "no match",
  "sorteos × 6/40 =": "draws × 6/40 =",
  "sorteos. Es un análisis histórico, no un veredicto: tu boleto tiene exactamente la misma probabilidad que cualquier otro (6/6 = 0,000026%).": "draws. This is a historical analysis, not a verdict: your ticket has exactly the same probability as any other (6/6 = 0.000026%).",
  "valores ÷ 12 para el Más y valores ÷ 15 para el Súper Más (": "values ÷ 12 for Más and values ÷ 15 for Súper Más (",
  "veces (15% de los sorteos).": "times (15% of draws).",
  "y el": "and the",
  "{atraso} sorteos sin salir": "{atraso} draws without coming up",
  "{a} a {b}": "{a} to {b}",
  "{chi} (p calculado con la gamma incompleta regularizada)": "{chi} (p computed with the regularized incomplete gamma function)",
  "{diff} pp": "{diff} pp",
  "{freq} veces": "{freq} times",
  "{h} aciertos": "{h} matches",
  "{label} {valor}: {veces} veces en {valores} valores ({pct}%), última vez {ultima}, atraso {atraso} sorteo(s); probabilidad exacta 1 en {den} ({prob}), igual que cualquier {label}.": "{label} {valor}: {veces} times in {valores} values ({pct}%), last time {ultima}, overdue {atraso} draw(s); exact probability 1 in {den} ({prob}), the same as any {label}.",
  "{mas} ÷ 12 = {masEsp} y {supermas} ÷ 15 = {supEsp}": "{mas} ÷ 12 = {masEsp} and {supermas} ÷ 15 = {supEsp}",
  "{n} ({veces} veces)": "{n} ({veces} times)",
  "{total} × 0,15 = {expected} veces": "{total} × 0.15 = {expected} times",
  "{valor} ({veces} veces, atraso {atraso})": "{valor} ({veces} times, overdue {atraso})",
  "{veces} veces": "{veces} times",
  "{veces} veces en {valores} valores{tie} — probabilidad exacta 1/12 = 8,333%, la misma que cualquier Más": "{veces} times in {valores} values{tie} — exact probability 1/12 = 8.333%, the same as any Más",
  "{veces} veces en {valores} valores{tie} — probabilidad exacta 1/15 = 6,667%, la misma que cualquier Súper Más. Ser el más frecuente en la historia no da ninguna ventaja.": "{veces} times in {valores} values{tie} — exact probability 1/15 = 6.667%, the same as any Súper Más. Being the most frequent in history gives no advantage.",
  "· Licencia": "· License",
  "· Licencia Apache 2.0.": "· Apache 2.0 license.",
  "· P(6/6+Súper Más) = 1/(3.838.380 × 15) = 1 en": "· P(6/6+Súper Más) = 1/(3,838,380 × 15) = 1 in",
  "· P(6/6+ambos) = 1/(3.838.380 × 180) = 1 en": "· P(6/6+both) = 1/(3,838,380 × 180) = 1 in",
  "Última vez": "Last time",
  "Último sorteo del dataset: calculando…": "Latest draw in the dataset: calculating…",
  "Último sorteo del dataset: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.": "Latest draw in the dataset: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.",
  "Últimos 30": "Last 30",
  "Últimos 90": "Last 90",
  "χ² = 45,08; p permutación = 0,082": "χ² = 45.08; permutation p = 0.082",
  "χ² = {chi2}, {df} gl, p = {p}": "χ² = {chi2}, {df} df, p = {p}",
  "χ² = Σ (observado − esperado)² / esperado =": "χ² = Σ (observed − expected)² / expected =",
  "— compatible con el azar. Al ampliar desde 2024 no apareció ningún patrón.": "— consistent with chance. Expanding back to 2024 revealed no pattern.",
  "∑ Fórmulas usadas (con los números puestos)": "∑ Formulas used (with the numbers plugged in)",
  "☀️ Tema claro": "☀️ Light theme",
  "⚠️ Con 30 o 90 sorteos el ruido es grande: diferencias así aparecen por puro azar. Es descripción del pasado reciente, no una señal; la probabilidad futura de cada número sigue siendo 15%.": "⚠️ With 30 or 90 draws the noise is large: differences like these appear by pure chance. This describes the recent past, it is not a signal; each number's future probability is still 15%.",
  "⚠️ El almacenamiento local no está disponible (p. ej. modo privado); no se pudo guardar.": "⚠️ Local storage is not available (e.g. private mode); could not save.",
  "⚠️ Historia, no pronóstico.": "⚠️ History, not a forecast.",
  "⚠️ Historia, no pronóstico: estas fórmulas calculan probabilidades exactas del azar; ninguna convierte el pasado en predicción.": "⚠️ History, not a forecast: these formulas compute exact probabilities of chance; none of them turns the past into a prediction.",
  "⚠️ Historia, no pronóstico: estas probabilidades son idénticas para cualquier Más y cualquier Súper Más que elijas. Ningún valor tiene ventaja por su frecuencia o su atraso históricos.": "⚠️ History, not a forecast: these probabilities are identical for any Más and any Súper Más you pick. No value has an advantage because of its historical frequency or overdue gap.",
  "⚠️ Introduce primero un boleto válido de 6 números distintos (1–40).": "⚠️ First enter a valid ticket of 6 distinct numbers (1–40).",
  "⚠️ No hay sorteo registrado el {fecha} en este dataset.": "⚠️ There is no draw recorded on {fecha} in this dataset.",
  "⚠️ No se pudo borrar (almacenamiento no disponible).": "⚠️ Could not delete (storage unavailable).",
  "⚠️ No se pudo guardar (almacenamiento no disponible o lleno).": "⚠️ Could not save (storage unavailable or full).",
  "⚠️ Ya tienes {max} boletos guardados; borra alguno primero.": "⚠️ You already have {max} saved tickets; delete one first.",
  "⚠️ {error} Completa el boleto antes de compartirlo.": "⚠️ {error} Complete the ticket before sharing it.",
  "⚠️ {error} Completa el boleto antes de comprobarlo.": "⚠️ {error} Complete the ticket before checking it.",
  "⚠️ {error} Completa el boleto antes de guardarlo.": "⚠️ {error} Complete the ticket before saving it.",
  "✅ Análisis copiado en texto plano.": "✅ Analysis copied as plain text.",
  "✅ Código del widget copiado: pégalo en tu sitio. El aviso de historia, no pronóstico va fijo dentro del widget.": "✅ Widget code copied: paste it into your site. The history, not a forecast disclaimer is fixed inside the widget.",
  "✅ Enlace copiado: quien lo abra verá este boleto analizado. Misma probabilidad que cualquier boleto.": "✅ Link copied: whoever opens it will see this ticket analyzed. Same probability as any ticket.",
  "✅ Guardado «{name}» en este navegador. Recuerda: misma probabilidad que cualquier boleto (6/6 = 1 en 3.838.380).": "✅ Saved “{name}” in this browser. Remember: same probability as any ticket (6/6 = 1 in 3,838,380).",
  "➕ Más y Súper Más": "➕ Más and Súper Más",
  "🌙 Tema oscuro": "🌙 Dark theme",
  "🎟️ Boleto sugerido (con su probabilidad real)": "🎟️ Suggested ticket (with its real probability)",
  "🎲 Simulador Monte Carlo (simulación del azar, no predicción)": "🎲 Monte Carlo simulator (simulation of chance, not a prediction)",
  "💾 Guardar y comparar tus boletos": "💾 Save and compare your tickets",
  "📅 Comprobar el boleto actual contra un sorteo": "📅 Check the current ticket against a draw",
  "📊 Gráficas y exploración por número": "📊 Charts and per-number exploration",
  "📐 Análisis avanzado: ¿alguna fórmula encuentra un patrón?": "📐 Advanced analysis: does any formula find a pattern?",
  "📲 Instalar app": "📲 Install app",
  "🔎 Buscar un sorteo por fecha": "🔎 Look up a draw by date",
  "🔥 Más frecuentes / ❄️ Menos frecuentes": "🔥 Most frequent / ❄️ Least frequent",
  "🔬 Analiza tu boleto": "🔬 Analyze your ticket",
  "🧩 Widget embebible": "🧩 Embeddable widget",
  "🧪 Backtests: ¿servía jugar a los calientes?": "🧪 Backtests: did playing the hot numbers work?",
  "🧮 Calculadora de probabilidad exacta": "🧮 Exact probability calculator",
  "Inicio": "Home",
  "Mi boleto": "My ticket",
  "Estadísticas": "Statistics",
  "Análisis": "Analysis",
  "Herramientas": "Tools",
  "Sorteos": "Draws",
  "Metodología": "Methodology",
  "Menú": "Menu",
  "Navegación principal": "Main navigation",
  "Secciones": "Sections",
  "Contraer menú lateral": "Collapse side menu",
  "Expandir menú lateral": "Expand side menu",
  "Abrir menú": "Open menu",
  "Cerrar menú": "Close menu",
  "⚠️ Historia, no pronóstico: 6/6 = 1 en 3.838.380 para cualquier boleto.": "⚠️ History, not a forecast: 6/6 = 1 in 3,838,380 for any ticket.",
  "Premios": "Prizes",
  "🏆 Categorías de premio y probabilidad exacta": "🏆 Prize categories and exact probability",
  "Precios por jugada según la ficha oficial de Leidsa (consultada el 2026-12-12): Loto RD$50, Más RD$100 y Súper Más RD$200. Se gana con 6, 5, 4 o 3 aciertos de los 40 números; el Más y el Súper Más añaden las formas de ganar de la tabla.": "Prices per play according to Leidsa's official game page (checked on 2026-12-12): Loto RD$50, Más RD$100 and Súper Más RD$200. You win with 6, 5, 4 or 3 matches out of the 40 numbers; Más and Súper Más add the winning forms in the table.",
  "Los montos de premio no están publicados en la ficha oficial y los dividendos de 3 y 4 aciertos son variables según el sorteo, así que aquí no se promete ningún monto: verifica el monto vigente con Leidsa en el punto de venta o en los resultados oficiales. La probabilidad de cada categoría es exacta y es la misma para cualquier boleto.": "Prize amounts are not published on the official game page and the dividends for 3 and 4 matches vary by draw, so no amount is promised here: check the current amount with Leidsa at the point of sale or in the official results. Each category's probability is exact and the same for any ticket.",
  "Ficha oficial del Loto de Leidsa (leidsa.com)": "Official Leidsa Loto game page (leidsa.com)",
  "La probabilidad de cada fila es la del patrón exacto de aciertos (por ejemplo, 3+0+1 significa exactamente 3 números, sin acertar el Más y acertando el Súper Más). Historia, no pronóstico: ninguna categoría es más probable por lo que salió antes.": "Each row's probability is for the exact match pattern (for example, 3+0+1 means exactly 3 numbers, missing the Más and matching the Súper Más). History, not a forecast: no category is more likely because of what came up before.",
  "🎫 Comprobar si mi boleto ganó": "🎫 Check whether my ticket won",
  "Digita tu boleto, elige la modalidad que jugaste y el sorteo, y te decimos qué categoría de premio alcanzaste. Todo se calcula en tu navegador; ningún dato sale de aquí.": "Enter your ticket, choose the modality you played and the draw, and we will tell you which prize category you reached. Everything is computed in your browser; no data leaves it.",
  "Modalidad jugada:": "Modality played:",
  "Modalidad jugada": "Modality played",
  "Solo Loto (RD$50)": "Loto only (RD$50)",
  "Con Más (RD$100)": "With Más (RD$100)",
  "Con Súper Más (RD$200)": "With Súper Más (RD$200)",
  "Usar mi boleto del analizador": "Use my ticket from the analyzer",
  "Tu Más (1–12):": "Your Más (1–12):",
  "Tu Más, de 1 a 12": "Your Más, from 1 to 12",
  "Tu Súper Más (1–15):": "Your Súper Más (1–15):",
  "Tu Súper Más, de 1 a 15": "Your Súper Más, from 1 to 15",
  "Origen de los números ganadores": "Source of the winning numbers",
  "Sorteo del historial": "Draw from the history",
  "Digitar números ganadores": "Enter winning numbers",
  "Fecha del sorteo:": "Draw date:",
  "Fecha del sorteo contra el que comprobar el premio": "Draw date to check the prize against",
  "Números ganadores del sorteo:": "Winning numbers of the draw:",
  "Más ganador (1–12):": "Winning Más (1–12):",
  "Más ganador, de 1 a 12": "Winning Más, from 1 to 12",
  "Súper Más ganador (1–15):": "Winning Súper Más (1–15):",
  "Súper Más ganador, de 1 a 15": "Winning Súper Más, from 1 to 15",
  "Comprobar premio": "Check prize",
  "💾 Tus boletos guardados contra el último sorteo": "💾 Your saved tickets against the latest draw",
  "La modalidad de cada boleto guardado se deduce de sus extras: con Súper Más se comprueba como Súper Más, solo con Más como Más y sin extras como solo Loto.": "Each saved ticket's modality is inferred from its extras: with Súper Más it is checked as Súper Más, with only Más as Más, and with no extras as Loto only.",
  "Precios por jugada según la ficha oficial de Leidsa (consultada el 2026-12-12): Loto RD$50, Más RD$100, Súper Más RD$200. Los costos de esta calculadora usan el boleto base de RD$50.": "Prices per play according to Leidsa's official game page (checked on 2026-12-12): Loto RD$50, Más RD$100, Súper Más RD$200. This calculator's costs use the RD$50 base ticket.",
  "). El costo de arriba es del boleto base (solo Loto, RD$50 por jugada); con Más la jugada cuesta RD$100 y con Súper Más RD$200, según la ficha oficial de Leidsa (consultada el 2026-12-12).": "). The cost above is for the base ticket (Loto only, RD$50 per play); with Más a play costs RD$100 and with Súper Más RD$200, according to Leidsa's official game page (checked on 2026-12-12).",
  "¿Cuántos boletos para una probabilidad dada? (boleto base de RD$50, ficha oficial de Leidsa)": "How many tickets for a given probability? (RD$50 base ticket, Leidsa's official game page)",
  "P = n / 3.838.380. Para 90%: n = 0,90 × 3.838.380 = 3.454.542 boletos × RD$50 = RD$172.727.100 (boleto base; con Más la jugada es RD$100 y con Súper Más RD$200, según la ficha oficial de Leidsa consultada el 2026-12-12).": "P = n / 3,838,380. For 90%: n = 0.90 × 3,838,380 = 3,454,542 tickets × RD$50 = RD$172,727,100 (base ticket; with Más a play is RD$100 and with Súper Más RD$200, according to Leidsa's official game page checked on 2026-12-12).",
  "Con <strong>{n}</strong> boleto(s) distinto(s): probabilidad de pegar los 6 = <strong>{pct}</strong> (1 en {unoEn}), costo <strong>RD${costo}</strong>. Es la misma probabilidad por boleto para cualquier combinación: solo sube comprando más combinaciones distintas. (Boleto base de RD$50; con Más RD$100 y con Súper Más RD$200 por jugada, ficha oficial de Leidsa.)": "With <strong>{n}</strong> distinct ticket(s): probability of matching all 6 = <strong>{pct}</strong> (1 in {unoEn}), cost <strong>RD${costo}</strong>. It is the same probability per ticket for any combination: it only goes up by buying more distinct combinations. (RD$50 base ticket; with Más RD$100 and with Súper Más RD$200 per play, Leidsa's official game page.)",
  "Solo Loto — RD$50 por jugada": "Loto only — RD$50 per play",
  "Con Más — RD$100 por jugada": "With Más — RD$100 per play",
  "Con Súper Más — RD$200 por jugada": "With Súper Más — RD$200 per play",
  "Categoría": "Category",
  "Probabilidad exacta": "Exact probability",
  "Tipo de premio": "Prize type",
  "Acumulado que se reparte entre los boletos con 6 aciertos": "Jackpot split among tickets with 6 matches",
  "Premio mayor del Más, que se reparte entre los boletos con 6+1": "Más top prize, split among tickets with 6+1",
  "Premio mayor del Súper Más, que se reparte entre los boletos con 6+1+1": "Súper Más top prize, split among tickets with 6+1+1",
  "Dividendo variable según el sorteo; monto no publicado en la ficha oficial, verifica el vigente con Leidsa": "Variable dividend depending on the draw; amount not published on the official game page, check the current one with Leidsa",
  "{h} números": "{h} numbers",
  "{h} números + Más": "{h} numbers + Más",
  "{h} números + Súper Más (sin el Más)": "{h} numbers + Súper Más (without the Más)",
  "{h} números + Más + Súper Más": "{h} numbers + Más + Súper Más",
  "1 en {den}": "1 in {den}",
  "Sin premio": "No prize",
  "sin premio": "no prize",
  "🏆 ¡Categoría de premio alcanzada: {categoria}!": "🏆 Prize category reached: {categoria}!",
  "Sin premio en esta modalidad.": "No prize in this modality.",
  "Aciertos: {hits} de 6 números{mas}{supermas}.": "Matches: {hits} of 6 numbers{mas}{supermas}.",
  " · Más {resultado}": " · Más {resultado}",
  " · Súper Más {resultado}": " · Súper Más {resultado}",
  "acertado ✅": "matched ✅",
  "sin acertar": "missed",
  "Probabilidad exacta de este patrón de aciertos: 1 en {den} ({pct}), igual para cualquier boleto.": "Exact probability of this match pattern: 1 in {den} ({pct}), the same for any ticket.",
  "⏳ Hay 1 sorteo celebrado que aún no está en el dataset ({fechas}). Las cifras se actualizan cuando se revisa y añade; consulta el resultado oficial en Leidsa.": "⏳ 1 draw has already taken place but is not in the dataset yet ({fechas}). Figures update once it is reviewed and added; check the official result with Leidsa.",
  "⏳ Hay {n} sorteos celebrados que aún no están en el dataset ({fechas}). Las cifras se actualizan cuando se revisan y añaden; consulta el resultado oficial en Leidsa.": "⏳ {n} draws have already taken place but are not in the dataset yet ({fechas}). Figures update once they are reviewed and added; check the official result with Leidsa.",
  "Números del último sorteo: {nums} · Más {mas} · Súper Más {supermas}": "Numbers of the latest draw: {nums} · Más {mas} · Súper Más {supermas}",
  "Último sorteo del dataset": "Latest draw in the dataset",
  "sorteos analizados": "draws analyzed",
  "cobertura de fechas": "date coverage",
  "p-valor χ² (azar si > 0,05)": "χ² p-value (chance if > 0.05)",
  "combinaciones posibles (6/6)": "possible combinations (6/6)",
  "Probabilidad de ganar alguna categoría por jugada: <strong>1 en {den}</strong> ({pct}).": "Probability of winning any category per play: <strong>1 in {den}</strong> ({pct}).",
  "La categoría siguiente habría sido {categoria} (1 en {den}).": "The next category up would have been {categoria} (1 in {den}).",
  "La categoría de premio más baja en tu modalidad es {categoria} (1 en {den}).": "The lowest prize category in your modality is {categoria} (1 in {den}).",
  "Es la categoría más alta de tu modalidad.": "It is the highest category in your modality.",
  "Recuerda: los montos no están publicados en la ficha oficial; verifica el monto vigente y cobra solo por los canales oficiales de Leidsa.": "Remember: amounts are not published on the official game page; check the current amount and claim only through Leidsa's official channels.",
  "Sorteo comprobado: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.": "Draw checked: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.",
  "Números ganadores digitados: {nums} · Más {mas} · Súper Más {supermas}.": "Winning numbers entered: {nums} · Más {mas} · Súper Más {supermas}.",
  "Para la modalidad con Más debes digitar tu Más (1–12).": "For the Más modality you must enter your Más (1–12).",
  "Para la modalidad con Súper Más debes digitar tu Más (1–12) y tu Súper Más (1–15).": "For the Súper Más modality you must enter your Más (1–12) and your Súper Más (1–15).",
  "Digita también el Más ganador (1–12).": "Also enter the winning Más (1–12).",
  "Digita también el Más ganador (1–12) y el Súper Más ganador (1–15).": "Also enter the winning Más (1–12) and winning Súper Más (1–15).",
  "Ese sorteo no tiene Más registrado en el dataset, así que no se puede comprobar la modalidad con Más/Súper Más; elige otra fecha o digita los números ganadores.": "That draw has no Más recorded in the dataset, so the Más/Súper Más modality cannot be checked; choose another date or enter the winning numbers.",
  "Los números ganadores deben ser 6 enteros distintos entre 1 y 40.": "The winning numbers must be 6 distinct integers between 1 and 40.",
  "Último sorteo: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.": "Latest draw: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.",
  "Todavía no has guardado ningún boleto. Guárdalos en la pestaña Mi boleto.": "You have not saved any ticket yet. Save them in the My ticket tab.",
  "Modalidad": "Modality",
  "Aciertos": "Matches",
  "Resultado": "Result",
  "solo Loto": "Loto only",
  "con Más": "with Más",
  "con Súper Más": "with Súper Más",
  "Boleto del analizador copiado aquí. Elige la modalidad y comprueba.": "Ticket from the analyzer copied here. Choose the modality and check.",
  "Completa primero tu boleto en el analizador (6 números distintos del 1 al 40).": "First complete your ticket in the analyzer (6 distinct numbers from 1 to 40).",
  "Número 1 de tu boleto": "Number 1 of your ticket",
  "Número ganador 1": "Winning number 1",
  "Número 2 de tu boleto": "Number 2 of your ticket",
  "Número ganador 2": "Winning number 2",
  "Número 3 de tu boleto": "Number 3 of your ticket",
  "Número ganador 3": "Winning number 3",
  "Número 4 de tu boleto": "Number 4 of your ticket",
  "Número ganador 4": "Winning number 4",
  "Número 5 de tu boleto": "Number 5 of your ticket",
  "Número ganador 5": "Winning number 5",
  "Número 6 de tu boleto": "Number 6 of your ticket",
  "Número ganador 6": "Winning number 6",
  "📜 Historial del boleto sugerido (transparencia, no predicción)": "📜 Suggested-ticket history (transparency, not prediction)",
  "Historial público": "Public",
  "walk-forward": "walk-forward",
  ": para cada sorteo evaluado, el boleto sugerido se calcula": " history: for each evaluated draw, the suggested ticket is computed",
  "solo con los sorteos anteriores": "using only the previous draws",
  "(los 6 números más frecuentes hasta ese momento, desempate por el número menor; Más y Súper Más más frecuentes previos), empezando tras 52 sorteos previos. Así se ve, sin sesgo de selección, cómo le habría ido al sugerido en el pasado. Es un backtest de transparencia,": "(the 6 most frequent numbers up to that point, ties broken by the smaller number; most frequent previous Más and Súper Más), starting after 52 previous draws. This shows, without selection bias, how the suggested ticket would have done in the past. It is a transparency backtest,",
  "no una predicción ni una ventaja": "not a prediction or an advantage",
  ": cada sorteo es independiente y 6/6 = 1 en 3.838.380 (0,000026%) para cualquier boleto.": ": each draw is independent and 6/6 = 1 in 3,838,380 (0.000026%) for any ticket.",
  "Distribución de aciertos del sugerido frente a lo esperado por azar": "Distribution of suggested-ticket matches vs. chance expectation",
  "Aciertos": "Matches",
  "Veces": "Times",
  "Esperado por azar": "Expected by chance",
  "Últimos 20 sorteos evaluados": "Last 20 evaluated draws",
  "Últimos 20 registros del historial walk-forward del boleto sugerido": "Last 20 records of the suggested ticket's walk-forward history",
  "Fecha": "Date",
  "Sugerido (solo pasado)": "Suggested (past only)",
  "Ganador": "Winner",
  "⚠️ Historia, no pronóstico: que la media pasada quede por encima o por debajo de 0,90 es ruido del azar; no cambia la probabilidad del próximo sorteo. Datos también en": "⚠️ History, not prediction: whether the past mean lands above or below 0.90 is chance noise; it does not change the next draw's probability. Data also in",
  "(<code>historial_sugerido</code>).": "(<code>historial_sugerido</code>).",
  "<strong>{evaluados} sorteos evaluados</strong> ({desde} a {hasta}; sugerido calculado solo con sorteos anteriores, desde {minimo} previos): <strong>{total} aciertos</strong> en total, media <strong>{media}</strong> por sorteo frente a 0,90 esperado por azar. Más acertado {mas} veces (esperado por azar {masEsp}; 1/12) y Súper Más {supermas} veces (esperado {supEsp}; 1/15). Es transparencia/backtest, no predicción: 6/6 = 1 en 3.838.380 para cualquier boleto.": "<strong>{evaluados} draws evaluated</strong> ({desde} to {hasta}; suggested ticket computed only from previous draws, starting after {minimo} previous draws): <strong>{total} matches</strong> in total, mean <strong>{media}</strong> per draw vs. 0.90 expected by chance. Más matched {mas} times (chance expectation {masEsp}; 1/12) and Súper Más {supermas} times (expected {supEsp}; 1/15). This is transparency/backtest, not prediction: 6/6 = 1 in 3,838,380 for any ticket.",
  "{sugerido} + Más {sugMas} + Súper Más {sugSuper}": "{sugerido} + Más {sugMas} + Súper Más {sugSuper}",
  "{ganador} + Más {mas} + Súper Más {supermas}": "{ganador} + Más {mas} + Súper Más {supermas}",
  "✓ acierta": "✓ match",
  "✗ no": "✗ miss",
  // sync:i18n-generado
  // Entradas generadas por tools/sync_texts.py para los textos
  // con cifras de web/index.html (bloques sync). No editar.
  "). Hacer el análisis más preciso": "). Making the analysis more precise",
  "0,76": "0.76",
  "0,85": "0.85",
  "0,89": "0.89",
  "0,90": "0.90",
  "0,94": "0.94",
  "0,97": "0.97",
  "1,02": "1.02",
  "1,07": "1.07",
  "1/p con p = 6/40 = 0,15 → 6,67 sorteos (observado: 6,54).": "1/p with p = 6/40 = 0.15 → 6.67 draws (observed: 6.54).",
  "22: 20,5% observado → 19,1% con prior hacia 15%; 34: 10,9% → 11,9%": "22: 20.5% observed → 19.1% with a prior toward 15%; 34: 10.9% → 11.9%",
  "6 × 6/40 = 0,90 números (observado: 0,848).": "6 × 6/40 = 0.90 numbers (observed: 0.848).",
  "Al mirar 40 números, que uno destaque así es esperable por azar. No es significativo.": "When looking at 40 numbers, one standing out like this is expected by chance. It is not significant.",
  "Análisis avanzado calculado sobre 303 sorteos hasta 2026-12-16; se regenera automáticamente al ampliar el dataset (tools/sync_texts.py).": "Advanced analysis computed over 303 draws through 2026-12-16; it is regenerated automatically when the dataset grows (tools/sync_texts.py).",
  "Backtests calculados sobre 303 sorteos hasta 2026-12-16; se regeneran automáticamente al ampliar el dataset (tools/sync_texts.py).": "Backtests computed over 303 draws through 2026-12-16; they are regenerated automatically when the dataset grows (tools/sync_texts.py).",
  "Caliente": "Hot",
  "Compatible con el azar.": "Consistent with chance.",
  "Compatible con el azar: un sorteo no “hereda” números del anterior.": "Consistent with chance: a draw does not “inherit” numbers from the previous one.",
  "Contracción bayesiana": "Bayesian shrinkage",
  "Control 1–6": "Control 1–6",
  "Control 5,10,…,30": "Control 5,10,…,30",
  "Corrección de Bonferroni:": "Bonferroni correction:",
  "Diez pruebas estadísticas sobre los 303 sorteos (reproducibles con": "Ten statistical tests over the 303 draws (reproducible with",
  "El máximo en cualquier estrategia o control fue 4 aciertos. Jugar a los calientes no supera de forma consistente al azar esperado (0,90).": "The maximum for any strategy or control was 4 matches. Playing the hot numbers does not consistently beat the expected chance level (0.90).",
  "El número más caliente (22 = 62)": "The hottest number (22 = 62)",
  "El par más repetido es normal cuando hay 780 pares posibles.": "The most repeated pair is normal when there are 780 possible pairs.",
  "Entrenar 2024 (103) → probar 2025 (100)": "Train 2024 (103) → test 2025 (100)",
  "Entrenar 2024–2025 (203) → probar 2026 (100)": "Train 2024–2025 (203) → test 2026 (100)",
  "Esperado 5,83 por par; máximo 20-22 = 15 (percentil Monte Carlo 76,5)": "Expected 5.83 per pair; maximum 20-22 = 15 (Monte Carlo percentile 76.5)",
  "Estabilidad por año": "Year-to-year stability",
  "Fría": "Cold",
  "Hueco medio entre apariciones:": "Mean gap between appearances:",
  "Huecos entre apariciones": "Gaps between appearances",
  "Interpretación": "Interpretation",
  "La estimación se acerca al 15% teórico; elegir el máximo sesga al alza.": "The estimate moves toward the theoretical 15%; picking the maximum biases it upward.",
  "Lo caliente un año no se mantiene caliente al siguiente.": "What is hot one year does not stay hot the next.",
  "Los atrasos siguen la geométrica del azar. Estar atrasado no acerca la salida.": "Overdue gaps follow the geometric distribution of chance. Being overdue does not bring a number closer to coming up.",
  "Media 0,848 (esperada 0,900); χ² p = 0,285": "Mean 0.848 (expected 0.900); χ² p = 0.285",
  "Media 6,54 sorteos (esperada 6,67); KS p ≈ 0,383; χ² p = 0,439": "Mean 6.54 draws (expected 6.67); KS p ≈ 0.383; χ² p = 0.439",
  "Miércoles (150) vs. sábado (153)": "Wednesday (150) vs. Saturday (153)",
  "Monte Carlo (10.000 periodos de 303 sorteos)": "Monte Carlo (10,000 periods of 303 draws)",
  "Más (1–12) y Súper Más (1–15)": "Más (1–12) and Súper Más (1–15)",
  "Nada extremo: periodos puramente aleatorios producen lo mismo o más.": "Nothing extreme: purely random periods produce the same or more.",
  "No hay patrón predictivo, ni con 303 sorteos.": "There is no predictive pattern, not even with 303 draws.",
  "Nota de datos: falta el Más del sorteo del 2024-01-10 en el dataset, así que el Más tiene 302 valores registrados y el Súper Más 303. Los porcentajes y el valor esperado de cada tabla usan esos totales.": "Data note: the Más for the 2024-01-10 draw is missing from the dataset, so Más has 302 recorded values and Súper Más 303. Each table's percentages and expected value use those totals.",
  "Pares que salen juntos": "Pairs that come up together",
  "Prueba": "Test",
  "Resultado": "Result",
  "Sin diferencia significativa entre días.": "No significant difference between days.",
  "Solapamiento entre sorteos consecutivos": "Overlap between consecutive draws",
  "Solapamiento esperado entre sorteos consecutivos:": "Expected overlap between consecutive draws:",
  "Suma media 120,9 (esperada 123,0; p = 0,174); pares χ² p = 0,384": "Mean sum 120.9 (expected 123.0; p = 0.174); even count χ² p = 0.384",
  "Suma y pares/impares": "Sum and even/odd",
  "También compatibles con el azar.": "Also consistent with chance.",
  "al probar 40 números, el umbral es p < 0,05/40 = 0,00125. El 22 tiene p = 0,0078: no lo supera.": "when testing 40 numbers, the threshold is p < 0.05/40 = 0.00125. Number 22 has p = 0.0078: it does not pass it.",
  "cada sorteo es independiente y 6/6 = 0,000026% para cualquier boleto.": "each draw is independent and 6/6 = 0.000026% for any ticket.",
  "no hace el próximo sorteo más predecible": "does not make the next draw more predictable",
  "z = +2,66; p = 0,0078, pero Bonferroni (40 números) p = 0,310": "z = +2.66; p = 0.0078, but Bonferroni (40 numbers) p = 0.310",
  "χ² = 45,37; p permutación = 0,087": "χ² = 45.37; permutation p = 0.087",
  "χ² observado en percentil 64,6; frecuencia máxima 62 en percentil 84,2; backtest caliente en percentil 81,8": "Observed χ² at percentile 64.6; maximum frequency 62 at percentile 84.2; hot backtest at percentile 81.8",
  "χ² p = 0,683 y p = 0,115": "χ² p = 0.683 and p = 0.115",
  "χ² p: 2024 = 0,320; 2025 = 0,534; 2026 = 0,332. Correlaciones r = −0,28 / 0,04 / 0,07": "χ² p: 2024 = 0.320; 2025 = 0.534; 2026 = 0.332. Correlations r = −0.28 / 0.04 / 0.07",
  // /sync:i18n-generado
};
  function t(key, params) {
    var str = (currentLang === 'en' && EN[key]) ? EN[key] : key;
    if (params) {
      Object.keys(params).forEach(function (k) {
        var v = params[k];
        if (v && typeof v === 'object' && v.__tkey) v = t(v.__tkey, v.__params);
        str = str.split('{' + k + '}').join(String(v));
      });
    }
    return str;
  }
  // Plantilla diferida (p. ej. un error) para re-traducirla al cambiar idioma.
  function tp(key, params) { return { __tkey: key, __params: params || {} }; }
  function errResult(key, params) {
    return { error: t(key, params), errorTpl: tp(key, params) };
  }
  function widgetSnippet() {
    return '<iframe src="https://hackingbyjt.github.io/loto-leidsa-lab/widget.html" ' +
      'width="360" height="260" loading="lazy" title="' +
      t('LotoLeidsa Lab — último sorteo del Loto de Leidsa (historia, no pronóstico)') +
      '"></iframe>';
  }
  var staticTextNodes = [], staticAttrs = [];
  function normalizeWs(str) { return String(str).replace(/\s+/g, ' ').trim(); }
  function captureStatic(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      var core = normalizeWs(node.nodeValue);
      if (core) staticTextNodes.push({ node: node, original: node.nodeValue, core: core });
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = (node.tagName || '').toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    ['aria-label', 'placeholder', 'alt', 'title', 'content'].forEach(function (attr) {
      if (!node.getAttribute) return;
      if (attr === 'content' && node.getAttribute('property') === 'og:locale') return;
      var v = node.getAttribute(attr);
      if (v && normalizeWs(v))
        staticAttrs.push({ node: node, attr: attr, original: v, core: normalizeWs(v) });
    });
    var kids = node.childNodes || [];
    for (var i = 0; i < kids.length; i++) captureStatic(kids[i]);
  }
  function applyStaticI18n() {
    try { document.documentElement.setAttribute('lang', currentLang); } catch (e) {}
    staticTextNodes.forEach(function (item) {
      if (currentLang === 'en' && EN[item.core]) {
        var lead = /^\s*/.exec(item.original)[0];
        var trail = /\s*$/.exec(item.original)[0];
        item.node.nodeValue = lead + EN[item.core] + trail;
      } else {
        item.node.nodeValue = item.original;
      }
    });
    staticAttrs.forEach(function (item) {
      item.node.setAttribute(item.attr,
        (currentLang === 'en' && EN[item.core]) ? EN[item.core] : item.original);
    });
    try {
      var ogLocale = document.querySelector('meta[property="og:locale"]');
      if (ogLocale) ogLocale.setAttribute('content', currentLang === 'en' ? 'en_US' : 'es_DO');
    } catch (e) {}
    var snippet = el('widget-snippet');
    if (snippet) {
      snippet.textContent = widgetSnippet();
      snippet.value = widgetSnippet();
    }
    var langBtn = el('lang-toggle');
    if (langBtn) {
      langBtn.textContent = currentLang === 'en' ? '🌐 ES' : '🌐 EN';
      langBtn.setAttribute('aria-pressed', currentLang === 'en' ? 'true' : 'false');
      langBtn.setAttribute('aria-label', currentLang === 'en'
        ? 'Switch to Spanish (Español)' : 'Cambiar a inglés (English)');
    }
  }
  try { captureStatic(document.documentElement); } catch (e) {}
  applyStaticI18n();


  // Frecuencias, última vez y atraso
  var freq = {}, lastIdx = {};
  for (var n = 1; n <= 40; n++) { freq[n] = 0; lastIdx[n] = -1; }
  draws.forEach(function (d, i) {
    d.numeros.forEach(function (num) { freq[num]++; lastIdx[num] = i; });
  });
  var stats = [];
  for (var k = 1; k <= 40; k++) {
    stats.push({ n: k, veces: freq[k], pct: freq[k] / total * 100,
      desv: freq[k] - expected,
      ultima: lastIdx[k] === -1 ? '—' : draws[lastIdx[k]].fecha,
      atraso: lastIdx[k] === -1 ? total : total - 1 - lastIdx[k] });
  }
  if (el('total-sorteos')) el('total-sorteos').textContent = total;

  // Probabilidades exactas (hipergeométricas) de cualquier boleto
  function comb(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k); var r = 1;
    for (var i = 0; i < k; i++) r = r * (n - i) / (i + 1);
    return r;
  }
  function probabilities() {
    var tot = comb(40, 6), out = {};
    for (var h = 0; h <= 6; h++) out[h] = comb(6, h) * comb(34, 6 - h) / tot * 100;
    out.atLeast3 = out[3] + out[4] + out[5] + out[6];
    out.expectedHits = 0.90;
    return out;
  }
  function fmtPct(p) {
    if (p < 0.01) return fmtDec(p, 6) + '%';
    return fmtDec(p, 3) + '%';
  }
  function ballsHtml(nums, hits) {
    return nums.map(function (x) {
      var cls = hits && hits.indexOf(x) >= 0 ? 'ball hit' : 'ball';
      return '<span class="' + cls + '">' + x + '</span>';
    }).join('');
  }

  // CSP style-src 'self': los anchos/colores dinámicos se aplican por CSSOM
  // (el.style), no con atributos style= en el HTML generado.
  function applyBarStyles(scope) {
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('[data-w]').forEach(function (node) {
      node.style.width = node.getAttribute('data-w') + 'px';
    });
    scope.querySelectorAll('[data-bg]').forEach(function (node) {
      node.style.background = node.getAttribute('data-bg');
    });
  }
  function escapeHtml(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDec(x, digits) { // es-DO: 0,90 · en-US: 0.90
    var str = Number(x).toFixed(digits);
    return currentLang === 'en' ? str : str.replace('.', ',');
  }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
    'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  var MESES_CORTOS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug',
    'Sep', 'Oct', 'Nov', 'Dec'];
  var DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function parseIsoDate(iso) { // 'YYYY-MM-DD' como fecha UTC (sin zona)
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  }
  function isoOf(dateUtc) { return dateUtc.toISOString().slice(0, 10); }
  function fechaLargaParts(dow, day, month, year) {
    if (currentLang === 'en')
      return DIAS_EN[dow] + ', ' + MESES_EN[month] + ' ' + day + ', ' + year;
    return DIAS[dow] + ' ' + day + ' de ' + MESES[month] + ' de ' + year;
  }
  function fechaLarga(iso) {
    var d = parseIsoDate(iso);
    if (!d) return iso;
    return fechaLargaParts(d.getUTCDay(), d.getUTCDate(), d.getUTCMonth(), d.getUTCFullYear());
  }
  function fechaCorta(iso) {
    var d = parseIsoDate(iso);
    if (!d) return iso;
    if (currentLang === 'en')
      return MESES_CORTOS_EN[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear();
    return d.getUTCDate() + ' ' + MESES_CORTOS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }

  // Chi-cuadrado de uniformidad y p-valor exacto vía gamma incompleta regularizada.
  function logGamma(x) { // Lanczos
    var c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * x)) - logGamma(1 - x);
    x -= 1;
    var a = c[0], t = x + 7.5;
    for (var i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  function gammaincc(a, x) { // Q(a,x) = Gamma(a,x)/Gamma(a), serie / fracción continua
    if (x < 0 || a <= 0) return NaN;
    if (x === 0) return 1;
    var gln = logGamma(a), i, sum, del, ap;
    if (x < a + 1) { // serie para P(a,x); Q = 1 - P
      ap = a; sum = 1 / a; del = sum;
      for (i = 0; i < 1000; i++) {
        ap += 1; del *= x / ap; sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-15) break;
      }
      return 1 - sum * Math.exp(-x + a * Math.log(x) - gln);
    }
    var tiny = 1e-300, b = x + 1 - a, c = 1 / tiny, d = 1 / b, h = d;
    for (i = 1; i < 1000; i++) { // fracción continua para Q(a,x)
      var an = -i * (i - a);
      b += 2; d = an * d + b; if (Math.abs(d) < tiny) d = tiny;
      c = b + an / c; if (Math.abs(c) < tiny) c = tiny;
      d = 1 / d; del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-15) break;
    }
    return Math.exp(-x + a * Math.log(x) - gln) * h;
  }
  function chiSquare() {
    if (!total) return { chi2: NaN, df: 39, p: NaN };
    var chi2 = 0;
    for (var n = 1; n <= 40; n++) chi2 += Math.pow(freq[n] - expected, 2) / expected;
    return { chi2: chi2, df: 39, p: gammaincc(39 / 2, chi2 / 2) };
  }

  // --- Más (1-12) y Súper Más (1-15): historia descriptiva, no predicción.
  // Todo se deriva de LOTO_DRAWS; el Más puede faltar (null) en algún sorteo.
  function fmtIntEs(x) { // es-DO: 3.838.380 · en-US: 3,838,380
    return Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g,
      currentLang === 'en' ? ',' : '.');
  }
  function fmtPctEs(pct) { // pct ya en porcentaje; coma decimal española
    if (pct >= 0.01) return fmtDec(pct, 3) + '%';
    if (pct >= 0.0001) return fmtDec(pct, 6) + '%';
    return fmtDec(pct, 9) + '%';
  }
  function extraStats(key, max) {
    var freqE = {}, lastE = {}, valores = 0, faltantes = [];
    for (var i = 1; i <= max; i++) { freqE[i] = 0; lastE[i] = -1; }
    draws.forEach(function (d, idx) {
      var v = d[key];
      if (v === null || v === undefined) { faltantes.push(d.fecha); return; }
      valores++; freqE[v]++; lastE[v] = idx;
    });
    var esperado = valores ? valores / max : 0;
    var numeros = [];
    for (var n = 1; n <= max; n++) {
      numeros.push({ n: n, veces: freqE[n],
        pct: valores ? freqE[n] / valores * 100 : 0,
        ultima: lastE[n] === -1 ? '—' : draws[lastE[n]].fecha,
        atraso: lastE[n] === -1 ? total : total - 1 - lastE[n] });
    }
    var chi2 = esperado ? numeros.reduce(function (a, s) {
      return a + Math.pow(s.veces - esperado, 2) / esperado;
    }, 0) : NaN;
    var df = max - 1;
    var maxVeces = Math.max.apply(null, numeros.map(function (s) { return s.veces; }));
    var minVeces = Math.min.apply(null, numeros.map(function (s) { return s.veces; }));
    var calientes = numeros.filter(function (s) { return s.veces === maxVeces; });
    var frios = numeros.filter(function (s) { return s.veces === minVeces; });
    return { key: key, max: max, valores: valores, faltantes: faltantes,
      esperado: esperado, numeros: numeros,
      chi: { chi2: chi2, df: df, p: gammaincc(df / 2, chi2 / 2) },
      calientes: calientes, frios: frios,
      sugerido: calientes.length ? calientes[0] : null };
  }
  var masStats = extraStats('mas', 12);
  var supermasStats = extraStats('supermas', 15);
  function extraProbabilities() {
    var combos = comb(40, 6);
    function entry(den) { return { denominador: den, probabilidad: 1 / den, pct: 100 / den }; }
    return { combinaciones: combos, mas: entry(12), supermas: entry(15),
      ambos: entry(12 * 15), seisMas: entry(combos * 12),
      seisSupermas: entry(combos * 15), seisAmbos: entry(combos * 12 * 15) };
  }
  // Valida un Más/Súper Más opcional: vacío/null = no juega; si viene, entero en rango.
  function validateExtra(value, max, label) {
    if (value === null || value === undefined || value === '') return { valor: null };
    var v = typeof value === 'string' ? (/^\d+$/.test(value.trim()) ? Number(value.trim()) : NaN) : value;
    if (!Number.isInteger(v) || v < 1 || v > max)
      return errResult('El {label} debe ser un entero entre 1 y {max} (o déjalo vacío).',
        { label: label, max: max });
    return { valor: v };
  }
  function normalizeExtras(extras) {
    extras = extras || {};
    var m = validateExtra(extras.mas, 12, 'Más');
    if (m.error) return m;
    var s = validateExtra(extras.supermas, 15, 'Súper Más');
    if (s.error) return s;
    return { mas: m.valor, supermas: s.valor };
  }
  function extraBallHtml(label, value, cls) {
    return value === null || value === undefined ? '' :
      ' <span class="small">' + label + '</span> <span class="ball ' + cls + '">' + value + '</span>';
  }
  function extrasLabel(extras) {
    var parts = [];
    if (extras && extras.mas !== null && extras.mas !== undefined) parts.push('Más ' + extras.mas);
    if (extras && extras.supermas !== null && extras.supermas !== undefined)
      parts.push('Súper Más ' + extras.supermas);
    return parts.join(' · ');
  }

  // Próximo sorteo: miércoles (3) y sábado (6) 20:55 America/Santo_Domingo.
  // Rep. Dom. es UTC-4 todo el año (sin horario de verano): aritmética UTC pura.
  var AST_OFFSET_MS = 4 * 3600000;
  function nextDrawDate(now) {
    var nowMs = now === undefined ? Date.now()
      : (now instanceof Date ? now.getTime() : new Date(now).getTime());
    var astWall = nowMs - AST_OFFSET_MS; // hora de pared AST leída con campos UTC
    var wall = new Date(astWall);
    var midnight = Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate());
    for (var offset = 0; offset <= 7; offset++) {
      var dayMs = midnight + offset * 86400000;
      var dow = new Date(dayMs).getUTCDay();
      if (dow !== 3 && dow !== 6) continue;
      var candidateWall = dayMs + (20 * 60 + 55) * 60000; // 20:55 AST
      if (candidateWall > astWall) return new Date(candidateWall + AST_OFFSET_MS);
    }
    return null; // inalcanzable: siempre hay mié/sáb en 7 días
  }
  function fechaSorteoLarga(date) { // fecha AST de un instante, según idioma
    var wall = new Date(date.getTime() - AST_OFFSET_MS);
    return fechaLargaParts(wall.getUTCDay(), wall.getUTCDate(),
      wall.getUTCMonth(), wall.getUTCFullYear());
  }

  // Boleto compartido por URL: ?boleto=2,3,10,20,22,35[&mas=5][&supermas=1]
  function getParam(search, name) {
    if (typeof URLSearchParams !== 'undefined')
      return new URLSearchParams(search || '').get(name);
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(search || '');
    return m ? decodeURIComponent(m[1]) : null;
  }
  function parseBoletoParam(search) {
    var raw = getParam(search, 'boleto');
    if (raw === null) return null;
    var parts = raw.split(/[,;\s]+/).filter(function (x) { return x !== ''; });
    var nums = parts.map(function (x) { return /^\d+$/.test(x) ? Number(x) : NaN; });
    if (nums.length !== 6 || nums.some(function (x) { return !Number.isInteger(x) || x < 1 || x > 40; }) ||
        new Set(nums).size !== 6) {
      return errResult('El boleto del enlace no es válido: deben ser 6 números distintos entre 1 y 40.');
    }
    var extras = normalizeExtras({ mas: getParam(search, 'mas'),
      supermas: getParam(search, 'supermas') });
    if (extras.error)
      return errResult('El enlace no es válido: {error}',
        { error: extras.errorTpl || extras.error });
    return { numeros: nums.slice().sort(function (a, b) { return a - b; }),
      mas: extras.mas, supermas: extras.supermas };
  }
  function buildShareUrl(nums, base, extras) {
    if (base && typeof base === 'object') { extras = base; base = null; }
    var url = base;
    if (!url && typeof location !== 'undefined') url = location.origin + location.pathname;
    var q = '?boleto=' + nums.slice().sort(function (a, b) { return a - b; }).join(',');
    var norm = normalizeExtras(extras);
    if (!norm.error) {
      if (norm.mas !== null) q += '&mas=' + norm.mas;
      if (norm.supermas !== null) q += '&supermas=' + norm.supermas;
    }
    if (currentLang === 'en') q += '&lang=en';
    return url + q + '#boleto';
  }

  // Boleto sugerido: 6 más frecuentes históricos (misma probabilidad que todos)
  var calientes6 = stats.slice().sort(function (a, b) { return b.veces - a.veces || a.n - b.n; }).slice(0, 6);
  var sugerido = calientes6.map(function (s) { return s.n; }).sort(function (a, b) { return a - b; });
  function renderSuggested() {
    if (el('boleto-sugerido')) {
      el('boleto-sugerido').innerHTML = ballsHtml(sugerido) +
        ' <span class="small">' +
        t('({nums} — 6/6 = 0,000026%, igual que cualquier boleto)',
          { nums: sugerido.join(', ') }) + '</span>';
    }
    if (el('sugerido-mas-supermas') && masStats.sugerido && supermasStats.sugerido) {
      var tieNote = function (st) {
        return st.calientes.length > 1
          ? t(' (empatado con {nums})',
              { nums: st.calientes.slice(1).map(function (x) { return x.n; }).join(', ') })
          : '';
      };
      el('sugerido-mas-supermas').innerHTML =
        t('<strong>Más y Súper Más más frecuentes (descriptivo):</strong>') +
        extraBallHtml('Más', masStats.sugerido.n, 'mas') +
        ' <span class="small">' + t(
          '{veces} veces en {valores} valores{tie} — probabilidad exacta 1/12 = 8,333%, la misma que cualquier Más',
          { veces: masStats.sugerido.veces, valores: masStats.valores,
            tie: tieNote(masStats) }) + '</span>' +
        extraBallHtml('Súper Más', supermasStats.sugerido.n, 'supermas') +
        ' <span class="small">' + t(
          '{veces} veces en {valores} valores{tie} — probabilidad exacta 1/15 = 6,667%, la misma que cualquier Súper Más. Ser el más frecuente en la historia no da ninguna ventaja.',
          { veces: supermasStats.sugerido.veces, valores: supermasStats.valores,
            tie: tieNote(supermasStats) }) + '</span>';
    }
  }
  renderSuggested();
  // Sección Más y Súper Más: tablas, chi-cuadrado y probabilidades exactas
  function renderMasSupermas() {
    function renderExtra(st, resumenId, tablaId, label, cls) {
      var resumen = el(resumenId), tabla = el(tablaId);
      if (!resumen && !tabla) return;
      var hot = st.calientes.map(function (s) { return s.n; });
      var cold = st.frios.map(function (s) { return s.n; });
      var fmtList = function (list) {
        return list.map(function (x) {
          return t('{n} ({veces} veces)', { n: x.n, veces: x.veces });
        }).join(', ');
      };
      if (resumen) {
        resumen.innerHTML = t(
          '<strong>{valores} valores</strong> registrados{missing}. Esperado por azar: <strong>{esperado} veces</strong> por número ({pct}% de los valores). Más frecuente(s): <strong>{hot}</strong>. Menos frecuente(s): <strong>{cold}</strong>. Chi-cuadrado de uniformidad: <strong>χ² = {chi2}, {df} gl, p = {p}</strong> — {verdict} Cualquier {label} tiene la misma probabilidad en el próximo sorteo.',
          { valores: st.valores,
            missing: st.faltantes.length
              ? t(' (sin dato el {fechas})', { fechas: st.faltantes.join(', ') }) : '',
            esperado: fmtDec(st.esperado, 2), pct: fmtDec(100 / st.max, 3),
            hot: fmtList(st.calientes), cold: fmtList(st.frios),
            chi2: fmtDec(st.chi.chi2, 2), df: st.chi.df, p: fmtDec(st.chi.p, 3),
            verdict: t(st.chi.p > 0.05
              ? 'compatible con el azar (p &gt; 0,05); no hay patrón aprovechable.'
              : 'por debajo de 0,05; aun así no convierte el pasado en predicción.'),
            label: label });
      }
      if (tabla) {
        var maxF = Math.max.apply(null, st.numeros.map(function (s) { return s.veces; }));
        tabla.querySelector('tbody').innerHTML = st.numeros.map(function (s) {
          var rowCls = hot.indexOf(s.n) >= 0 ? ' class="caliente"'
            : (cold.indexOf(s.n) >= 0 ? ' class="frio"' : '');
          var tag = hot.indexOf(s.n) >= 0 ? ' 🔥' : (cold.indexOf(s.n) >= 0 ? ' ❄️' : '');
          return '<tr' + rowCls + '><td><strong>' + s.n + '</strong>' + tag + '</td><td>' +
            s.veces + '</td><td>' + fmtDec(s.pct, 1) + '%</td><td>' + s.ultima + '</td><td>' +
            s.atraso + '</td><td><span class="bar ' + cls + '" data-w="' +
            Math.round(s.veces / maxF * 100) + '"></span></td></tr>';
        }).join('');
        applyBarStyles(tabla);
      }
    }
    renderExtra(masStats, 'mas-resumen', 'tabla-mas', 'Más', 'mas');
    renderExtra(supermasStats, 'supermas-resumen', 'tabla-supermas', 'Súper Más', 'supermas');
    var tablaProb = el('tabla-probabilidades-mas');
    if (tablaProb) {
      var ep = extraProbabilities();
      var rows = [
        [t('Acertar el Más'), ep.mas], [t('Acertar el Súper Más'), ep.supermas],
        [t('Acertar Más y Súper Más'), ep.ambos],
        ['6/6 + Más', ep.seisMas], ['6/6 + Súper Más', ep.seisSupermas],
        ['6/6 + Más + Súper Más', ep.seisAmbos]
      ];
      tablaProb.querySelector('tbody').innerHTML = rows.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td>' +
          t('1 en {den} (1/{den})', { den: fmtIntEs(r[1].denominador) }) +
          '</td><td>' + fmtPctEs(r[1].pct) + '</td></tr>';
      }).join('');
      var setT = function (id, txt) { if (el(id)) el(id).textContent = txt; };
      setT('formula-6-mas', fmtIntEs(ep.seisMas.denominador));
      setT('formula-6-supermas', fmtIntEs(ep.seisSupermas.denominador));
      setT('formula-6-ambos', fmtIntEs(ep.seisAmbos.denominador));
      setT('formula-esperado-mas', t('{mas} ÷ 12 = {masEsp} y {supermas} ÷ 15 = {supEsp}',
        { mas: masStats.valores, masEsp: fmtDec(masStats.esperado, 2),
          supermas: supermasStats.valores, supEsp: fmtDec(supermasStats.esperado, 2) }));
    }
  }
  renderMasSupermas();

  // --- v1.9.0: historial público walk-forward del boleto sugerido -------
  // Para cada sorteo evaluado, el sugerido se calcula SOLO con los sorteos
  // anteriores (6 más frecuentes previos, desempate por el número menor;
  // Más/Súper Más más frecuentes previos), empezando tras 52 sorteos
  // previos. Transparencia/backtest, no predicción: 6/6 = 1 en 3.838.380.
  var HISTORIAL_MIN_PREVIOS = 52;
  function historialSugerido() {
    var freq = {}, masFreq = {}, superFreq = {}, i, k;
    for (k = 1; k <= 40; k++) freq[k] = 0;
    for (k = 1; k <= 12; k++) masFreq[k] = 0;
    for (k = 1; k <= 15; k++) superFreq[k] = 0;
    function topNums(counts, max, howMany) {
      var nums = [];
      for (var n = 1; n <= max; n++) nums.push(n);
      nums.sort(function (a, b) { return counts[b] - counts[a] || a - b; });
      return nums.slice(0, howMany).sort(function (a, b) { return a - b; });
    }
    var records = [], dist = [0, 0, 0, 0, 0, 0, 0];
    var totalHits = 0, masHits = 0, superHits = 0;
    draws.forEach(function (d, idx) {
      if (idx >= HISTORIAL_MIN_PREVIOS) {
        var sug = topNums(freq, 40, 6);
        var sugMas = topNums(masFreq, 12, 1)[0];
        var sugSuper = topNums(superFreq, 15, 1)[0];
        var hits = sug.filter(function (x) {
          return d.numeros.indexOf(x) >= 0; }).length;
        var masHit = d.mas !== null && d.mas !== undefined && sugMas === d.mas;
        var superHit = sugSuper === d.supermas;
        records.push({ fecha: d.fecha, sugerido: sug, sugeridoMas: sugMas,
          sugeridoSupermas: sugSuper, ganador: d.numeros.slice(),
          mas: (d.mas === undefined ? null : d.mas), supermas: d.supermas,
          aciertos: hits, masAcierta: masHit, supermasAcierta: superHit });
        dist[hits]++; totalHits += hits;
        if (masHit) masHits++;
        if (superHit) superHits++;
      }
      d.numeros.forEach(function (x) { freq[x]++; });
      if (d.mas !== null && d.mas !== undefined) masFreq[d.mas]++;
      if (d.supermas !== null && d.supermas !== undefined)
        superFreq[d.supermas]++;
    });
    var evaluados = records.length;
    return { minimoPrevios: HISTORIAL_MIN_PREVIOS, evaluados: evaluados,
      desde: evaluados ? records[0].fecha : null,
      hasta: evaluados ? records[evaluados - 1].fecha : null,
      aciertosTotales: totalHits,
      media: evaluados ? totalHits / evaluados : 0,
      distribucion: dist, masAciertos: masHits, supermasAciertos: superHits,
      masEsperados: evaluados / 12, supermasEsperados: evaluados / 15,
      ultimos20: records.slice(-20) };
  }
  function renderHistorial() {
    var resumen = el('historial-resumen');
    if (!resumen) return;
    var h = historialSugerido();
    resumen.innerHTML = t(
      '<strong>{evaluados} sorteos evaluados</strong> ({desde} a {hasta}; sugerido calculado solo con sorteos anteriores, desde {minimo} previos): <strong>{total} aciertos</strong> en total, media <strong>{media}</strong> por sorteo frente a 0,90 esperado por azar. Más acertado {mas} veces (esperado por azar {masEsp}; 1/12) y Súper Más {supermas} veces (esperado {supEsp}; 1/15). Es transparencia/backtest, no predicción: 6/6 = 1 en 3.838.380 para cualquier boleto.',
      { evaluados: h.evaluados, desde: h.desde, hasta: h.hasta,
        minimo: h.minimoPrevios, total: h.aciertosTotales,
        media: fmtDec(h.media, 3), mas: h.masAciertos,
        masEsp: fmtDec(h.masEsperados, 1), supermas: h.supermasAciertos,
        supEsp: fmtDec(h.supermasEsperados, 1) });
    var tablaDist = el('tabla-historial-distribucion');
    if (tablaDist) {
      var probs = probabilities();
      tablaDist.querySelector('tbody').innerHTML =
        h.distribucion.map(function (veces, hits) {
          return '<tr><td>' + hits + '</td><td>' + veces + '</td><td>' +
            fmtDec(h.evaluados * probs[hits] / 100, 1) + '</td></tr>';
        }).join('');
    }
    var tabla = el('tabla-historial');
    if (tabla) {
      tabla.querySelector('tbody').innerHTML = h.ultimos20.map(function (r) {
        return '<tr><td>' + r.fecha + '</td><td>' + t(
          '{sugerido} + Más {sugMas} + Súper Más {sugSuper}',
          { sugerido: r.sugerido.join(', '), sugMas: r.sugeridoMas,
            sugSuper: r.sugeridoSupermas }) + '</td><td>' + t(
          '{ganador} + Más {mas} + Súper Más {supermas}',
          { ganador: r.ganador.join(', '),
            mas: (r.mas === null ? '—' : r.mas), supermas: r.supermas }) +
          '</td><td><strong>' + r.aciertos + '</strong></td><td>' +
          t(r.masAcierta ? '✓ acierta' : '✗ no') + '</td><td>' +
          t(r.supermasAcierta ? '✓ acierta' : '✗ no') + '</td></tr>';
      }).join('');
    }
  }
  renderHistorial();
  // Titulares derivados de data.js (nada de conteos fijos en el HTML)
  function fillHeadlines() {
    if (!total) return;
    var first = draws[0], last = draws[total - 1];
    var setText = function (id, text) { if (el(id)) el(id).textContent = text; };
    setText('periodo', t('{a} a {b}', {
      a: fechaLarga(first.fecha).replace(/^\S+ /, ''),
      b: fechaLarga(last.fecha).replace(/^\S+ /, '') }));
    setText('analizador-total', total);
    setText('todos-total', total);
    setText('frecuencia-esperada', fmtDec(expected, 2));
    setText('sugerido-periodo', first.fecha.slice(0, 4) + '–' + last.fecha.slice(0, 4));
    setText('simulador-boleto', sugerido.join(', '));
    setText('formula-frecuencia', t('{total} × 0,15 = {expected} veces',
      { total: total, expected: fmtDec(expected, 2) }));
    var chi = chiSquare();
    var chiText = t('χ² = {chi2}, {df} gl, p = {p}',
      { chi2: fmtDec(chi.chi2, 2), df: chi.df, p: fmtDec(chi.p, 3) });
    setText('chi-cuadrado', chiText);
    setText('formula-chi', t('{chi} (p calculado con la gamma incompleta regularizada)', { chi: chiText }));
    // Fechas esperadas mié/sáb entre el primer y el último sorteo
    var have = {};
    draws.forEach(function (d) { have[d.fecha] = true; });
    var missing = [], expectedCount = 0;
    var cursor = parseIsoDate(first.fecha), end = parseIsoDate(last.fecha);
    while (cursor <= end) {
      var dow = cursor.getUTCDay();
      if (dow === 3 || dow === 6) {
        expectedCount++;
        if (!have[isoOf(cursor)]) missing.push(fechaCorta(isoOf(cursor)));
      }
      cursor = new Date(cursor.getTime() + 86400000);
    }
    setText('sorteos-esperados', expectedCount);
    setText('cobertura-pct', fmtDec(total / expectedCount * 100, 1) + '%');
    setText('fechas-sin-sorteo', missing.length ? missing.join(', ') : t('ninguna'));
    var pad2 = function (x) { return x === null || x === undefined ? '—' : (x < 10 ? '0' + x : '' + x); };
    setText('ultimo-sorteo', t(
      'Último sorteo del dataset: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.',
      { fecha: fechaLarga(last.fecha), nums: last.numeros.join(', '),
        mas: pad2(last.mas), supermas: pad2(last.supermas) }));
    var fechaInput = el('fecha');
    if (fechaInput) {
      fechaInput.min = first.fecha; fechaInput.max = last.fecha;
      if (!fechaInput.value) fechaInput.value = last.fecha;
    }
  }
  fillHeadlines();

  // --- v1.10.0: portada con el último sorteo, KPIs animados y aviso de
  // sorteos pendientes de añadir (honestidad sobre la frescura del dataset).
  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }
  // Sorteos (mié/sáb 20:55 AST) ya celebrados después del último sorteo del
  // dataset y antes de `now` (con 1 h de margen para publicar el resultado).
  function pendingDraws(now) {
    if (!total) return [];
    var nowMs = now === undefined ? Date.now() : new Date(now).getTime();
    var lastDay = parseIsoDate(draws[total - 1].fecha).getTime();
    var out = [];
    for (var day = lastDay + 86400000; day <= nowMs; day += 86400000) {
      var dow = new Date(day).getUTCDay();
      if (dow !== 3 && dow !== 6) continue;
      var drawUtc = day + (20 * 60 + 55) * 60000 + AST_OFFSET_MS;
      if (drawUtc + 3600000 <= nowMs) out.push(isoOf(new Date(day)));
    }
    return out;
  }
  function animateCount(node, target, format) {
    if (!node) return;
    if (prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') {
      node.textContent = format(target); return;
    }
    var start = null, dur = 1100;
    node.textContent = format(0);
    function step(ts) {
      if (start === null) start = ts;
      var k = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      node.textContent = format(k < 1 ? target * eased : target);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var heroAnimated = false;
  function renderHero() {
    if (!total || !el('ultimo-hero')) return;
    var last = draws[total - 1];
    el('hero-fecha').textContent = fechaLarga(last.fecha);
    var balls = last.numeros.map(function (x, i) {
      return '<span class="ball ball-lg" data-i="' + i + '">' + x + '</span>';
    }).join('');
    if (last.mas !== null && last.mas !== undefined)
      balls += '<span class="ball-extra"><span class="ball ball-lg mas" data-i="6">' +
        last.mas + '</span><small>Más</small></span>';
    if (last.supermas !== null && last.supermas !== undefined)
      balls += '<span class="ball-extra"><span class="ball ball-lg supermas" data-i="7">' +
        last.supermas + '</span><small>Súper Más</small></span>';
    el('hero-balls').innerHTML = balls;
    el('hero-balls').setAttribute('aria-label', t(
      'Números del último sorteo: {nums} · Más {mas} · Súper Más {supermas}',
      { nums: last.numeros.join(', '),
        mas: last.mas === null || last.mas === undefined ? '—' : last.mas,
        supermas: last.supermas === null || last.supermas === undefined ? '—' : last.supermas }));
    el('hero-balls').setAttribute('role', 'img');
    var aviso = el('dataset-aviso'), pend = pendingDraws();
    if (aviso) {
      if (pend.length) {
        aviso.hidden = false;
        aviso.textContent = t(pend.length === 1
          ? '⏳ Hay 1 sorteo celebrado que aún no está en el dataset ({fechas}). Las cifras se actualizan cuando se revisa y añade; consulta el resultado oficial en Leidsa.'
          : '⏳ Hay {n} sorteos celebrados que aún no están en el dataset ({fechas}). Las cifras se actualizan cuando se revisan y añaden; consulta el resultado oficial en Leidsa.',
          { n: pend.length, fechas: pend.map(fechaCorta).join(', ') });
      } else {
        aviso.hidden = true; aviso.textContent = '';
      }
    }
    // Fechas esperadas (mié/sáb) entre el primer y el último sorteo.
    var expectedCount = 0, cursor = parseIsoDate(draws[0].fecha),
      end = parseIsoDate(last.fecha);
    while (cursor <= end) {
      var dow = cursor.getUTCDay();
      if (dow === 3 || dow === 6) expectedCount++;
      cursor = new Date(cursor.getTime() + 86400000);
    }
    var chi = chiSquare(), cov = total / expectedCount * 100;
    var fmts = {
      sorteos: function (v) { return fmtIntEs(v); },
      cobertura: function (v) { return fmtDec(v, 1) + '%'; },
      chi: function (v) { return fmtDec(v, 3); },
      odds: function (v) { return fmtIntEs(v); }
    };
    if (heroAnimated) {
      el('kpi-sorteos').textContent = fmts.sorteos(total);
      el('kpi-cobertura').textContent = fmts.cobertura(cov);
      el('kpi-chi').textContent = fmts.chi(chi.p);
      el('kpi-odds').textContent = fmts.odds(comb(40, 6));
      return;
    }
    heroAnimated = true;
    animateCount(el('kpi-sorteos'), total, fmts.sorteos);
    animateCount(el('kpi-cobertura'), cov, fmts.cobertura);
    animateCount(el('kpi-chi'), chi.p, fmts.chi);
    animateCount(el('kpi-odds'), comb(40, 6), fmts.odds);
  }
  renderHero();

  // Aparición suave de las tarjetas al entrar en pantalla (solo con JS;
  // sin IntersectionObserver o con movimiento reducido se muestran ya).
  (function initReveal() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    var cards = document.querySelectorAll('main .card');
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in-view');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
    Array.prototype.forEach.call(cards, function (c) {
      c.classList.add('reveal');
      io.observe(c);
    });
  })();

  function randomTicket() {
    var pool = []; for (var i = 1; i <= 40; i++) pool.push(i);
    for (var j = pool.length - 1; j > 0; j--) {
      var m = Math.floor(Math.random() * (j + 1)), t = pool[j]; pool[j] = pool[m]; pool[m] = t;
    }
    return pool.slice(0, 6).sort(function (a, b) { return a - b; });
  }
  var lastRandom = null;
  function renderRandom(ticket) {
    if (!el('boleto-azar-resultado')) return;
    el('boleto-azar-resultado').innerHTML = ballsHtml(ticket) +
      ' <span class="small">' +
      t('({nums} — 6/6 = 0,000026%, igual que cualquier boleto)',
        { nums: ticket.join(', ') }) + '</span>';
  }
  if (el('boleto-azar')) {
    el('boleto-azar').addEventListener('click', function () {
      lastRandom = randomTicket();
      renderRandom(lastRandom);
    });
  }
  function renderProbabilities() {
    if (!el('tabla-probabilidades')) return;
    var pr = probabilities();
    var row = function (h) {
      return '<tr><td>' + t('{h} aciertos', { h: h }) + '</td><td>' +
        fmtPct(pr[h]) + '</td></tr>';
    };
    el('tabla-probabilidades').querySelector('tbody').innerHTML =
      [6, 5, 4, 3].map(row).join('') +
      '<tr><td>' + t('<strong>Al menos 3 aciertos</strong>') + '</td><td><strong>' +
      fmtPct(pr.atLeast3) + '</strong></td></tr>' +
      [2, 1, 0].map(row).join('');
  }
  renderProbabilities();

  // Analizador de boleto (histórico/descriptivo, sin veredicto)
  function analyzeTicket(nums, extras) {
    var norm = normalizeExtras(extras);
    if (norm.error) return norm;
    if (!Array.isArray(nums) || nums.length !== 6) return errResult('Introduce exactamente 6 números.');
    for (var i = 0; i < 6; i++) {
      if (!Number.isInteger(nums[i]) || nums[i] < 1 || nums[i] > 40)
        return errResult('Cada número debe ser un entero entre 1 y 40.');
    }
    if (new Set(nums).size !== 6) return errResult('Los 6 números deben ser distintos, sin repetir.');
    var sorted = nums.slice().sort(function (a, b) { return a - b; });
    var perNumber = sorted.map(function (x) {
      var s = stats[x - 1];
      return { n: x, veces: s.veces, pct: s.pct, ultima: s.ultima, atraso: s.atraso };
    });
    var sum = sorted.reduce(function (a, b) { return a + b; }, 0);
    var sumMean = draws.reduce(function (a, d) {
      return a + d.numeros.reduce(function (x, y) { return x + y; }, 0);
    }, 0) / total;
    var evens = sorted.filter(function (x) { return x % 2 === 0; }).length;
    var pairs = [];
    for (var a = 0; a < 6; a++) for (var b = a + 1; b < 6; b++) {
      var pa = sorted[a], pb = sorted[b], cnt = 0;
      draws.forEach(function (d) { if (d.numeros.indexOf(pa) >= 0 && d.numeros.indexOf(pb) >= 0) cnt++; });
      pairs.push({ pair: [pa, pb], veces: cnt });
    }
    var hitDist = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, exactDates = [], best = 0;
    var exactWithExtrasDates = [];
    draws.forEach(function (d) {
      var h = sorted.filter(function (x) { return d.numeros.indexOf(x) >= 0; }).length;
      hitDist[h]++; if (h > best) best = h; if (h === 6) exactDates.push(d.fecha);
      if (h === 6 &&
          (norm.mas === null || d.mas === norm.mas) &&
          (norm.supermas === null || d.supermas === norm.supermas))
        exactWithExtrasDates.push(d.fecha);
    });
    function extraDetail(st, value, label, den) {
      if (value === null) return null;
      var s = st.numeros[value - 1];
      return { valor: value, label: label, veces: s.veces, pct: s.pct,
        ultima: s.ultima, atraso: s.atraso, valores: st.valores,
        esperado: st.esperado, denominador: den, probabilidadPct: 100 / den };
    }
    var ep = extraProbabilities();
    var jointDen = ep.combinaciones *
      (norm.mas === null ? 1 : 12) * (norm.supermas === null ? 1 : 15);
    return { numeros: sorted, mas: norm.mas, supermas: norm.supermas,
      extras: { mas: norm.mas, supermas: norm.supermas },
      masDetalle: extraDetail(masStats, norm.mas, 'Más', 12),
      supermasDetalle: extraDetail(supermasStats, norm.supermas, 'Súper Más', 15),
      perNumber: perNumber, suma: sum, sumaMedia: sumMean,
      pares: evens, impares: 6 - evens, pairs: pairs, exactDates: exactDates,
      exactWithExtrasDates: exactWithExtrasDates,
      exactWithExtrasCount: exactWithExtrasDates.length,
      jointProbability: { denominador: jointDen, probabilidad: 1 / jointDen,
        pct: 100 / jointDen },
      extraProbabilities: ep,
      bestMatch: best, hitDist: hitDist, probabilities: probabilities(), total: total };
  }
  function renderAnalysis(res) {
    if (res.error) return '<p class="error">⚠️ ' + res.error + '</p>';
    var pr = res.probabilities;
    var extrasTxt = extrasLabel(res.extras);
    var html = '<h3>' + t('Tu boleto: {nums}{extras}',
        { nums: res.numeros.join(', '), extras: extrasTxt ? ' · ' + extrasTxt : '' }) +
      '</h3><p class="balls">' + ballsHtml(res.numeros) +
      extraBallHtml('Más', res.mas, 'mas') + extraBallHtml('Súper Más', res.supermas, 'supermas') + '</p>';
    html += '<div class="table-wrap"><table><thead><tr><th>' + t('Número') + '</th><th>' +
      t('Veces en {total} sorteos', { total: res.total }) + '</th><th>' + t('% sorteos') +
      '</th><th>' + t('Última vez') + '</th><th>' + t('Atraso (sorteos)') +
      '</th></tr></thead><tbody>' +
      res.perNumber.map(function (x) {
        return '<tr><td><button type="button" class="num-btn" data-numero="' + x.n +
          '" aria-label="' + t('Ver detalle del número {n}', { n: x.n }) + '">' + x.n +
          '</button></td><td>' + x.veces + '</td><td>' +
          fmtDec(x.pct, 1) + '%</td><td>' + x.ultima + '</td><td>' + x.atraso + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var extraLi = function (det) {
      if (!det) return '';
      return t('<li><strong>{label} {valor}:</strong> salió {veces} veces en {valores} valores ({pct}%; esperado por azar: {esperado} veces), última vez el {ultima}, atraso de {atraso} sorteo(s). Probabilidad exacta de acertarlo: 1 en {den} ({prob}), la misma que cualquier {label}.</li>',
        { label: det.label, valor: det.valor, veces: det.veces, valores: det.valores,
          pct: fmtDec(det.pct, 1), esperado: fmtDec(det.esperado, 2),
          ultima: det.ultima, atraso: det.atraso, den: det.denominador,
          prob: fmtPctEs(det.probabilidadPct) });
    };
    var exactResult = res.exactWithExtrasDates.length
      ? t('salió {count} vez/veces en el dataset: el {fechas}',
          { count: res.exactWithExtrasDates.length,
            fechas: res.exactWithExtrasDates.join(', ') })
      : t('nunca salió completa{extras} en los {total} sorteos del dataset',
          { extras: extrasTxt ? t(' con ese Más/Súper Más') : '', total: res.total });
    html += '<ul>' +
      t('<li><strong>Suma:</strong> {suma} (media histórica por sorteo: {media}; esperada por azar: 123,0)</li>',
        { suma: res.suma, media: fmtDec(res.sumaMedia, 1) }) +
      t('<li><strong>Pares/impares:</strong> {pares} pares, {impares} impares</li>',
        { pares: res.pares, impares: res.impares }) +
      extraLi(res.masDetalle) + extraLi(res.supermasDetalle) +
      t('<li><strong>Combinación exacta{extras}:</strong> {result}</li>',
        { extras: extrasTxt ? t(' (6 números + {extras})', { extras: extrasTxt }) : '',
          result: exactResult }) +
      (extrasTxt && res.exactDates.length !== res.exactWithExtrasDates.length
        ? t('<li><strong>Los 6 números sin Más/Súper Más:</strong> salieron el {fechas}.</li>',
            { fechas: res.exactDates.join(', ') }) : '') +
      t('<li><strong>Mejor coincidencia histórica:</strong> {best} aciertos. Sorteos pasados con 3 aciertos: {h3}, con 4: {h4}, con 5: {h5}, con 6: {h6}.</li>',
        { best: res.bestMatch, h3: res.hitDist[3], h4: res.hitDist[4],
          h5: res.hitDist[5], h6: res.hitDist[6] }) +
      t('<li><strong>Co-ocurrencias de tus pares</strong> (veces que salieron juntos en {total} sorteos): {pairs}</li>',
        { total: res.total,
          pairs: res.pairs.map(function (x) {
            return x.pair[0] + '-' + x.pair[1] + ': ' + x.veces;
          }).join(' · ') }) +
      t('<li><strong>Aciertos esperados por sorteo:</strong> 0,90</li>') + '</ul>';
    html += '<h4>' + t('Probabilidad exacta de tu boleto en el próximo sorteo') + '</h4>' +
      '<div class="table-wrap"><table><thead><tr><th>' + t('Aciertos') + '</th><th>' +
      t('Probabilidad') + '</th></tr></thead><tbody>' +
      [6, 5, 4, 3, 2, 1, 0].map(function (h) {
        return '<tr><td>' + h + '</td><td>' + fmtPct(pr[h]) + '</td></tr>';
      }).join('') +
      '<tr><td>' + t('<strong>Al menos 3</strong>') + '</td><td><strong>' +
      fmtPct(pr.atLeast3) + '</strong></td></tr>' +
      '</tbody></table></div>' +
      (extrasTxt
        ? t('<p><strong>Probabilidad conjunta exacta de 6/6 + {extras}:</strong> 1 en {den} ({pct}), igual para cualquier combinación. {both}</p>',
            { extras: extrasTxt, den: fmtIntEs(res.jointProbability.denominador),
              pct: fmtPctEs(res.jointProbability.pct),
              both: (res.mas !== null && res.supermas !== null)
                ? t('Acertar ambos (Más y Súper Más, sin contar los 6): 1 en 180 (0,556%). ')
                : '' })
        : t('<p class="small">Si añades Más y/o Súper Más arriba, aquí verás también su probabilidad conjunta exacta (6/6+Más = 1 en 46.060.560; 6/6+Súper Más = 1 en 57.575.700; 6/6+ambos = 1 en 690.908.400).</p>')) +
      t('<p class="small">⚠️ Historia, no pronóstico: esta probabilidad es idéntica para cualquier boleto. Que tus números hayan salido mucho o poco antes no cambia su probabilidad en el próximo sorteo (6/6 = 0,000026%).</p>');
    return html;
  }
  var lastAnalysis = null, lastAnalysisState = null;
  function readTicketInputs() {
    var inputs = document.querySelectorAll('.boleto-num'), nums = [];
    for (var i = 0; i < inputs.length; i++)
      nums.push(inputs[i].value === '' ? NaN : Number(inputs[i].value));
    return nums;
  }
  function setTicketInputs(nums) {
    var inputs = document.querySelectorAll('.boleto-num');
    for (var i = 0; i < inputs.length && i < nums.length; i++) inputs[i].value = nums[i];
  }
  function readExtrasInputs() {
    var raw = function (id) {
      var input = el(id);
      return !input || input.value === '' ? null : Number(input.value);
    };
    return { mas: raw('boleto-mas'), supermas: raw('boleto-supermas') };
  }
  function setExtrasInputs(extras) {
    var norm = normalizeExtras(extras);
    if (el('boleto-mas')) el('boleto-mas').value = norm.mas === null ? '' : norm.mas;
    if (el('boleto-supermas'))
      el('boleto-supermas').value = norm.supermas === null ? '' : norm.supermas;
  }
  function runAnalysis(nums, extras) {
    if (extras === undefined) extras = readExtrasInputs();
    lastAnalysisState = { nums: nums.slice(), extras: extras };
    var res = analyzeTicket(nums, extras);
    lastAnalysis = res.error ? null : res;
    if (el('resultado-analisis')) el('resultado-analisis').innerHTML = renderAnalysis(res);
    return res;
  }
  if (el('analizar-boleto')) {
    el('analizar-boleto').addEventListener('click', function () {
      runAnalysis(readTicketInputs());
    });
  }

  // Compartir / copiar (con degradación elegante si no hay portapapeles)
  var feedbackState = {};
  function setFeedback(id, msg, isError, tpl, params) {
    var box = el(id);
    if (!box) return;
    box.textContent = msg;
    box.className = 'feedback' + (isError ? ' error' : ' ok');
    if (tpl) feedbackState[id] = { tpl: tpl, params: params || {}, isError: !!isError };
    else delete feedbackState[id];
  }
  function setFeedbackT(id, tpl, params, isError) {
    setFeedback(id, t(tpl, params), isError, tpl, params);
  }
  function reapplyFeedbacks() {
    Object.keys(feedbackState).forEach(function (id) {
      var f = feedbackState[id];
      setFeedback(id, t(f.tpl, f.params), f.isError, f.tpl, f.params);
    });
  }
  function copyText(text, feedbackId, okTpl) {
    var done = function () { setFeedbackT(feedbackId, okTpl, {}, false); };
    var fallback = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) { done(); return; }
      } catch (e) { /* sigue al prompt */ }
      if (typeof prompt !== 'undefined') {
        prompt(t('Copia este texto:'), text);
        setFeedbackT(feedbackId, 'Copia el texto del cuadro que se abrió.', {}, false);
      } else {
        setFeedbackT(feedbackId, 'No se pudo copiar automáticamente en este navegador.', {}, true);
      }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard &&
        navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }
  function analysisSummaryText(res, url) {
    var extrasTxt = extrasLabel(res.extras);
    var extraLine = function (det) {
      return det ? t('{label} {valor}: {veces} veces en {valores} valores ({pct}%), última vez {ultima}, atraso {atraso} sorteo(s); probabilidad exacta 1 en {den} ({prob}), igual que cualquier {label}.',
        { label: det.label, valor: det.valor, veces: det.veces, valores: det.valores,
          pct: fmtDec(det.pct, 1), ultima: det.ultima, atraso: det.atraso,
          den: det.denominador, prob: fmtPctEs(det.probabilidadPct) }) + '\n' : '';
    };
    var exactTxt = res.exactWithExtrasDates.length
      ? t(' (la combinación exacta{extras} salió el {fechas})',
          { extras: extrasTxt ? t(' con {extras}', { extras: extrasTxt }) : '',
            fechas: res.exactWithExtrasDates.join(', ') })
      : t(' (la combinación exacta{extras} nunca salió completa en el dataset)',
          { extras: extrasTxt ? t(' con {extras}', { extras: extrasTxt }) : '' });
    return t('LotoLeidsa Lab — análisis histórico de mi boleto') + '\n' +
      t('Boleto: {nums}{extras}',
        { nums: res.numeros.join(', '), extras: extrasTxt ? ' · ' + extrasTxt : '' }) + '\n' +
      t('Suma: {suma} · Pares: {pares}, impares: {impares}',
        { suma: res.suma, pares: res.pares, impares: res.impares }) + '\n' +
      extraLine(res.masDetalle) + extraLine(res.supermasDetalle) +
      t('Mejor coincidencia histórica: {best} aciertos en {total} sorteos{exact}',
        { best: res.bestMatch, total: res.total, exact: exactTxt }) + '\n' +
      t('Probabilidad exacta de 6/6: 1 en 3.838.380 (0,000026%), igual que cualquier boleto.') + '\n' +
      (extrasTxt
        ? t('Probabilidad conjunta exacta de 6/6 + {extras}: 1 en {den} ({pct}), igual para cualquier combinación.',
            { extras: extrasTxt, den: fmtIntEs(res.jointProbability.denominador),
              pct: fmtPctEs(res.jointProbability.pct) }) + '\n'
        : '') +
      t('Historia, no pronóstico: el pasado no cambia la probabilidad del próximo sorteo.') + '\n' +
      (url || buildShareUrl(res.numeros, null, res.extras));
  }
  if (el('compartir-boleto')) {
    el('compartir-boleto').addEventListener('click', function () {
      var res = analyzeTicket(readTicketInputs(), readExtrasInputs());
      if (res.error) {
        setFeedbackT('compartir-feedback', '⚠️ {error} Completa el boleto antes de compartirlo.',
          { error: res.errorTpl || res.error }, true);
        return;
      }
      copyText(buildShareUrl(res.numeros, null, res.extras), 'compartir-feedback',
        '✅ Enlace copiado: quien lo abra verá este boleto analizado. Misma probabilidad que cualquier boleto.');
    });
  }
  if (el('copiar-analisis')) {
    el('copiar-analisis').addEventListener('click', function () {
      var probe = analyzeTicket(readTicketInputs(), readExtrasInputs());
      var res = probe.error && lastAnalysis ? lastAnalysis
        : runAnalysis(readTicketInputs(), readExtrasInputs());
      if (!res || res.error) {
        setFeedbackT('compartir-feedback', '⚠️ Introduce primero un boleto válido de 6 números distintos (1–40).', {}, true);
        return;
      }
      copyText(analysisSummaryText(res), 'compartir-feedback', '✅ Análisis copiado en texto plano.');
    });
  }
  // Boleto recibido por enlace (?boleto=...): rellenar y analizar al cargar
  if (typeof location !== 'undefined' && location.search) {
    var fromUrl = parseBoletoParam(location.search);
    if (fromUrl && fromUrl.error) {
      setFeedbackT('compartir-feedback', '⚠️ {error}',
        { error: fromUrl.errorTpl || fromUrl.error }, true);
    } else if (fromUrl) {
      setTicketInputs(fromUrl.numeros);
      setExtrasInputs(fromUrl);
      runAnalysis(fromUrl.numeros, fromUrl);
      setFeedbackT('compartir-feedback',
        'Boleto cargado desde el enlace y analizado abajo. Historia, no pronóstico: 6/6 = 1 en 3.838.380.', {}, false);
    }
  }

  // Boletos guardados en localStorage (solo este navegador, orden de inserción)
  var STORAGE_KEY = 'lotoleidsa.tickets.v1';
  var MAX_SAVED = 50;
  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (t) {
        return t && typeof t.name === 'string' && Array.isArray(t.numeros) &&
          !analyzeTicket(t.numeros).error;
      }).map(function (t) {
        // Compatibilidad: entradas antiguas sin mas/supermas se conservan tal cual;
        // un mas/supermas inválido se descarta sin perder el boleto.
        var out = { name: t.name.slice(0, 60),
          numeros: t.numeros.slice().sort(function (a, b) { return a - b; }) };
        var m = validateExtra(t.mas, 12, 'Más');
        var s = validateExtra(t.supermas, 15, 'Súper Más');
        if (!m.error && m.valor !== null) out.mas = m.valor;
        if (!s.error && s.valor !== null) out.supermas = s.valor;
        return out;
      });
    } catch (e) { return null; } // null = almacenamiento no disponible
  }
  function persistSaved(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  function ticketSummary(nums, extras) { // descriptivo; ningún boleto tiene ventaja
    var sum = 0, evens = 0, freqSum = 0, best = 0;
    nums.forEach(function (x) {
      sum += x; if (x % 2 === 0) evens++; freqSum += freq[x];
    });
    draws.forEach(function (d) {
      var h = nums.filter(function (x) { return d.numeros.indexOf(x) >= 0; }).length;
      if (h > best) best = h;
    });
    var norm = normalizeExtras(extras);
    var det = function (st, v) {
      if (norm.error || v === null || v === undefined) return null;
      var s = st.numeros[v - 1];
      return { valor: v, veces: s.veces, pct: s.pct, ultima: s.ultima, atraso: s.atraso };
    };
    return { suma: sum, pares: evens, frecuenciaMedia: freqSum / 6,
      mejorCoincidencia: best, aciertosEsperados: 0.90,
      mas: norm.error ? null : norm.mas, supermas: norm.error ? null : norm.supermas,
      masDetalle: det(masStats, norm.mas), supermasDetalle: det(supermasStats, norm.supermas) };
  }
  function renderSaved() {
    var list = loadSaved();
    var ul = el('lista-guardados'), comp = el('comparacion-guardados');
    if (!ul || !comp) return;
    if (list === null) {
      ul.innerHTML = '';
      comp.innerHTML = t('<p class="small">El almacenamiento local no está disponible en este navegador (p. ej. modo privado), así que no se pueden guardar boletos.</p>');
      return;
    }
    if (!list.length) {
      ul.innerHTML = t('<li class="small">Todavía no has guardado ningún boleto.</li>');
      comp.innerHTML = '';
      return;
    }
    ul.innerHTML = list.map(function (tk, i) {
      var extrasTxt = extrasLabel(tk);
      return '<li><strong>' + escapeHtml(tk.name) + '</strong> ' + ballsHtml(tk.numeros) +
        extraBallHtml('Más', tk.mas, 'mas') + extraBallHtml('Súper Más', tk.supermas, 'supermas') +
        ' <span class="small">(' + tk.numeros.join(', ') +
        (extrasTxt ? ' · ' + extrasTxt : '') + ')</span>' +
        ' <button type="button" class="secondary" data-accion="cargar" data-indice="' + i +
        '" aria-label="' + escapeHtml(t('Cargar y analizar el boleto {name}', { name: tk.name })) +
        '">' + t('Cargar') + '</button>' +
        ' <button type="button" class="secondary" data-accion="borrar" data-indice="' + i +
        '" aria-label="' + escapeHtml(t('Borrar el boleto guardado {name}', { name: tk.name })) +
        '">' + t('Borrar') + '</button></li>';
    }).join('');
    comp.innerHTML = '<h4>' + t('Comparación descriptiva (sin ranking: ninguno tiene más probabilidad)') + '</h4>' +
      '<div class="table-wrap"><table><thead><tr><th>' + t('Nombre') + '</th><th>' +
      t('Números') + '</th><th>Más</th><th>Súper Más</th><th>' + t('Suma') + '</th>' +
      '<th>' + t('Pares') + '</th><th>' + t('Frecuencia media histórica') + '</th><th>' +
      t('Mejor coincidencia histórica') + '</th><th>' + t('Aciertos esperados/sorteo') +
      '</th></tr></thead><tbody>' +
      list.map(function (tk) {
        var s = ticketSummary(tk.numeros, tk);
        var cell = function (det) {
          return det ? t('{valor} ({veces} veces, atraso {atraso})',
            { valor: det.valor, veces: det.veces, atraso: det.atraso }) : '—';
        };
        return '<tr><td>' + escapeHtml(tk.name) + '</td><td>' + tk.numeros.join(', ') +
          '</td><td>' + cell(s.masDetalle) + '</td><td>' + cell(s.supermasDetalle) +
          '</td><td>' + s.suma + '</td><td>' + s.pares + '</td><td>' +
          t('{freq} veces', { freq: fmtDec(s.frecuenciaMedia, 1) }) + '</td><td>' +
          s.mejorCoincidencia + '</td><td>' + fmtDec(0.90, 2) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      t('<p class="small">Todos tienen la misma probabilidad exacta: 6/6 = 1 en 3.838.380; cualquier Más vale 1/12 y cualquier Súper Más 1/15. Las diferencias de la tabla son solo historia.</p>');
    if (typeof renderPremiosGuardados === 'function' && typeof PRIZE_ORDER !== 'undefined' && PRIZE_ORDER) renderPremiosGuardados();
  }
  if (el('guardar-boleto')) {
    el('guardar-boleto').addEventListener('click', function () {
      var res = analyzeTicket(readTicketInputs(), readExtrasInputs());
      if (res.error) {
        setFeedbackT('guardados-feedback', '⚠️ {error} Completa el boleto antes de guardarlo.',
          { error: res.errorTpl || res.error }, true);
        return;
      }
      var list = loadSaved();
      if (list === null) {
        setFeedbackT('guardados-feedback',
          '⚠️ El almacenamiento local no está disponible (p. ej. modo privado); no se pudo guardar.', {}, true);
        return;
      }
      if (list.length >= MAX_SAVED) {
        setFeedbackT('guardados-feedback', '⚠️ Ya tienes {max} boletos guardados; borra alguno primero.',
          { max: MAX_SAVED }, true);
        return;
      }
      var name = el('nombre-boleto') ? el('nombre-boleto').value.trim().slice(0, 60) : '';
      if (!name) name = t('Boleto {n}', { n: list.length + 1 });
      var entry = { name: name, numeros: res.numeros };
      if (res.mas !== null) entry.mas = res.mas;
      if (res.supermas !== null) entry.supermas = res.supermas;
      list.push(entry);
      if (!persistSaved(list)) {
        setFeedbackT('guardados-feedback', '⚠️ No se pudo guardar (almacenamiento no disponible o lleno).', {}, true);
        return;
      }
      if (el('nombre-boleto')) el('nombre-boleto').value = '';
      renderSaved();
      setFeedbackT('guardados-feedback',
        '✅ Guardado «{name}» en este navegador. Recuerda: misma probabilidad que cualquier boleto (6/6 = 1 en 3.838.380).',
        { name: name }, false);
    });
  }
  if (el('lista-guardados')) {
    el('lista-guardados').addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-accion]') : null;
      if (!btn) return;
      var list = loadSaved() || [];
      var idx = Number(btn.getAttribute('data-indice'));
      var ticket = list[idx];
      if (!ticket) return;
      if (btn.getAttribute('data-accion') === 'cargar') {
        setTicketInputs(ticket.numeros);
        setExtrasInputs(ticket);
        runAnalysis(ticket.numeros, ticket);
        setFeedbackT('guardados-feedback', 'Boleto «{name}» cargado y analizado arriba.',
          { name: ticket.name }, false);
        if (el('analizador') && el('analizador').scrollIntoView)
          el('analizador').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (btn.getAttribute('data-accion') === 'borrar') {
        list.splice(idx, 1);
        if (persistSaved(list)) {
          renderSaved();
          setFeedbackT('guardados-feedback', 'Boleto «{name}» borrado.',
            { name: ticket.name }, false);
        } else {
          setFeedbackT('guardados-feedback', '⚠️ No se pudo borrar (almacenamiento no disponible).', {}, true);
        }
      }
    });
  }
  renderSaved();

  // Comprobar el boleto actual contra un sorteo concreto del dataset
  var fechaSelect = el('fecha-comprobar');
  function renderFechaOptions() {
    if (!fechaSelect) return;
    var current = fechaSelect.value;
    fechaSelect.innerHTML = draws.slice().reverse().map(function (d) {
      return '<option value="' + d.fecha + '">' + fechaCorta(d.fecha) + ' (' + d.fecha +
        ') — ' + d.numeros.join(', ') + '</option>';
    }).join('');
    if (current) fechaSelect.value = current;
  }
  renderFechaOptions();
  var lastCheck = null;
  function renderCheck(nums, extras, fecha) {
    var box = el('resultado-comprobacion');
    if (!box) return;
    var res = analyzeTicket(nums, extras);
    if (res.error) {
      box.innerHTML = '<p class="error">' +
        t('⚠️ {error} Completa el boleto antes de comprobarlo.',
          { error: res.errorTpl || res.error }) + '</p>';
      return;
    }
    var draw = draws.find(function (d) { return d.fecha === fecha; });
    if (!draw) {
      box.innerHTML = '<p class="error">' +
        t('⚠️ No hay sorteo registrado el {fecha} en este dataset.',
          { fecha: escapeHtml(fecha) }) + '</p>';
      return;
    }
    var hits = res.numeros.filter(function (x) { return draw.numeros.indexOf(x) >= 0; });
    var extraCheck = function (label, mine, drawn) {
      if (mine === null || mine === undefined) return '';
      if (drawn === null || drawn === undefined)
        return t('<li><strong>{label}:</strong> tu {mine} — sin dato en ese sorteo del dataset, no se puede comprobar.</li>',
          { label: label, mine: mine });
      return t('<li><strong>{label}:</strong> tu {mine} vs. {drawn} del sorteo — <strong>{result}</strong> (probabilidad exacta de acertarlo: 1 en {den}, igual que cualquier {label}).</li>',
        { label: label, mine: mine, drawn: drawn,
          result: t(mine === drawn ? 'acierto ✅' : 'sin acierto'),
          den: label === 'Más' ? 12 : 15 });
    };
    var extrasHtml = extraCheck('Más', res.mas, draw.mas) +
      extraCheck('Súper Más', res.supermas, draw.supermas);
    box.innerHTML = '<p><strong>' + fechaLarga(draw.fecha) + ':</strong> ' +
      ballsHtml(draw.numeros, hits) + ' · Más ' +
      (draw.mas === null ? '—' : draw.mas) + ' · Súper Más ' +
      (draw.supermas === null ? '—' : draw.supermas) + '</p>' +
      '<p>' + t('Tu boleto ({nums}{extras}) habría tenido <strong>{hits} acierto(s)</strong>{list}.',
        { nums: res.numeros.join(', '),
          extras: extrasLabel(res.extras) ? ' · ' + extrasLabel(res.extras) : '',
          hits: hits.length, list: hits.length ? ': ' + hits.join(', ') : '' }) + '</p>' +
      (extrasHtml ? '<ul>' + extrasHtml + '</ul>' : '') +
      t('<p class="small">Historia, no pronóstico: ese resultado pasado no cambia tu probabilidad en el próximo sorteo (6/6 = 1 en 3.838.380, igual que cualquier boleto).</p>');
  }
  if (el('comprobar-fecha')) {
    el('comprobar-fecha').addEventListener('click', function () {
      lastCheck = { nums: readTicketInputs(), extras: readExtrasInputs(),
        fecha: fechaSelect ? fechaSelect.value : '' };
      renderCheck(lastCheck.nums, lastCheck.extras, lastCheck.fecha);
    });
  }

  // Calculadora de probabilidad exacta: P(6/6 con n boletos distintos) = n / C(40,6)
  var TOTAL_COMBOS = 3838380, TICKET_PRICE = 50;
  function multiTicketProbability(n) {
    if (!Number.isInteger(n) || n < 1 || n > TOTAL_COMBOS)
      return errResult('Introduce un entero entre 1 y 3.838.380 boletos distintos.');
    return { boletos: n, probabilidadPct: n / TOTAL_COMBOS * 100,
      costo: n * TICKET_PRICE, unoEn: TOTAL_COMBOS / n };
  }
  function ticketsForProbability(pct) {
    var n = Math.ceil(pct / 100 * TOTAL_COMBOS);
    return { boletos: n, costo: n * TICKET_PRICE };
  }
  function fmtInt(x) { return fmtIntEs(x); }
  var lastCalcN = null;
  function renderCalc(n) {
    if (!el('resultado-calculadora')) return;
    var res = multiTicketProbability(n);
    el('resultado-calculadora').innerHTML = res.error
      ? '<p class="error">⚠️ ' + res.error + '</p>'
      : '<p>' + t('Con <strong>{n}</strong> boleto(s) distinto(s): probabilidad de pegar los 6 = <strong>{pct}</strong> (1 en {unoEn}), costo <strong>RD${costo}</strong>. Es la misma probabilidad por boleto para cualquier combinación: solo sube comprando más combinaciones distintas. (Boleto base de RD$50; con Más RD$100 y con Súper Más RD$200 por jugada, ficha oficial de Leidsa.)',
          { n: fmtInt(res.boletos), pct: fmtPct(res.probabilidadPct),
            unoEn: fmtInt(res.unoEn), costo: fmtInt(res.costo) }) + '</p>';
  }
  if (el('calcular-probabilidad')) {
    el('calcular-probabilidad').addEventListener('click', function () {
      lastCalcN = Number(el('num-boletos').value);
      renderCalc(lastCalcN);
    });
  }

  // Simulador Monte Carlo: juega el boleto sugerido en sorteos aleatorios.
  // Es una simulación del azar, NO una predicción.
  function simulate(ticket, drawsCount, rng) {
    rng = rng || Math.random;
    var dist = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, totalHits = 0, best = 0;
    var set = {};
    ticket.forEach(function (x) { set[x] = true; });
    for (var i = 0; i < drawsCount; i++) {
      var pool = []; for (var j = 1; j <= 40; j++) pool.push(j);
      var hits = 0;
      for (var k = 0; k < 6; k++) {
        var m = k + Math.floor(rng() * (40 - k)), t = pool[k];
        pool[k] = pool[m]; pool[m] = t;
        if (set[pool[k]]) hits++;
      }
      dist[hits]++; totalHits += hits; if (hits > best) best = hits;
    }
    return { sorteos: drawsCount, dist: dist, media: totalHits / drawsCount,
      maximo: best, pctAlMenos3: (dist[3] + dist[4] + dist[5] + dist[6]) / drawsCount * 100 };
  }
  var lastSim = null;
  function renderSim(res) {
    if (!el('resultado-simulacion')) return;
    el('resultado-simulacion').innerHTML =
      '<p>' + t('Boleto jugado: <strong>{nums}</strong> en {n} sorteos simulados.',
        { nums: sugerido.join(', '), n: fmtInt(res.sorteos) }) + '</p>' +
      '<div class="table-wrap"><table><thead><tr><th>' + t('Aciertos') + '</th><th>' +
      t('Veces') + '</th><th>%</th></tr></thead><tbody>' +
      [6, 5, 4, 3, 2, 1, 0].map(function (h) {
        return '<tr><td>' + h + '</td><td>' + fmtInt(res.dist[h]) + '</td><td>' +
          fmtDec(res.dist[h] / res.sorteos * 100, 3) + '%</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p>' + t('Media: <strong>{media} aciertos/sorteo</strong> (esperado por azar: 0,900) · Máximo: <strong>{max}</strong> · Al menos 3 aciertos: <strong>{pct}</strong> (teórico: 3,343%).',
        { media: fmtDec(res.media, 3), max: res.maximo,
          pct: fmtDec(res.pctAlMenos3, 3) + '%' }) + '</p>' +
      t('<p class="small">⚠️ Simulación del azar, no predicción: cualquier otro boleto daría la misma distribución. Pegar los 6 sigue siendo 0,000026% por sorteo.</p>');
  }
  if (el('simular')) {
    el('simular').addEventListener('click', function () {
      lastSim = simulate(sugerido, 10000);
      renderSim(lastSim);
    });
  }

  // Rankings
  var calientes = stats.slice().sort(function (a, b) { return b.veces - a.veces || a.n - b.n; }).slice(0, 5);
  var frios = stats.slice().sort(function (a, b) { return a.veces - b.veces || a.n - b.n; }).slice(0, 5);
  function renderRankings() {
    var item = function (x) {
      return '<li>' + t('<strong>{n}</strong> — {veces} veces ({pct}% de los sorteos)',
        { n: x.n, veces: x.veces, pct: fmtDec(x.pct, 1) }) + '</li>';
    };
    if (el('top-calientes')) el('top-calientes').innerHTML = calientes.map(item).join('');
    if (el('top-frios')) el('top-frios').innerHTML = frios.map(item).join('');
  }
  renderRankings();

  // Tabla de frecuencia
  var maxFreq = Math.max.apply(null, stats.map(function (s) { return s.veces; }));
  function renderFreqTable() {
    if (!el('tabla-frecuencia')) return;
    el('tabla-frecuencia').querySelector('tbody').innerHTML = stats.map(function (x) {
      var w = Math.round(x.veces / maxFreq * 100);
      return '<tr><td><button type="button" class="num-btn" data-numero="' + x.n +
        '" aria-label="' + t('Ver detalle del número {n}', { n: x.n }) + '">' + x.n +
        '</button></td><td>' + x.veces + '</td><td>' +
        fmtDec(x.pct, 1) + '%</td><td>' + (x.desv >= 0 ? '+' : '') + fmtDec(x.desv, 1) +
        '</td><td>' + x.ultima + '</td><td>' + x.atraso + '</td><td><span class="bar" data-w="' +
        w + '"></span></td></tr>';
    }).join('');
    applyBarStyles(el('tabla-frecuencia'));
  }
  renderFreqTable();

  // Gráfico de barras en canvas (colores según tema)
  function drawChart() {
  var canvas = el('chart');
  if (canvas && canvas.getContext) {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var W = canvas.width, H = canvas.height, pad = 30;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = dark ? '#cbd5e1' : '#475569'; ctx.font = '11px Arial';
    ctx.fillText(t('Frecuencia por número (esperado: {expected})',
      { expected: fmtDec(expected, 1) }), pad, 16);
    var bw = (W - pad * 2) / 40;
    stats.forEach(function (s, i) {
      var h = (s.veces / maxFreq) * (H - 70);
      var x = pad + i * bw, y = H - 30 - h;
      ctx.fillStyle = s.n === 22 ? '#b45309' : '#facc15';
      ctx.fillRect(x + 1, y, bw - 2, h);
      ctx.fillStyle = dark ? '#f1f5f9' : '#1e293b';
      if (i % 2 === 0) ctx.fillText(String(s.n), x + 1, H - 12);
    });
    ctx.strokeStyle = dark ? '#fca5a5' : '#dc2626'; ctx.setLineDash([5, 4]);
    var yExp = H - 30 - (expected / maxFreq) * (H - 70);
    ctx.beginPath(); ctx.moveTo(pad, yExp); ctx.lineTo(W - pad, yExp); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = dark ? '#fca5a5' : '#dc2626';
    ctx.fillText(t('esperado {expected}', { expected: fmtDec(expected, 1) }), W - 110, yExp - 4);
  }
  }
  drawChart();

  // Tabla de todos los sorteos (más reciente primero)
  function renderDrawsTable() {
    if (!el('tabla-sorteos')) return;
    el('tabla-sorteos').querySelector('tbody').innerHTML = draws.slice().reverse().map(function (d) {
      return '<tr><td>' + d.fecha + '</td><td>' + ballsHtml(d.numeros) + '</td><td>' +
        (d.mas === null ? '—' : d.mas) + '</td><td>' + (d.supermas === null ? '—' : d.supermas) + '</td></tr>';
    }).join('');
  }
  renderDrawsTable();

  // Buscador por fecha
  var lastSearch = null;
  function renderSearch(f) {
    var d = draws.find(function (x) { return x.fecha === f; });
    el('resultado-busqueda').innerHTML = d
      ? '<strong>' + fechaLarga(d.fecha) + ' (' + d.fecha + '):</strong> ' +
        d.numeros.join(', ') + ' · Más ' +
        (d.mas === null ? '—' : d.mas) + ' · Súper Más ' + (d.supermas === null ? '—' : d.supermas)
      : t('No hay sorteo registrado el {fecha} en este dataset{rango}',
          { fecha: escapeHtml(f),
            rango: total ? ' (' + fechaCorta(draws[0].fecha) + ' – ' +
              fechaCorta(draws[total - 1].fecha) + ').' : '.' });
  }
  function buscar() {
    lastSearch = el('fecha').value;
    renderSearch(lastSearch);
  }
  if (el('buscar')) el('buscar').addEventListener('click', buscar);

  // Cuenta atrás dinámica: próximo mié/sáb 20:55 America/Santo_Domingo (UTC-4).
  // Al pasar un sorteo, nextDrawDate salta automáticamente al siguiente.
  function tick() {
    var box = el('countdown');
    if (!box) return;
    var now = new Date();
    var target = nextDrawDate(now);
    var diff = target.getTime() - now.getTime();
    var dias = Math.floor(diff / 86400000), horas = Math.floor(diff % 86400000 / 3600000);
    var mins = Math.floor(diff % 3600000 / 60000), segs = Math.floor(diff % 60000 / 1000);
    box.textContent = currentLang === 'en'
      ? t('Próximo sorteo: {fecha}, 8:55 p. m. (hora de Rep. Dom.) — faltan {dias} día(s), {horas} h, {mins} min, {segs} s.',
          { fecha: fechaSorteoLarga(target), dias: dias, horas: horas, mins: mins, segs: segs })
      : 'Próximo sorteo: ' + fechaSorteoLarga(target) +
        ', 8:55 p. m. (hora de Rep. Dom.) — faltan ' +
        dias + (dias === 1 ? ' día, ' : ' días, ') + horas + ' h, ' + mins + ' min, ' + segs + ' s.';
  }
  tick(); setInterval(tick, 1000);


  // ---------- v1.5.0: tema, PWA, gráficas y detalle por número ----------
  var THEME_KEY = 'lotoleidsa.theme';
  function currentTheme() {
    try {
      var t = document.documentElement.getAttribute('data-theme');
      return t === 'dark' ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  }
  function applyTheme(theme, persist) {
    theme = theme === 'dark' ? 'dark' : 'light';
    try { document.documentElement.setAttribute('data-theme', theme); } catch (e) {}
    if (persist) { try { localStorage.setItem(THEME_KEY, theme); } catch (e) {} }
    var btn = el('tema-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.textContent = t(theme === 'dark' ? '☀️ Tema claro' : '🌙 Tema oscuro');
    }
    if (typeof drawChart === 'function') drawChart();
    return theme;
  }
  if (el('tema-toggle')) {
    applyTheme(currentTheme(), false);
    el('tema-toggle').addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  // PWA: registro del service worker + botón de instalación
  var deferredInstallPrompt = null;
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      deferredInstallPrompt = ev;
      var b = el('instalar-app');
      if (b) b.hidden = false;
    });
    window.addEventListener('appinstalled', function () {
      deferredInstallPrompt = null;
      var b = el('instalar-app');
      if (b) b.hidden = true;
    });
  }
  if (el('instalar-app')) {
    el('instalar-app').addEventListener('click', function () {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      if (deferredInstallPrompt.userChoice) {
        deferredInstallPrompt.userChoice.then(function () {
          deferredInstallPrompt = null;
          el('instalar-app').hidden = true;
        });
      }
    });
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.serviceWorker &&
        typeof location !== 'undefined' &&
        (location.protocol === 'https:' || location.hostname === 'localhost' ||
         location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  } catch (e) { /* sin service worker: la web sigue funcionando igual */ }

  // --- Cálculos descriptivos (puros, probables en harness) ---
  function numberDetail(n) {
    n = Number(n);
    if (!isFinite(n) || Math.floor(n) !== n || n < 1 || n > 40) return null;
    var idx = [], years = {}, co = {};
    draws.forEach(function (d, i) {
      if (d.numeros.indexOf(n) < 0) return;
      idx.push(i);
      var y = d.fecha.slice(0, 4);
      years[y] = (years[y] || 0) + 1;
      d.numeros.forEach(function (x) { if (x !== n) co[x] = (co[x] || 0) + 1; });
    });
    var gaps = [];
    for (var i = 1; i < idx.length; i++) gaps.push(idx[i] - idx[i - 1]);
    var st = stats[n - 1];
    return {
      n: n, veces: st.veces, pct: st.pct, ultima: st.ultima, atraso: st.atraso,
      esperado: expected,
      huecoMedio: gaps.length ? gaps.reduce(function (a, b) { return a + b; }, 0) / gaps.length : null,
      huecoMax: gaps.length ? Math.max.apply(null, gaps) : null,
      porAnio: years,
      coocurrencias: Object.keys(co).map(function (x) {
        return { n: Number(x), veces: co[x] };
      }).sort(function (a, b) { return b.veces - a.veces || a.n - b.n; }).slice(0, 5),
      recientes: idx.slice(-8).reverse().map(function (i) { return draws[i].fecha; })
    };
  }
  function pairCounts() {
    var matrix = [], a, b;
    for (a = 0; a <= 40; a++) { matrix.push([]); for (b = 0; b <= 40; b++) matrix[a].push(0); }
    draws.forEach(function (d) {
      for (var i = 0; i < 6; i++) for (var j = i + 1; j < 6; j++) {
        matrix[d.numeros[i]][d.numeros[j]]++;
        matrix[d.numeros[j]][d.numeros[i]]++;
      }
    });
    var max = { a: null, b: null, veces: -1 };
    for (a = 1; a <= 40; a++) for (b = a + 1; b <= 40; b++) {
      if (matrix[a][b] > max.veces) max = { a: a, b: b, veces: matrix[a][b] };
    }
    return { matrix: matrix, max: max, esperado: total * 15 / 780 };
  }
  function rollingCounts(windowSize) {
    var w = Math.min(windowSize, total);
    var slice = draws.slice(total - w), counts = {};
    for (var n = 1; n <= 40; n++) counts[n] = 0;
    slice.forEach(function (d) {
      d.numeros.forEach(function (x) { counts[x]++; });
    });
    var rows = stats.map(function (s) {
      var pctW = w ? counts[s.n] / w * 100 : 0;
      return { n: s.n, vecesVentana: counts[s.n], pctVentana: pctW,
        pctHistorico: s.pct, diferencia: pctW - s.pct };
    });
    return { ventana: w, totalVentana: w * 6, filas: rows,
      suben: rows.slice().sort(function (x, y) { return y.diferencia - x.diferencia || x.n - y.n; }).slice(0, 5),
      bajan: rows.slice().sort(function (x, y) { return x.diferencia - y.diferencia || x.n - y.n; }).slice(0, 5) };
  }
  function sumHistogram(binWidth) {
    binWidth = binWidth || 10;
    var sums = draws.map(function (d) {
      return d.numeros.reduce(function (a, b) { return a + b; }, 0);
    });
    if (!sums.length) return { bins: [], media: 0, teorica: 123, total: 0 };
    var min = Math.floor(Math.min.apply(null, sums) / binWidth) * binWidth;
    var max = Math.max.apply(null, sums);
    var bins = [];
    for (var lo = min; lo <= max; lo += binWidth) {
      bins.push({ desde: lo, hasta: lo + binWidth - 1, veces: 0 });
    }
    sums.forEach(function (s) { bins[Math.floor((s - min) / binWidth)].veces++; });
    return { bins: bins, total: sums.length, teorica: 123,
      media: sums.reduce(function (a, b) { return a + b; }, 0) / sums.length };
  }
  function heatmapData(mode) {
    return stats.map(function (s) {
      return { n: s.n, valor: mode === 'atraso' ? s.atraso : s.veces,
        veces: s.veces, atraso: s.atraso };
    });
  }

  // --- Render: mapa de calor + detalle ---
  var heatmapMode = 'frecuencia', selectedNumber = null;
  function heatColor(t, mode) {
    var hue = mode === 'atraso' ? 210 : 42;
    var light = 90 - Math.max(0, Math.min(1, t)) * 46;
    return 'hsl(' + hue + ',85%,' + light.toFixed(0) + '%)';
  }
  function renderHeatmap() {
    var box = el('heatmap');
    if (!box) return;
    var data = heatmapData(heatmapMode);
    var vals = data.map(function (d) { return d.valor; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    box.innerHTML = data.map(function (d) {
      var intensity = hi === lo ? 0 : (d.valor - lo) / (hi - lo);
      var label = heatmapMode === 'atraso'
        ? t('{atraso} sorteos sin salir', { atraso: d.atraso })
        : t('{veces} veces', { veces: d.veces });
      return '<button type="button" class="heat-cell' +
        (d.n === selectedNumber ? ' selected' : '') + '" data-numero="' + d.n +
        '" data-bg="' + heatColor(intensity, heatmapMode) +
        '" aria-label="' + t('Número {n}: {label}. Ver detalle',
          { n: d.n, label: label }) + '">' +
        d.n + '<small>' + d.valor + '</small></button>';
    }).join('');
    applyBarStyles(box);
    var bf = el('heatmap-frecuencia'), ba = el('heatmap-atraso');
    if (bf) bf.setAttribute('aria-pressed', heatmapMode === 'frecuencia' ? 'true' : 'false');
    if (ba) ba.setAttribute('aria-pressed', heatmapMode === 'atraso' ? 'true' : 'false');
    var leg = el('heatmap-leyenda');
    if (leg) leg.textContent = t(heatmapMode === 'atraso'
        ? 'Color más intenso = más sorteos sin salir (atraso histórico). '
        : 'Color más intenso = más frecuente en la historia. ') +
      t('La tabla de frecuencia de arriba es la alternativa en texto de este gráfico. Ni la frecuencia ni el atraso cambian la probabilidad del próximo sorteo (15% por número).');
  }
  function renderNumberDetail(n) {
    var box = el('detalle-numero'), d = numberDetail(n);
    if (!box || !d) return null;
    selectedNumber = d.n;
    var years = Object.keys(d.porAnio).sort().map(function (y) {
      return y + ': ' + d.porAnio[y];
    }).join(' · ') || '—';
    box.innerHTML =
      '<h4>' + t('Detalle histórico del número {n}', { n: d.n }) + '</h4>' +
      '<div class="detail-grid">' +
      t('<span><strong>Veces:</strong> {veces} ({pct}% de los sorteos; esperado {esperado})</span>',
        { veces: d.veces, pct: fmtDec(d.pct, 1), esperado: fmtDec(d.esperado, 1) }) +
      t('<span><strong>Última vez:</strong> {ultima}</span>', { ultima: d.ultima }) +
      t('<span><strong>Atraso:</strong> {atraso} sorteos</span>', { atraso: d.atraso }) +
      t('<span><strong>Hueco medio/máx:</strong> {medio} / {max} sorteos</span>',
        { medio: d.huecoMedio === null ? '—' : fmtDec(d.huecoMedio, 1),
          max: d.huecoMax === null ? '—' : d.huecoMax }) +
      t('<span><strong>Por año:</strong> {years}</span>', { years: years }) +
      t('<span><strong>Probabilidad próximo sorteo:</strong> 15% (6/40), igual que cualquier número</span>') +
      '</div>' +
      '<p>' + t('<strong>Suele salir junto a:</strong> {list}.',
        { list: d.coocurrencias.map(function (c) {
            return '<button type="button" class="num-btn" data-numero="' + c.n +
              '" aria-label="' + t('Ver detalle del número {n}', { n: c.n }) + '">' + c.n +
              '</button> ' + t('({veces} veces)', { veces: c.veces });
          }).join(', ') }) + '</p>' +
      t('<p class="small"><strong>Apariciones recientes:</strong> {fechas}. Historia descriptiva, no predicción.</p>',
        { fechas: d.recientes.join(', ') });
    renderHeatmap();
    return d;
  }
  function selectNumber(n, updateUrl) {
    var d = renderNumberDetail(n);
    if (!d) return null;
    if (updateUrl) {
      try {
        var params = new URLSearchParams(location.search);
        params.set('numero', String(d.n));
        history.replaceState(null, '', location.pathname + '?' + params.toString() + location.hash);
      } catch (e) {}
    }
    return d;
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && !(t.getAttribute && t.getAttribute('data-numero'))) t = t.parentNode;
      if (t) {
        selectNumber(Number(t.getAttribute('data-numero')), true);
        // El detalle vive en Estadísticas (v1.7.0): llevar allí al usuario.
        if (typeof activateTab === 'function' && currentTab !== 'estadisticas')
          activateTab('estadisticas', { push: true, scroll: false });
      }
    });
  }
  if (el('heatmap-frecuencia')) el('heatmap-frecuencia').addEventListener('click', function () {
    heatmapMode = 'frecuencia'; renderHeatmap();
  });
  if (el('heatmap-atraso')) el('heatmap-atraso').addEventListener('click', function () {
    heatmapMode = 'atraso'; renderHeatmap();
  });
  renderHeatmap();
  try {
    var numeroParam = (typeof location !== 'undefined')
      ? getParam(location.search, 'numero') : null;
    if (numeroParam !== null && numberDetail(Number(numeroParam))) {
      selectNumber(Number(numeroParam), false);
    }
  } catch (e) {}

  // --- Render: histograma de sumas ---
  function renderHistogram() {
    var box = el('histograma-sumas');
    if (!box) return;
    var h = sumHistogram(10), W = 900, H = 300, pad = 44;
    var maxV = Math.max.apply(null, h.bins.map(function (b) { return b.veces; }).concat([1]));
    var minX = h.bins.length ? h.bins[0].desde : 0;
    var maxX = h.bins.length ? h.bins[h.bins.length - 1].hasta + 1 : 1;
    var x = function (v) { return pad + (v - minX) / (maxX - minX) * (W - pad * 2); };
    var bw = (W - pad * 2) / Math.max(1, h.bins.length);
    var bars = h.bins.map(function (b, i) {
      var bh = b.veces / maxV * (H - 80), bx = pad + i * bw, by = H - 44 - bh;
      return '<rect x="' + (bx + 1).toFixed(1) + '" y="' + by.toFixed(1) +
        '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + bh.toFixed(1) +
        '" fill="#facc15" stroke="#b45309"><title>' +
        t('Suma {desde}–{hasta}: {veces} sorteos',
          { desde: b.desde, hasta: b.hasta, veces: b.veces }) + '</title></rect>' +
        '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (by - 4).toFixed(1) +
        '" font-size="12" text-anchor="middle">' + b.veces + '</text>' +
        '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (H - 26) +
        '" font-size="11" text-anchor="middle">' + b.desde + '</text>';
    }).join('');
    box.innerHTML = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H +
      '" role="img" aria-label="' +
      t('Histograma de la suma de los 6 números en {total} sorteos; media observada {media}, media teórica 123',
        { total: h.total, media: fmtDec(h.media, 1) }) + '">' + bars +
      '<line class="axis" x1="' + pad + '" y1="' + (H - 44) + '" x2="' + (W - pad) +
      '" y2="' + (H - 44) + '"/>' +
      '<line class="mean-line" x1="' + x(h.teorica).toFixed(1) + '" y1="18" x2="' +
      x(h.teorica).toFixed(1) + '" y2="' + (H - 44) + '"/>' +
      '<text x="' + (x(h.teorica) + 6).toFixed(1) + '" y="30" font-size="13">' +
      t('media teórica 123') + '</text>' +
      '<text x="' + pad + '" y="' + (H - 6) + '" font-size="12">' +
      t('Suma de los 6 números (rangos de 10)') + '</text>' +
      '</svg>';
    var res = el('histograma-resumen');
    if (res) res.textContent = t(
      'Media observada: {media} frente a 123,0 teórica en {total} sorteos. La forma es la campana esperada por azar; una suma «típica» no tiene más probabilidad de ganar.',
      { media: fmtDec(h.media, 1), total: h.total });
  }
  renderHistogram();

  // --- Render: ventana móvil ---
  var rollingWindow = 30;
  function renderRolling() {
    var box = el('ventana-movil');
    if (!box) return;
    var r = rollingCounts(rollingWindow);
    var row = function (f) {
      var wpx = Math.min(120, Math.abs(f.diferencia) * 6);
      return '<tr><td><button type="button" class="num-btn" data-numero="' + f.n +
        '" aria-label="' + t('Ver detalle del número {n}', { n: f.n }) + '">' + f.n +
        '</button></td><td>' +
        f.vecesVentana + ' (' + fmtDec(f.pctVentana, 1) + '%)</td><td>' +
        fmtDec(f.pctHistorico, 1) + '%</td><td>' +
        t('{diff} pp', { diff: (f.diferencia >= 0 ? '+' : '') + fmtDec(f.diferencia, 1) }) +
        ' <span class="rolling-bar' + (f.diferencia < 0 ? ' down' : '') +
        '" data-w="' + wpx.toFixed(0) + '"></span></td></tr>';
    };
    var head = '<div class="table-wrap"><table><thead><tr><th>' + t('Número') +
      '</th><th>' + t('En ventana') + '</th><th>' + t('Histórico') + '</th><th>' +
      t('Diferencia') + '</th></tr></thead><tbody>';
    box.innerHTML =
      '<div class="two-col"><div><h4>' +
      t('Más por encima de su histórico (últimos {n})', { n: r.ventana }) + '</h4>' +
      head + r.suben.map(row).join('') + '</tbody></table></div></div>' +
      '<div><h4>' + t('Más por debajo de su histórico (últimos {n})', { n: r.ventana }) +
      '</h4>' + head + r.bajan.map(row).join('') + '</tbody></table></div></div></div>';
    applyBarStyles(box);
    var b30 = el('ventana-30'), b90 = el('ventana-90');
    if (b30) b30.setAttribute('aria-pressed', rollingWindow === 30 ? 'true' : 'false');
    if (b90) b90.setAttribute('aria-pressed', rollingWindow === 90 ? 'true' : 'false');
  }
  if (el('ventana-30')) el('ventana-30').addEventListener('click', function () {
    rollingWindow = 30; renderRolling();
  });
  if (el('ventana-90')) el('ventana-90').addEventListener('click', function () {
    rollingWindow = 90; renderRolling();
  });
  renderRolling();

  // --- Render: mapa de pares 40×40 ---
  function renderPairs() {
    var box = el('heatmap-pares');
    if (!box) return;
    var p = pairCounts(), cell = 15, off = 26, size = off + 40 * cell + 4;
    var parts = ['<svg class="chart-svg" viewBox="0 0 ' + size + ' ' + size +
      '" role="img" aria-label="' +
      t('Mapa de calor de pares: veces que cada pareja de números salió junta. Esperado por azar {esperado} por pareja; máximo {a}-{b} con {veces} veces',
        { esperado: fmtDec(p.esperado, 2), a: p.max.a, b: p.max.b, veces: p.max.veces }) +
      '">'];
    for (var a = 1; a <= 40; a++) {
      parts.push('<text x="' + (off + (a - 1) * cell + cell / 2) + '" y="16" ' +
        'font-size="9" text-anchor="middle">' + a + '</text>');
      parts.push('<text x="' + (off - 4) + '" y="' + (off + (a - 1) * cell + cell - 4) +
        '" font-size="9" text-anchor="end">' + a + '</text>');
      for (var b = 1; b <= 40; b++) {
        var x = off + (b - 1) * cell, y = off + (a - 1) * cell;
        if (a === b) {
          parts.push('<rect x="' + x + '" y="' + y + '" width="' + cell +
            '" height="' + cell + '" fill="none" stroke="currentColor" stroke-opacity="0.25"/>');
        } else {
          var v = p.matrix[a][b];
          var intensity = p.max.veces ? v / p.max.veces : 0;
          var isMax = (a === p.max.a && b === p.max.b) || (a === p.max.b && b === p.max.a);
          parts.push('<rect x="' + x + '" y="' + y + '" width="' + cell +
            '" height="' + cell + '" fill="' + heatColor(intensity, 'frecuencia') + '"' +
            (isMax ? ' stroke="#dc2626" stroke-width="2"' : '') +
            '><title>' + t('Par {a}-{b}: {veces} veces (esperado {esperado})',
              { a: Math.min(a, b), b: Math.max(a, b), veces: v,
                esperado: fmtDec(p.esperado, 2) }) + '</title></rect>');
        }
      }
    }
    parts.push('</svg>');
    box.innerHTML = parts.join('');
    var res = el('pares-resumen');
    if (res) res.textContent = t(
      'Esperado por azar: {esperado} veces por pareja (780 parejas). La más repetida es {a}-{b} con {veces} veces (marcada en rojo), normal al mirar tantas parejas. Ninguna pareja tiene ventaja en el próximo sorteo.',
      { esperado: fmtDec(p.esperado, 2), a: p.max.a, b: p.max.b, veces: p.max.veces });
  }
  renderPairs();

  // --- v1.6.0: widget embebible + cambio de idioma ---
  if (el('copiar-widget')) {
    el('copiar-widget').addEventListener('click', function () {
      copyText(widgetSnippet(), 'widget-feedback',
        '✅ Código del widget copiado: pégalo en tu sitio. El aviso de historia, no pronóstico va fijo dentro del widget.');
    });
  }
  // Al alternar idioma se re-renderiza todo lo dinámico conservando el estado:
  // inputs del analizador, resultado, guardados, número seleccionado, modo del
  // mapa de calor, ventana móvil, tema y demás resultados ya mostrados.

  // ---------- v1.8.0: Premios (categorías + comprobador) ----------
  // Precios y formas de ganar según la ficha oficial de Leidsa
  // (leidsa.com/play/draw/leidsa-loto, consultada el 2026-12-12):
  // Loto RD$50, Más RD$100, Súper Más RD$200 por jugada; se gana con
  // 6/5/4/3 aciertos y el Más/Súper Más añade formas (19 en total).
  // Los MONTOS no están en la ficha oficial (dividendos variables):
  // aquí solo se muestran categorías y probabilidades exactas, nunca
  // montos como oficiales o garantizados. Historia, no pronóstico.
  function prizePatternProb(h, masHit, supermasHit) {
    // masHit/supermasHit: true, false o null (no aplica en la modalidad).
    var p = probabilities()[h] / 100; // hipergeométrica exacta
    if (masHit === true) p *= 1 / 12;
    else if (masHit === false) p *= 11 / 12;
    if (supermasHit === true) p *= 1 / 15;
    else if (supermasHit === false) p *= 14 / 15;
    return p;
  }
  function prizeCategories() {
    var cats = [];
    var add = function (modalidad, h, mas, supermas, tipo) {
      var etiqueta = String(h) +
        (mas === null ? '' : '+' + (mas ? 1 : 0)) +
        (supermas === null ? '' : '+' + (supermas ? 1 : 0));
      cats.push({ modalidad: modalidad, etiqueta: etiqueta, h: h,
        mas: mas, supermas: supermas, tipo: tipo,
        probabilidad: prizePatternProb(h, mas, supermas) });
    };
    var DIV = 'Dividendo variable según el sorteo; monto no publicado en la ficha oficial, verifica el vigente con Leidsa';
    [6, 5, 4, 3].forEach(function (h) {
      add('loto', h, null, null, h === 6
        ? 'Acumulado que se reparte entre los boletos con 6 aciertos' : DIV);
    });
    [6, 5, 4, 3].forEach(function (h) {
      add('mas', h, true, null, h === 6
        ? 'Premio mayor del Más, que se reparte entre los boletos con 6+1' : DIV);
    });
    [6, 5, 4, 3].forEach(function (h) { add('supermas', h, false, true, DIV); });
    [6, 5, 4, 3, 2, 1, 0].forEach(function (h) {
      add('supermas', h, true, true, h === 6
        ? 'Premio mayor del Súper Más, que se reparte entre los boletos con 6+1+1' : DIV);
    });
    return cats; // 4 + 4 + 11 = 19 formas de ganar
  }
  var PRIZE_ORDER = {
    loto: ['6', '5', '4', '3'],
    mas: ['6+1', '6', '5+1', '5', '4+1', '4', '3+1', '3'],
    supermas: ['6+1+1', '6+1', '6+0+1', '6', '5+1+1', '5+1', '5+0+1', '5',
      '4+1+1', '4+1', '4+0+1', '4', '3+1+1', '3+1', '3+0+1', '3',
      '2+1+1', '1+1+1', '0+1+1']
  };
  function prizeCategoryLabel(cat) {
    if (cat.mas === null) return t('{h} números', { h: cat.h });
    if (cat.supermas === null) return t('{h} números + Más', { h: cat.h });
    if (cat.mas && cat.supermas)
      return t('{h} números + Más + Súper Más', { h: cat.h });
    return t('{h} números + Súper Más (sin el Más)', { h: cat.h });
  }
  function findPrizeCategory(etiqueta, modalidad) {
    var cats = prizeCategories(), base = null;
    for (var i = 0; i < cats.length; i++)
      if (cats[i].etiqueta === etiqueta) { base = cats[i]; break; }
    if (!base || !modalidad || base.modalidad === modalidad) return base;
    // Categorías de una modalidad menor (p. ej. '6' jugando con Más, o
    // '5+1' jugando con Súper Más): la probabilidad exacta del patrón
    // depende de la modalidad jugada. Con Más, '6' significa 6 aciertos
    // SIN el Más (× 11/12); con Súper Más, '5+1' significa Más acertado
    // y Súper Más fallado (× 1/12 × 14/15). Antes se mostraba la
    // probabilidad de la otra modalidad (sin esos factores).
    var parts = etiqueta.split('+');
    var masHit = modalidad === 'loto' ? null : parts[1] === '1';
    var supermasHit = modalidad === 'supermas' ? parts[2] === '1' : null;
    var copy = {};
    Object.keys(base).forEach(function (k) { copy[k] = base[k]; });
    copy.probabilidad = prizePatternProb(base.h, masHit, supermasHit);
    return copy;
  }
  // Probabilidad exacta de ganar ALGUNA categoría en cada modalidad.
  // Loto y Más: al menos 3 aciertos (3,343%). Súper Más: además gana con
  // 0, 1 o 2 aciertos si acierta Más y Súper Más (× 1/180).
  function prizeAnyProbability(modalidad) {
    var pr = probabilities(), p3 = pr.atLeast3 / 100;
    if (modalidad !== 'supermas') return p3;
    return p3 + (1 - p3) / 180;
  }
  // ticket: {numeros, mas, supermas}; draw: {numeros, mas, supermas}
  function checkPrize(ticket, modalidad, draw) {
    var norm = normalizeExtras(ticket);
    if (norm.error) return norm;
    var res = analyzeTicket(ticket.numeros, norm);
    if (res.error) return res;
    if (modalidad !== 'loto' && modalidad !== 'mas' && modalidad !== 'supermas')
      modalidad = 'loto';
    if (modalidad === 'mas' && norm.mas === null)
      return errResult('Para la modalidad con Más debes digitar tu Más (1–12).');
    if (modalidad === 'supermas' && (norm.mas === null || norm.supermas === null))
      return errResult('Para la modalidad con Súper Más debes digitar tu Más (1–12) y tu Súper Más (1–15).');
    if (!draw || !Array.isArray(draw.numeros) || draw.numeros.length !== 6 ||
        draw.numeros.some(function (x) {
          return !Number.isInteger(x) || x < 1 || x > 40;
        }) || new Set(draw.numeros).size !== 6)
      return errResult('Los números ganadores deben ser 6 enteros distintos entre 1 y 40.');
    if (modalidad !== 'loto' && (draw.mas === null || draw.mas === undefined))
      return errResult('Ese sorteo no tiene Más registrado en el dataset, así que no se puede comprobar la modalidad con Más/Súper Más; elige otra fecha o digita los números ganadores.');
    var hits = res.numeros.filter(function (x) {
      return draw.numeros.indexOf(x) >= 0;
    }).length;
    var masHit = modalidad === 'loto' ? null : norm.mas === draw.mas;
    var supermasHit = modalidad === 'supermas'
      ? norm.supermas === draw.supermas : null;
    var etiqueta = null;
    if (modalidad === 'supermas' && supermasHit && masHit)
      etiqueta = hits + '+1+1';
    else if (modalidad === 'supermas' && supermasHit && hits >= 3)
      etiqueta = hits + '+0+1';
    else if (modalidad !== 'loto' && masHit && hits >= 3)
      etiqueta = hits + '+1';
    else if (hits >= 3) etiqueta = String(hits);
    var categoria = etiqueta ? findPrizeCategory(etiqueta, modalidad) : null;
    var order = PRIZE_ORDER[modalidad];
    var siguiente = null;
    if (categoria) {
      var idx = order.indexOf(etiqueta);
      if (idx > 0) siguiente = findPrizeCategory(order[idx - 1], modalidad);
    } else {
      siguiente = findPrizeCategory(order[order.length - 1], modalidad);
    }
    return { modalidad: modalidad, numeros: res.numeros, mas: norm.mas,
      supermas: norm.supermas, hits: hits, masHit: masHit,
      supermasHit: supermasHit, categoria: categoria,
      probabilidadPatron: prizePatternProb(hits, masHit, supermasHit),
      siguiente: siguiente, esMaxima: !!categoria && order.indexOf(etiqueta) === 0 };
  }
  function renderPremios() {
    var box = el('tabla-premios');
    if (!box) return;
    var groups = [
      ['loto', 'Solo Loto — RD$50 por jugada'],
      ['mas', 'Con Más — RD$100 por jugada'],
      ['supermas', 'Con Súper Más — RD$200 por jugada']
    ];
    var cats = prizeCategories();
    box.innerHTML = groups.map(function (g) {
      var rows = cats.filter(function (c) { return c.modalidad === g[0]; })
        .map(function (c) {
          return '<tr><td><strong>' + c.etiqueta + '</strong> — ' +
            prizeCategoryLabel(c) + '</td><td>' +
            t('1 en {den}', { den: fmtIntEs(1 / c.probabilidad) }) +
            '</td><td>' + fmtPctEs(c.probabilidad * 100) + '</td><td>' +
            t(c.tipo) + '</td></tr>';
        }).join('');
      var anyP = prizeAnyProbability(g[0]);
      return '<h3>' + t(g[1]) + '</h3><p class="prize-any">' +
        t('Probabilidad de ganar alguna categoría por jugada: <strong>1 en {den}</strong> ({pct}).',
          { den: fmtDec(1 / anyP, 1), pct: fmtPctEs(anyP * 100) }) +
        '</p><div class="table-wrap"><table><thead><tr><th>' +
        t('Categoría') + '</th><th>' + t('Probabilidad exacta') + '</th><th>%</th><th>' +
        t('Tipo de premio') + '</th></tr></thead><tbody>' + rows +
        '</tbody></table></div>';
    }).join('');
    renderPremiosGuardados();
  }
  var lastPrizeCheck = null;
  function renderPrizeResult(res, drawInfo) {
    var box = el('resultado-premio');
    if (!box) return;
    if (res.error) {
      box.innerHTML = '<p class="error">⚠️ ' +
        t(res.errorTpl ? res.errorTpl.__tkey : res.error,
          res.errorTpl ? res.errorTpl.__params : {}) + '</p>';
      return;
    }
    var pad = function (x) {
      return x === null || x === undefined ? '—' : x;
    };
    var head = drawInfo.manual
      ? t('Números ganadores digitados: {nums} · Más {mas} · Súper Más {supermas}.',
          { nums: drawInfo.draw.numeros.join(', '), mas: pad(drawInfo.draw.mas),
            supermas: pad(drawInfo.draw.supermas) })
      : t('Sorteo comprobado: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.',
          { fecha: fechaLarga(drawInfo.draw.fecha),
            nums: drawInfo.draw.numeros.join(', '), mas: pad(drawInfo.draw.mas),
            supermas: pad(drawInfo.draw.supermas) });
    var verdict = res.categoria
      ? '<p class="prize-win">' + t('🏆 ¡Categoría de premio alcanzada: {categoria}!',
          { categoria: res.categoria.etiqueta + ' — ' +
              prizeCategoryLabel(res.categoria) }) + '</p>'
      : '<p class="prize-none"><strong>' + t('Sin premio en esta modalidad.') +
        '</strong></p>';
    var next = '';
    if (res.esMaxima) next = '<p>' + t('Es la categoría más alta de tu modalidad.') + '</p>';
    else if (res.categoria && res.siguiente)
      next = '<p>' + t('La categoría siguiente habría sido {categoria} (1 en {den}).',
        { categoria: res.siguiente.etiqueta,
          den: fmtIntEs(1 / res.siguiente.probabilidad) }) + '</p>';
    else if (!res.categoria && res.siguiente)
      next = '<p>' + t('La categoría de premio más baja en tu modalidad es {categoria} (1 en {den}).',
        { categoria: res.siguiente.etiqueta,
          den: fmtIntEs(1 / res.siguiente.probabilidad) }) + '</p>';
    box.innerHTML = '<p>' + head + '</p>' + verdict +
      '<p>' + t('Aciertos: {hits} de 6 números{mas}{supermas}.',
        { hits: res.hits,
          mas: res.masHit === null ? '' : t(' · Más {resultado}',
            { resultado: t(res.masHit ? 'acertado ✅' : 'sin acertar') }),
          supermas: res.supermasHit === null ? '' : t(' · Súper Más {resultado}',
            { resultado: t(res.supermasHit ? 'acertado ✅' : 'sin acertar') }) }) +
      '</p><p>' + t('Probabilidad exacta de este patrón de aciertos: 1 en {den} ({pct}), igual para cualquier boleto.',
        { den: fmtIntEs(1 / res.probabilidadPatron),
          pct: fmtPctEs(res.probabilidadPatron * 100) }) + '</p>' + next +
      '<p class="small">' + t('Recuerda: los montos no están publicados en la ficha oficial; verifica el monto vigente y cobra solo por los canales oficiales de Leidsa.') + '</p>';
  }
  function renderPremiosGuardados() {
    var box = el('premios-guardados');
    if (!box || !draws.length) return;
    var last = draws[draws.length - 1];
    var list = loadSaved();
    var head = '<p>' + t('Último sorteo: {fecha} — {nums} · Más {mas} · Súper Más {supermas}.',
      { fecha: fechaLarga(last.fecha), nums: last.numeros.join(', '),
        mas: last.mas === null ? '—' : last.mas, supermas: last.supermas }) + '</p>';
    if (!list || !list.length) {
      box.innerHTML = head + '<p class="small">' +
        t('Todavía no has guardado ningún boleto. Guárdalos en la pestaña Mi boleto.') + '</p>';
      return;
    }
    box.innerHTML = head + '<div class="table-wrap"><table><thead><tr><th>' +
      t('Nombre') + '</th><th>' + t('Números') + '</th><th>' + t('Modalidad') +
      '</th><th>' + t('Aciertos') + '</th><th>' + t('Resultado') +
      '</th></tr></thead><tbody>' +
      list.map(function (tk) {
        var modalidad = tk.supermas !== undefined && tk.supermas !== null
          ? 'supermas' : (tk.mas !== undefined && tk.mas !== null ? 'mas' : 'loto');
        var r = checkPrize(tk, modalidad, last);
        var modLabel = t(modalidad === 'supermas' ? 'con Súper Más'
          : modalidad === 'mas' ? 'con Más' : 'solo Loto');
        if (r.error)
          return '<tr><td>' + escapeHtml(tk.name) + '</td><td>' +
            tk.numeros.join(', ') + '</td><td>' + modLabel +
            '</td><td>—</td><td>' + t('sin premio') + '</td></tr>';
        return '<tr><td>' + escapeHtml(tk.name) + '</td><td>' +
          tk.numeros.join(', ') + '</td><td>' + modLabel + '</td><td>' +
          r.hits + '/6' +
          (r.masHit === null ? '' : r.masHit ? ' +Más ✅' : ' +Más ✗') +
          (r.supermasHit === null ? '' : r.supermasHit ? ' +Súper ✅' : ' +Súper ✗') +
          '</td><td>' + (r.categoria
            ? '🏆 ' + r.categoria.etiqueta : t('sin premio')) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function readPremioTicket() {
    var inputs = document.querySelectorAll('.premio-num'), nums = [];
    for (var i = 0; i < inputs.length; i++)
      nums.push(inputs[i].value === '' ? NaN : Number(inputs[i].value));
    var raw = function (id) {
      var input = el(id);
      return !input || input.value === '' ? null : Number(input.value);
    };
    return { numeros: nums, mas: raw('premio-mas'),
      supermas: raw('premio-supermas') };
  }
  function setPremioTicket(nums, extras) {
    var inputs = document.querySelectorAll('.premio-num');
    for (var i = 0; i < inputs.length && i < nums.length; i++)
      inputs[i].value = nums[i];
    var norm = normalizeExtras(extras || {});
    if (!norm.error) {
      if (el('premio-mas')) el('premio-mas').value = norm.mas === null ? '' : norm.mas;
      if (el('premio-supermas'))
        el('premio-supermas').value = norm.supermas === null ? '' : norm.supermas;
      if (el('premio-modalidad'))
        el('premio-modalidad').value = norm.supermas !== null ? 'supermas'
          : norm.mas !== null ? 'mas' : 'loto';
    }
  }
  function renderPremioFechaOptions() {
    var sel = el('premio-fecha');
    if (!sel) return;
    var current = sel.value;
    sel.innerHTML = draws.slice().reverse().map(function (d) {
      return '<option value="' + d.fecha + '">' + fechaCorta(d.fecha) +
        ' (' + d.fecha + ') — ' + d.numeros.join(', ') + '</option>';
    }).join('');
    if (current) sel.value = current;
  }
  function runPrizeCheck() {
    var ticket = readPremioTicket();
    var modalidad = el('premio-modalidad') ? el('premio-modalidad').value : 'loto';
    var manual = el('premio-origen-manual') && el('premio-origen-manual').checked;
    var draw, drawInfo;
    if (manual) {
      var winputs = document.querySelectorAll('.premio-ganador-num'), wnums = [];
      for (var i = 0; i < winputs.length; i++)
        wnums.push(winputs[i].value === '' ? NaN : Number(winputs[i].value));
      var rawW = function (id) {
        var input = el(id);
        return !input || input.value === '' ? null : Number(input.value);
      };
      draw = { numeros: wnums, mas: rawW('premio-ganador-mas'),
        supermas: rawW('premio-ganador-supermas') };
      if (modalidad === 'mas' && draw.mas === null) {
        renderPrizeResult(errResult('Digita también el Más ganador (1–12).'),
          { manual: true, draw: draw });
        return;
      }
      if (modalidad === 'supermas' && (draw.mas === null || draw.supermas === null)) {
        renderPrizeResult(
          errResult('Digita también el Más ganador (1–12) y el Súper Más ganador (1–15).'),
          { manual: true, draw: draw });
        return;
      }
      var wm = validateExtra(draw.mas, 12, 'Más');
      var ws = validateExtra(draw.supermas, 15, 'Súper Más');
      if (wm.error || ws.error) {
        renderPrizeResult(wm.error ? wm : ws, { manual: true, draw: draw });
        return;
      }
      drawInfo = { manual: true, draw: draw };
    } else {
      var fecha = el('premio-fecha') ? el('premio-fecha').value : '';
      draw = draws.find(function (d) { return d.fecha === fecha; }) ||
        draws[draws.length - 1];
      drawInfo = { manual: false, draw: draw };
    }
    lastPrizeCheck = { ticket: ticket, modalidad: modalidad, drawInfo: drawInfo };
    renderPrizeResult(checkPrize(ticket, modalidad, draw), drawInfo);
  }
  (function initPremios() {
    if (!el('panel-premios')) return;
    renderPremioFechaOptions();
    renderPremios();
    // Precarga desde ?boleto=&mas=&supermas= (mismo enlace que el analizador)
    try {
      var fromUrl = parseBoletoParam(location.search);
      if (fromUrl && !fromUrl.error) setPremioTicket(fromUrl.numeros, fromUrl);
    } catch (e) {}
    var toggleOrigen = function () {
      var manual = el('premio-origen-manual') && el('premio-origen-manual').checked;
      if (el('premio-manual')) el('premio-manual').hidden = !manual;
      if (el('premio-dataset-row')) el('premio-dataset-row').hidden = !!manual;
    };
    ['premio-origen-dataset', 'premio-origen-manual'].forEach(function (id) {
      if (el(id)) el(id).addEventListener('change', toggleOrigen);
    });
    toggleOrigen();
    if (el('premio-comprobar'))
      el('premio-comprobar').addEventListener('click', runPrizeCheck);
    if (el('premio-usar-analizador')) {
      el('premio-usar-analizador').addEventListener('click', function () {
        var nums = readTicketInputs(), extras = readExtrasInputs();
        var res = analyzeTicket(nums, extras);
        if (res.error) {
          renderPrizeResult(
            errResult('Completa primero tu boleto en el analizador (6 números distintos del 1 al 40).'),
            { manual: false, draw: draws[draws.length - 1] });
          return;
        }
        setPremioTicket(res.numeros, res.extras);
        var box = el('resultado-premio');
        if (box) box.innerHTML = '<p>' +
          t('Boleto del analizador copiado aquí. Elige la modalidad y comprueba.') + '</p>';
      });
    }
  })();

  function rerenderAll() {
    applyStaticI18n();
    renderSuggested();
    renderMasSupermas();
    renderHistorial();
    fillHeadlines();
    renderHero();
    renderProbabilities();
    renderRankings();
    renderFreqTable();
    drawChart();
    renderDrawsTable();
    renderFechaOptions();
    tick();
    renderHeatmap();
    if (selectedNumber) renderNumberDetail(selectedNumber);
    else if (el('detalle-numero'))
      el('detalle-numero').innerHTML =
        t('<p class="small">Selecciona un número en el mapa o en la tabla de frecuencia para ver su detalle histórico.</p>');
    renderHistogram();
    renderRolling();
    renderPairs();
    renderSaved();
    renderPremioFechaOptions();
    renderPremios();
    if (lastPrizeCheck) renderPrizeResult(
      checkPrize(lastPrizeCheck.ticket, lastPrizeCheck.modalidad,
        lastPrizeCheck.drawInfo.draw), lastPrizeCheck.drawInfo);
    if (lastRandom) renderRandom(lastRandom);
    if (lastAnalysisState && el('resultado-analisis') &&
        el('resultado-analisis').innerHTML)
      runAnalysis(lastAnalysisState.nums, lastAnalysisState.extras);
    if (lastCalcN !== null) renderCalc(lastCalcN);
    if (lastSim) renderSim(lastSim);
    if (lastCheck) renderCheck(lastCheck.nums, lastCheck.extras, lastCheck.fecha);
    if (lastSearch !== null && el('resultado-busqueda')) renderSearch(lastSearch);
    reapplyFeedbacks();
    applyTheme(currentTheme(), false);
    if (typeof updateMenuToggleLabel === 'function') updateMenuToggleLabel();
  }
  function setLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'es';
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    try {
      var params = new URLSearchParams(location.search);
      params.set('lang', currentLang); // conserva ?boleto=, ?numero=, etc.
      history.replaceState(null, '',
        location.pathname + '?' + params.toString() + location.hash);
    } catch (e) {}
    rerenderAll();
    return currentLang;
  }
  if (el('lang-toggle')) {
    el('lang-toggle').addEventListener('click', function () {
      setLanguage(currentLang === 'en' ? 'es' : 'en');
    });
  }


  // ---------- v1.7.0: pestañas + menú lateral desplegable ----------
  // Una sola pestaña visible a la vez; el aviso de honestidad (.warning),
  // el pie y el disclaimer del sidebar quedan siempre visibles.
  // Rutas por hash: #inicio #boleto #estadisticas #analisis
  // #premios #herramientas #sorteos #metodologia (mismos hashes en ES y EN).
  var TABS = ['inicio', 'boleto', 'premios', 'estadisticas', 'analisis',
    'herramientas', 'sorteos', 'metodologia'];
  var TAB_KEY = 'lotoleidsa.tab';
  var SIDEBAR_KEY = 'lotoleidsa.sidebar';
  // Anclas internas antiguas -> pestaña que las contiene.
  var SECTION_TAB = {
    resumen: 'inicio', sugerido: 'inicio',
    analizador: 'boleto',
    'premios-categorias': 'premios', 'premios-comprobar': 'premios',
    frecuentes: 'estadisticas', frecuencia: 'estadisticas',
    graficas: 'estadisticas', 'mas-supermas': 'estadisticas',
    backtests: 'analisis', avanzado: 'analisis', formulas: 'analisis',
    calculadora: 'herramientas', simulador: 'herramientas',
    widget: 'herramientas',
    'buscar-sorteo': 'sorteos', 'todos-sorteos': 'sorteos',
    'metodologia-seccion': 'metodologia'
  };
  var currentTab = 'inicio';
  function isMobileNav() {
    try {
      if (typeof window !== 'undefined' && window.matchMedia)
        return window.matchMedia('(max-width: 860px)').matches;
    } catch (e) {}
    return typeof window !== 'undefined' && window.innerWidth <= 860;
  }
  function tabFromHash() {
    var h = '';
    try { h = (location.hash || '').replace(/^#/, ''); } catch (e) {}
    if (TABS.indexOf(h) >= 0) return h;
    if (SECTION_TAB[h]) return SECTION_TAB[h];
    return null;
  }
  function updateMenuToggleLabel() {
    var btn = el('menu-toggle'), shell = el('app-shell');
    if (!btn || !shell) return;
    if (isMobileNav()) {
      var open = shell.classList.contains('drawer-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', t(open ? 'Cerrar menú' : 'Abrir menú'));
    } else {
      var collapsed = shell.classList.contains('sidebar-collapsed');
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      btn.setAttribute('aria-label',
        t(collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'));
    }
  }
  function closeDrawer(returnFocus) {
    var shell = el('app-shell'), backdrop = el('drawer-backdrop');
    if (!shell) return;
    shell.classList.remove('drawer-open');
    if (backdrop) backdrop.hidden = true;
    updateMenuToggleLabel();
    if (returnFocus && el('menu-toggle')) el('menu-toggle').focus();
  }
  function openDrawer() {
    var shell = el('app-shell'), backdrop = el('drawer-backdrop');
    if (!shell) return;
    shell.classList.add('drawer-open');
    if (backdrop) backdrop.hidden = false;
    updateMenuToggleLabel();
    var first = el('tab-' + currentTab) || el('sidebar-close');
    if (first) first.focus();
  }
  function activateTab(tab, opts) {
    opts = opts || {};
    if (TABS.indexOf(tab) < 0) tab = 'inicio';
    currentTab = tab;
    try { document.documentElement.setAttribute('data-tab', tab); } catch (e) {}
    TABS.forEach(function (id) {
      var panel = el('panel-' + id), btn = el('tab-' + id);
      if (panel) panel.hidden = id !== tab;
      if (btn) {
        btn.setAttribute('aria-selected', id === tab ? 'true' : 'false');
        btn.tabIndex = id === tab ? 0 : -1;
      }
    });
    try { localStorage.setItem(TAB_KEY, tab); } catch (e) {}
    if (opts.push) {
      try {
        history.pushState(null, '',
          location.pathname + location.search + '#' + tab);
      } catch (e) { try { location.hash = tab; } catch (e2) {} }
    } else if (opts.replace) {
      try {
        history.replaceState(null, '',
          location.pathname + location.search + '#' + tab);
      } catch (e) {}
    }
    if (tab === 'estadisticas') {
      // El canvas/SVG se (re)dibuja al hacerse visible el panel.
      drawChart(); renderHeatmap(); renderHistogram(); renderPairs();
    }
    if (opts.focusPanel) {
      var heading = document.querySelector('#panel-' + tab + ' .panel-title');
      if (heading) heading.focus();
    }
    if (opts.scroll !== false && typeof window !== 'undefined' && window.scrollTo) {
      try { window.scrollTo(0, 0); } catch (e) {}
    }
    return tab;
  }
  function initialTab() {
    // Deep links con parámetros mandan sobre el hash y la pestaña guardada.
    try {
      if (tabFromHash() === 'premios') return 'premios';
      var boleto = parseBoletoParam(location.search);
      if (boleto && !boleto.error) return 'boleto';
      var numero = getParam(location.search, 'numero');
      if (numero !== null && numberDetail(Number(numero))) return 'estadisticas';
    } catch (e) {}
    var fromHash = tabFromHash();
    if (fromHash) return fromHash;
    try {
      var stored = localStorage.getItem(TAB_KEY);
      if (TABS.indexOf(stored) >= 0) return stored;
    } catch (e) {}
    return 'inicio';
  }
  (function initTabs() {
    var shell = el('app-shell');
    if (!shell || !el('panel-inicio')) return;
    // Sidebar colapsado persistido (solo escritorio; en móvil es drawer).
    try {
      if (localStorage.getItem(SIDEBAR_KEY) === 'collapsed')
        shell.classList.add('sidebar-collapsed');
    } catch (e) {}
    TABS.forEach(function (id) {
      var btn = el('tab-' + id);
      if (!btn) return;
      btn.addEventListener('click', function () {
        activateTab(id, { push: true, focusPanel: true });
        if (isMobileNav()) closeDrawer(false);
      });
      btn.addEventListener('keydown', function (ev) {
        var idx = TABS.indexOf(id), next = null;
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight')
          next = TABS[(idx + 1) % TABS.length];
        else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft')
          next = TABS[(idx - 1 + TABS.length) % TABS.length];
        else if (ev.key === 'Home') next = TABS[0];
        else if (ev.key === 'End') next = TABS[TABS.length - 1];
        if (next) {
          ev.preventDefault();
          activateTab(next, { push: true });
          var nb = el('tab-' + next);
          if (nb) nb.focus();
        }
      });
    });
    if (el('menu-toggle')) {
      el('menu-toggle').addEventListener('click', function () {
        if (isMobileNav()) {
          if (shell.classList.contains('drawer-open')) closeDrawer(true);
          else openDrawer();
        } else {
          shell.classList.toggle('sidebar-collapsed');
          try {
            localStorage.setItem(SIDEBAR_KEY,
              shell.classList.contains('sidebar-collapsed') ? 'collapsed' : 'expanded');
          } catch (e) {}
          updateMenuToggleLabel();
        }
      });
    }
    if (el('sidebar-close'))
      el('sidebar-close').addEventListener('click', function () { closeDrawer(true); });
    if (el('drawer-backdrop'))
      el('drawer-backdrop').addEventListener('click', function () { closeDrawer(true); });
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && shell.classList.contains('drawer-open'))
          closeDrawer(true);
        // Trampa de foco sencilla dentro del drawer móvil abierto.
        if (ev.key === 'Tab' && shell.classList.contains('drawer-open')) {
          var focusables = shell.querySelectorAll(
            '.sidebar button:not([hidden])');
          if (!focusables.length) return;
          var first = focusables[0], last = focusables[focusables.length - 1];
          if (ev.shiftKey && document.activeElement === first) {
            ev.preventDefault(); last.focus();
          } else if (!ev.shiftKey && document.activeElement === last) {
            ev.preventDefault(); first.focus();
          }
        }
      });
      // Enlaces internos a secciones (#mas-supermas, #contenido…):
      // activan la pestaña que contiene la sección destino.
      document.addEventListener('click', function (ev) {
        var a = ev.target;
        while (a && !(a.tagName === 'A' && a.getAttribute('href'))) a = a.parentNode;
        if (!a) return;
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) !== '#') return;
        var target = href.slice(1);
        if (target === 'contenido') {
          ev.preventDefault();
          var main = el('contenido');
          if (main) main.focus();
          return;
        }
        var tab = TABS.indexOf(target) >= 0 ? target : SECTION_TAB[target];
        if (tab) {
          ev.preventDefault();
          activateTab(tab, { push: true, scroll: false });
          var section = el(target);
          if (section && section.scrollIntoView) {
            try { section.scrollIntoView(); } catch (e) {}
          }
        }
      });
    }
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('hashchange', function () {
        var tab = tabFromHash();
        activateTab(tab || 'inicio', { scroll: false });
      });
      window.addEventListener('resize', updateMenuToggleLabel);
    }
    activateTab(initialTab(), { replace: true, scroll: false });
    updateMenuToggleLabel();
  })();

  // Expuesto para pruebas locales
  if (typeof window !== 'undefined') {
    window.LotoLab = { analyzeTicket: analyzeTicket, probabilities: probabilities,
      randomTicket: randomTicket, sugerido: sugerido, total: total,
      multiTicketProbability: multiTicketProbability,
      ticketsForProbability: ticketsForProbability, simulate: simulate,
      nextDrawDate: nextDrawDate, parseBoletoParam: parseBoletoParam,
      buildShareUrl: buildShareUrl, analysisSummaryText: analysisSummaryText,
      ticketSummary: ticketSummary, chiSquare: chiSquare, gammaincc: gammaincc,
      extraStats: extraStats, masStats: masStats, supermasStats: supermasStats,
      historialSugerido: historialSugerido,
      extraProbabilities: extraProbabilities, validateExtra: validateExtra,
      normalizeExtras: normalizeExtras, renderAnalysis: renderAnalysis,
      loadSaved: loadSaved, STORAGE_KEY: STORAGE_KEY,
      numberDetail: numberDetail, pairCounts: pairCounts,
      rollingCounts: rollingCounts, sumHistogram: sumHistogram,
      heatmapData: heatmapData, applyTheme: applyTheme,
      currentTheme: currentTheme, selectNumber: selectNumber,
      setLanguage: setLanguage, getLanguage: function () { return currentLang; },
      activateTab: activateTab, getTab: function () { return currentTab; },
      prizeCategories: prizeCategories, checkPrize: checkPrize,
      prizePatternProb: prizePatternProb, prizeAnyProbability: prizeAnyProbability,
      findPrizeCategory: findPrizeCategory, pendingDraws: pendingDraws, escapeHtml: escapeHtml,
      tabs: TABS.slice(),
      t: t, widgetSnippet: widgetSnippet };
  }
})();
