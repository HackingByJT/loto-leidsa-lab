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
    if (p < 0.001) return p.toFixed(6) + '%';
    if (p < 0.01) return p.toFixed(6) + '%';
    return p.toFixed(3) + '%';
  }
  function ballsHtml(nums, hits) {
    return nums.map(function (x) {
      var cls = hits && hits.indexOf(x) >= 0 ? 'ball hit' : 'ball';
      return '<span class="' + cls + '">' + x + '</span>';
    }).join('');
  }
  function escapeHtml(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDec(x, digits) { return x.toFixed(digits).replace('.', ','); }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
    'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function parseIsoDate(iso) { // 'YYYY-MM-DD' como fecha UTC (sin zona)
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  }
  function isoOf(dateUtc) { return dateUtc.toISOString().slice(0, 10); }
  function fechaLarga(iso) {
    var d = parseIsoDate(iso);
    if (!d) return iso;
    return DIAS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' de ' + MESES[d.getUTCMonth()] +
      ' de ' + d.getUTCFullYear();
  }
  function fechaCorta(iso) {
    var d = parseIsoDate(iso);
    if (!d) return iso;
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
  function fechaSorteoLarga(date) { // fecha AST de un instante, en español
    var wall = new Date(date.getTime() - AST_OFFSET_MS);
    return DIAS[wall.getUTCDay()] + ' ' + wall.getUTCDate() + ' de ' +
      MESES[wall.getUTCMonth()] + ' de ' + wall.getUTCFullYear();
  }

  // Boleto compartido por URL: ?boleto=2,3,10,20,22,35
  function parseBoletoParam(search) {
    var raw = null;
    if (typeof URLSearchParams !== 'undefined') {
      raw = new URLSearchParams(search || '').get('boleto');
    } else {
      var m = /[?&]boleto=([^&]*)/.exec(search || '');
      raw = m ? decodeURIComponent(m[1]) : null;
    }
    if (raw === null) return null;
    var parts = raw.split(/[,;\s]+/).filter(function (x) { return x !== ''; });
    var nums = parts.map(function (x) { return /^\d+$/.test(x) ? Number(x) : NaN; });
    if (nums.length !== 6 || nums.some(function (x) { return !Number.isInteger(x) || x < 1 || x > 40; }) ||
        new Set(nums).size !== 6) {
      return { error: 'El boleto del enlace no es válido: deben ser 6 números distintos entre 1 y 40.' };
    }
    return { numeros: nums.slice().sort(function (a, b) { return a - b; }) };
  }
  function buildShareUrl(nums, base) {
    var url = base;
    if (!url && typeof location !== 'undefined') url = location.origin + location.pathname;
    return url + '?boleto=' + nums.slice().sort(function (a, b) { return a - b; }).join(',') + '#analizador';
  }

  // Boleto sugerido: 6 más frecuentes históricos (misma probabilidad que todos)
  var calientes6 = stats.slice().sort(function (a, b) { return b.veces - a.veces || a.n - b.n; }).slice(0, 6);
  var sugerido = calientes6.map(function (s) { return s.n; }).sort(function (a, b) { return a - b; });
  if (el('boleto-sugerido')) {
    el('boleto-sugerido').innerHTML = ballsHtml(sugerido) +
      ' <span class="small">(' + sugerido.join(', ') + ' — 6/6 = 0,000026%, igual que cualquier boleto)</span>';
  }
  // Titulares derivados de data.js (nada de conteos fijos en el HTML)
  (function fillHeadlines() {
    if (!total) return;
    var first = draws[0], last = draws[total - 1];
    var setText = function (id, text) { if (el(id)) el(id).textContent = text; };
    setText('periodo', fechaLarga(first.fecha).replace(/^\S+ /, '') + ' a ' +
      fechaLarga(last.fecha).replace(/^\S+ /, ''));
    setText('analizador-total', total);
    setText('todos-total', total);
    setText('frecuencia-esperada', fmtDec(expected, 2));
    setText('sugerido-periodo', first.fecha.slice(0, 4) + '–' + last.fecha.slice(0, 4));
    setText('simulador-boleto', sugerido.join(', '));
    setText('formula-frecuencia', total + ' × 0,15 = ' + fmtDec(expected, 2) + ' veces');
    var chi = chiSquare();
    var chiText = 'χ² = ' + fmtDec(chi.chi2, 2) + ', ' + chi.df + ' gl, p = ' + fmtDec(chi.p, 3);
    setText('chi-cuadrado', chiText);
    setText('formula-chi', chiText + ' (p calculado con la gamma incompleta regularizada)');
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
    setText('fechas-sin-sorteo', missing.length ? missing.join(', ') : 'ninguna');
    var pad2 = function (x) { return x === null || x === undefined ? '—' : (x < 10 ? '0' + x : '' + x); };
    setText('ultimo-sorteo', 'Último sorteo del dataset: ' + fechaLarga(last.fecha) + ' — ' +
      last.numeros.join(', ') + ' · Más ' + pad2(last.mas) + ' · Súper Más ' + pad2(last.supermas) + '.');
    var fechaInput = el('fecha');
    if (fechaInput) {
      fechaInput.min = first.fecha; fechaInput.max = last.fecha; fechaInput.value = last.fecha;
    }
  })();

  function randomTicket() {
    var pool = []; for (var i = 1; i <= 40; i++) pool.push(i);
    for (var j = pool.length - 1; j > 0; j--) {
      var m = Math.floor(Math.random() * (j + 1)), t = pool[j]; pool[j] = pool[m]; pool[m] = t;
    }
    return pool.slice(0, 6).sort(function (a, b) { return a - b; });
  }
  if (el('boleto-azar')) {
    el('boleto-azar').addEventListener('click', function () {
      var t = randomTicket();
      el('boleto-azar-resultado').innerHTML = ballsHtml(t) +
        ' <span class="small">(' + t.join(', ') + ' — 6/6 = 0,000026%, igual que cualquier boleto)</span>';
    });
  }
  if (el('tabla-probabilidades')) {
    var pr = probabilities();
    var rowsHtml = [6, 5, 4, 3].map(function (h) {
      return '<tr><td>' + h + ' aciertos</td><td>' + fmtPct(pr[h]) + '</td></tr>';
    }).join('') +
      '<tr><td><strong>Al menos 3 aciertos</strong></td><td><strong>' + fmtPct(pr.atLeast3) + '</strong></td></tr>' +
      [2, 1, 0].map(function (h) {
        return '<tr><td>' + h + ' aciertos</td><td>' + fmtPct(pr[h]) + '</td></tr>';
      }).join('');
    el('tabla-probabilidades').querySelector('tbody').innerHTML = rowsHtml;
  }

  // Analizador de boleto (histórico/descriptivo, sin veredicto)
  function analyzeTicket(nums) {
    if (!Array.isArray(nums) || nums.length !== 6) return { error: 'Introduce exactamente 6 números.' };
    for (var i = 0; i < 6; i++) {
      if (!Number.isInteger(nums[i]) || nums[i] < 1 || nums[i] > 40)
        return { error: 'Cada número debe ser un entero entre 1 y 40.' };
    }
    if (new Set(nums).size !== 6) return { error: 'Los 6 números deben ser distintos, sin repetir.' };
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
    draws.forEach(function (d) {
      var h = sorted.filter(function (x) { return d.numeros.indexOf(x) >= 0; }).length;
      hitDist[h]++; if (h > best) best = h; if (h === 6) exactDates.push(d.fecha);
    });
    return { numeros: sorted, perNumber: perNumber, suma: sum, sumaMedia: sumMean,
      pares: evens, impares: 6 - evens, pairs: pairs, exactDates: exactDates,
      bestMatch: best, hitDist: hitDist, probabilities: probabilities(), total: total };
  }
  function renderAnalysis(res) {
    if (res.error) return '<p class="error">⚠️ ' + res.error + '</p>';
    var pr = res.probabilities;
    var html = '<h3>Tu boleto: ' + res.numeros.join(', ') + '</h3><p class="balls">' + ballsHtml(res.numeros) + '</p>';
    html += '<div class="table-wrap"><table><thead><tr><th>Número</th><th>Veces en ' + res.total +
      ' sorteos</th><th>% sorteos</th><th>Última vez</th><th>Atraso (sorteos)</th></tr></thead><tbody>' +
      res.perNumber.map(function (s) {
        return '<tr><td><strong>' + s.n + '</strong></td><td>' + s.veces + '</td><td>' +
          s.pct.toFixed(1) + '%</td><td>' + s.ultima + '</td><td>' + s.atraso + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    html += '<ul>' +
      '<li><strong>Suma:</strong> ' + res.suma + ' (media histórica por sorteo: ' + res.sumaMedia.toFixed(1) + '; esperada por azar: 123,0)</li>' +
      '<li><strong>Pares/impares:</strong> ' + res.pares + ' pares, ' + res.impares + ' impares</li>' +
      '<li><strong>Combinación exacta:</strong> ' + (res.exactDates.length
        ? 'salió el ' + res.exactDates.join(', ') + ' en el dataset'
        : 'nunca salió completa en los ' + res.total + ' sorteos del dataset') + '</li>' +
      '<li><strong>Mejor coincidencia histórica:</strong> ' + res.bestMatch + ' aciertos. ' +
      'Sorteos pasados con 3 aciertos: ' + res.hitDist[3] + ', con 4: ' + res.hitDist[4] +
      ', con 5: ' + res.hitDist[5] + ', con 6: ' + res.hitDist[6] + '.</li>' +
      '<li><strong>Co-ocurrencias de tus pares</strong> (veces que salieron juntos en ' + res.total + ' sorteos): ' +
      res.pairs.map(function (p) { return p.pair[0] + '-' + p.pair[1] + ': ' + p.veces; }).join(' · ') + '</li>' +
      '<li><strong>Aciertos esperados por sorteo:</strong> 0,90</li></ul>';
    html += '<h4>Probabilidad exacta de tu boleto en el próximo sorteo</h4>' +
      '<div class="table-wrap"><table><thead><tr><th>Aciertos</th><th>Probabilidad</th></tr></thead><tbody>' +
      [6, 5, 4, 3, 2, 1, 0].map(function (h) {
        return '<tr><td>' + h + '</td><td>' + fmtPct(pr[h]) + '</td></tr>';
      }).join('') +
      '<tr><td><strong>Al menos 3</strong></td><td><strong>' + fmtPct(pr.atLeast3) + '</strong></td></tr>' +
      '</tbody></table></div>' +
      '<p class="small">⚠️ Historia, no pronóstico: esta probabilidad es idéntica para ' +
      'cualquier boleto. Que tus números hayan salido mucho o poco antes no cambia ' +
      'su probabilidad en el próximo sorteo (6/6 = 0,000026%).</p>';
    return html;
  }
  var lastAnalysis = null;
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
  function runAnalysis(nums) {
    var res = analyzeTicket(nums);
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
  function setFeedback(id, msg, isError) {
    var box = el(id);
    if (!box) return;
    box.textContent = msg;
    box.className = 'feedback' + (isError ? ' error' : ' ok');
  }
  function copyText(text, feedbackId, okMsg) {
    var done = function () { setFeedback(feedbackId, okMsg, false); };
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
        prompt('Copia este texto:', text);
        setFeedback(feedbackId, 'Copia el texto del cuadro que se abrió.', false);
      } else {
        setFeedback(feedbackId, 'No se pudo copiar automáticamente en este navegador.', true);
      }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard &&
        navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }
  function analysisSummaryText(res, url) {
    return 'LotoLeidsa Lab — análisis histórico de mi boleto\n' +
      'Boleto: ' + res.numeros.join(', ') + '\n' +
      'Suma: ' + res.suma + ' · Pares: ' + res.pares + ', impares: ' + res.impares + '\n' +
      'Mejor coincidencia histórica: ' + res.bestMatch + ' aciertos en ' + res.total + ' sorteos' +
      (res.exactDates.length ? ' (salió completo el ' + res.exactDates.join(', ') + ')' :
        ' (nunca salió completo en el dataset)') + '\n' +
      'Probabilidad exacta de 6/6: 1 en 3.838.380 (0,000026%), igual que cualquier boleto.\n' +
      'Historia, no pronóstico: el pasado no cambia la probabilidad del próximo sorteo.\n' +
      (url || buildShareUrl(res.numeros));
  }
  if (el('compartir-boleto')) {
    el('compartir-boleto').addEventListener('click', function () {
      var res = analyzeTicket(readTicketInputs());
      if (res.error) {
        setFeedback('compartir-feedback', '⚠️ ' + res.error + ' Completa el boleto antes de compartirlo.', true);
        return;
      }
      copyText(buildShareUrl(res.numeros), 'compartir-feedback',
        '✅ Enlace copiado: quien lo abra verá este boleto analizado. Misma probabilidad que cualquier boleto.');
    });
  }
  if (el('copiar-analisis')) {
    el('copiar-analisis').addEventListener('click', function () {
      var res = lastAnalysis || runAnalysis(readTicketInputs());
      if (!res || res.error) {
        setFeedback('compartir-feedback', '⚠️ Introduce primero un boleto válido de 6 números distintos (1–40).', true);
        return;
      }
      copyText(analysisSummaryText(res), 'compartir-feedback', '✅ Análisis copiado en texto plano.');
    });
  }
  // Boleto recibido por enlace (?boleto=...): rellenar y analizar al cargar
  if (typeof location !== 'undefined' && location.search) {
    var fromUrl = parseBoletoParam(location.search);
    if (fromUrl && fromUrl.error) {
      setFeedback('compartir-feedback', '⚠️ ' + fromUrl.error, true);
    } else if (fromUrl) {
      setTicketInputs(fromUrl.numeros);
      runAnalysis(fromUrl.numeros);
      setFeedback('compartir-feedback',
        'Boleto cargado desde el enlace y analizado abajo. Historia, no pronóstico: 6/6 = 1 en 3.838.380.', false);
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
        return { name: t.name.slice(0, 60),
          numeros: t.numeros.slice().sort(function (a, b) { return a - b; }) };
      });
    } catch (e) { return null; } // null = almacenamiento no disponible
  }
  function persistSaved(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  function ticketSummary(nums) { // descriptivo; ningún boleto tiene ventaja
    var sum = 0, evens = 0, freqSum = 0, best = 0;
    nums.forEach(function (x) {
      sum += x; if (x % 2 === 0) evens++; freqSum += freq[x];
    });
    draws.forEach(function (d) {
      var h = nums.filter(function (x) { return d.numeros.indexOf(x) >= 0; }).length;
      if (h > best) best = h;
    });
    return { suma: sum, pares: evens, frecuenciaMedia: freqSum / 6,
      mejorCoincidencia: best, aciertosEsperados: 0.90 };
  }
  function renderSaved() {
    var list = loadSaved();
    var ul = el('lista-guardados'), comp = el('comparacion-guardados');
    if (!ul || !comp) return;
    if (list === null) {
      ul.innerHTML = '';
      comp.innerHTML = '<p class="small">El almacenamiento local no está disponible en este ' +
        'navegador (p. ej. modo privado), así que no se pueden guardar boletos.</p>';
      return;
    }
    if (!list.length) {
      ul.innerHTML = '<li class="small">Todavía no has guardado ningún boleto.</li>';
      comp.innerHTML = '';
      return;
    }
    ul.innerHTML = list.map(function (t, i) {
      return '<li><strong>' + escapeHtml(t.name) + '</strong> ' + ballsHtml(t.numeros) +
        ' <span class="small">(' + t.numeros.join(', ') + ')</span>' +
        ' <button type="button" class="secondary" data-accion="cargar" data-indice="' + i +
        '" aria-label="Cargar y analizar el boleto ' + escapeHtml(t.name) + '">Cargar</button>' +
        ' <button type="button" class="secondary" data-accion="borrar" data-indice="' + i +
        '" aria-label="Borrar el boleto guardado ' + escapeHtml(t.name) + '">Borrar</button></li>';
    }).join('');
    comp.innerHTML = '<h4>Comparación descriptiva (sin ranking: ninguno tiene más probabilidad)</h4>' +
      '<div class="table-wrap"><table><thead><tr><th>Nombre</th><th>Números</th><th>Suma</th>' +
      '<th>Pares</th><th>Frecuencia media histórica</th><th>Mejor coincidencia histórica</th>' +
      '<th>Aciertos esperados/sorteo</th></tr></thead><tbody>' +
      list.map(function (t) {
        var s = ticketSummary(t.numeros);
        return '<tr><td>' + escapeHtml(t.name) + '</td><td>' + t.numeros.join(', ') +
          '</td><td>' + s.suma + '</td><td>' + s.pares + '</td><td>' +
          fmtDec(s.frecuenciaMedia, 1) + ' veces</td><td>' + s.mejorCoincidencia +
          '</td><td>0,90</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="small">Todos tienen la misma probabilidad exacta: 6/6 = 1 en 3.838.380. ' +
      'Las diferencias de la tabla son solo historia.</p>';
  }
  if (el('guardar-boleto')) {
    el('guardar-boleto').addEventListener('click', function () {
      var res = analyzeTicket(readTicketInputs());
      if (res.error) {
        setFeedback('guardados-feedback', '⚠️ ' + res.error + ' Completa el boleto antes de guardarlo.', true);
        return;
      }
      var list = loadSaved();
      if (list === null) {
        setFeedback('guardados-feedback',
          '⚠️ El almacenamiento local no está disponible (p. ej. modo privado); no se pudo guardar.', true);
        return;
      }
      if (list.length >= MAX_SAVED) {
        setFeedback('guardados-feedback', '⚠️ Ya tienes ' + MAX_SAVED + ' boletos guardados; borra alguno primero.', true);
        return;
      }
      var name = el('nombre-boleto') ? el('nombre-boleto').value.trim().slice(0, 60) : '';
      if (!name) name = 'Boleto ' + (list.length + 1);
      list.push({ name: name, numeros: res.numeros });
      if (!persistSaved(list)) {
        setFeedback('guardados-feedback', '⚠️ No se pudo guardar (almacenamiento no disponible o lleno).', true);
        return;
      }
      if (el('nombre-boleto')) el('nombre-boleto').value = '';
      renderSaved();
      setFeedback('guardados-feedback', '✅ Guardado «' + name + '» en este navegador. ' +
        'Recuerda: misma probabilidad que cualquier boleto (6/6 = 1 en 3.838.380).', false);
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
        runAnalysis(ticket.numeros);
        setFeedback('guardados-feedback', 'Boleto «' + ticket.name + '» cargado y analizado arriba.', false);
        if (el('analizador') && el('analizador').scrollIntoView)
          el('analizador').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (btn.getAttribute('data-accion') === 'borrar') {
        list.splice(idx, 1);
        if (persistSaved(list)) {
          renderSaved();
          setFeedback('guardados-feedback', 'Boleto «' + ticket.name + '» borrado.', false);
        } else {
          setFeedback('guardados-feedback', '⚠️ No se pudo borrar (almacenamiento no disponible).', true);
        }
      }
    });
  }
  renderSaved();

  // Comprobar el boleto actual contra un sorteo concreto del dataset
  var fechaSelect = el('fecha-comprobar');
  if (fechaSelect) {
    fechaSelect.innerHTML = draws.slice().reverse().map(function (d) {
      return '<option value="' + d.fecha + '">' + d.fecha + ' — ' + d.numeros.join(', ') + '</option>';
    }).join('');
  }
  if (el('comprobar-fecha')) {
    el('comprobar-fecha').addEventListener('click', function () {
      var box = el('resultado-comprobacion');
      var res = analyzeTicket(readTicketInputs());
      if (res.error) {
        box.innerHTML = '<p class="error">⚠️ ' + res.error + ' Completa el boleto antes de comprobarlo.</p>';
        return;
      }
      var fecha = fechaSelect ? fechaSelect.value : '';
      var draw = draws.find(function (d) { return d.fecha === fecha; });
      if (!draw) {
        box.innerHTML = '<p class="error">⚠️ No hay sorteo registrado el ' + escapeHtml(fecha) + ' en este dataset.</p>';
        return;
      }
      var hits = res.numeros.filter(function (x) { return draw.numeros.indexOf(x) >= 0; });
      box.innerHTML = '<p><strong>' + fechaLarga(draw.fecha) + ':</strong> ' +
        ballsHtml(draw.numeros, hits) + ' · Más ' +
        (draw.mas === null ? '—' : draw.mas) + ' · Súper Más ' +
        (draw.supermas === null ? '—' : draw.supermas) + '</p>' +
        '<p>Tu boleto (' + res.numeros.join(', ') + ') habría tenido <strong>' + hits.length +
        ' acierto(s)</strong>' + (hits.length ? ': ' + hits.join(', ') : '') + '.</p>' +
        '<p class="small">Historia, no pronóstico: ese resultado pasado no cambia tu ' +
        'probabilidad en el próximo sorteo (6/6 = 1 en 3.838.380, igual que cualquier boleto).</p>';
    });
  }

  // Calculadora de probabilidad exacta: P(6/6 con n boletos distintos) = n / C(40,6)
  var TOTAL_COMBOS = 3838380, TICKET_PRICE = 50;
  function multiTicketProbability(n) {
    if (!Number.isInteger(n) || n < 1 || n > TOTAL_COMBOS)
      return { error: 'Introduce un entero entre 1 y 3.838.380 boletos distintos.' };
    return { boletos: n, probabilidadPct: n / TOTAL_COMBOS * 100,
      costo: n * TICKET_PRICE, unoEn: TOTAL_COMBOS / n };
  }
  function ticketsForProbability(pct) {
    var n = Math.ceil(pct / 100 * TOTAL_COMBOS);
    return { boletos: n, costo: n * TICKET_PRICE };
  }
  function fmtInt(x) { return Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  if (el('calcular-probabilidad')) {
    el('calcular-probabilidad').addEventListener('click', function () {
      var n = Number(el('num-boletos').value);
      var res = multiTicketProbability(n);
      el('resultado-calculadora').innerHTML = res.error
        ? '<p class="error">⚠️ ' + res.error + '</p>'
        : '<p>Con <strong>' + fmtInt(res.boletos) + '</strong> boleto(s) distinto(s): ' +
          'probabilidad de pegar los 6 = <strong>' + fmtPct(res.probabilidadPct) + '</strong> ' +
          '(1 en ' + fmtInt(res.unoEn) + '), costo <strong>RD$' + fmtInt(res.costo) + '</strong>. ' +
          'Es la misma probabilidad por boleto para cualquier combinación: ' +
          'solo sube comprando más combinaciones distintas. ' +
          '(Costo asumiendo RD$50 por boleto; verifica el precio actual.)</p>';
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
  if (el('simular')) {
    el('simular').addEventListener('click', function () {
      var res = simulate(sugerido, 10000);
      el('resultado-simulacion').innerHTML =
        '<p>Boleto jugado: <strong>' + sugerido.join(', ') + '</strong> en ' +
        fmtInt(res.sorteos) + ' sorteos simulados.</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Aciertos</th><th>Veces</th><th>%</th></tr></thead><tbody>' +
        [6, 5, 4, 3, 2, 1, 0].map(function (h) {
          return '<tr><td>' + h + '</td><td>' + fmtInt(res.dist[h]) + '</td><td>' +
            (res.dist[h] / res.sorteos * 100).toFixed(3) + '%</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<p>Media: <strong>' + res.media.toFixed(3) + ' aciertos/sorteo</strong> ' +
        '(esperado por azar: 0,900) · Máximo: <strong>' + res.maximo + '</strong> · ' +
        'Al menos 3 aciertos: <strong>' + res.pctAlMenos3.toFixed(3) + '%</strong> ' +
        '(teórico: 3,343%).</p>' +
        '<p class="small">⚠️ Simulación del azar, no predicción: cualquier otro ' +
        'boleto daría la misma distribución. Pegar los 6 sigue siendo ' +
        '0,000026% por sorteo.</p>';
    });
  }

  // Rankings
  var calientes = stats.slice().sort(function (a, b) { return b.veces - a.veces || a.n - b.n; }).slice(0, 5);
  var frios = stats.slice().sort(function (a, b) { return a.veces - b.veces || a.n - b.n; }).slice(0, 5);
  if (el('top-calientes')) el('top-calientes').innerHTML = calientes.map(function (s) {
    return '<li><strong>' + s.n + '</strong> — ' + s.veces + ' veces (' + s.pct.toFixed(1) + '% de los sorteos)</li>';
  }).join('');
  if (el('top-frios')) el('top-frios').innerHTML = frios.map(function (s) {
    return '<li><strong>' + s.n + '</strong> — ' + s.veces + ' veces (' + s.pct.toFixed(1) + '% de los sorteos)</li>';
  }).join('');

  // Tabla de frecuencia
  var maxFreq = Math.max.apply(null, stats.map(function (s) { return s.veces; }));
  if (el('tabla-frecuencia')) el('tabla-frecuencia').querySelector('tbody').innerHTML = stats.map(function (s) {
    var w = Math.round(s.veces / maxFreq * 100);
    return '<tr><td><strong>' + s.n + '</strong></td><td>' + s.veces + '</td><td>' +
      s.pct.toFixed(1) + '%</td><td>' + (s.desv >= 0 ? '+' : '') + s.desv.toFixed(1) +
      '</td><td>' + s.ultima + '</td><td>' + s.atraso + '</td><td><span class="bar" style="width:' +
      w + 'px"></span></td></tr>';
  }).join('');

  // Gráfico de barras en canvas
  var canvas = el('chart');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height, pad = 30;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#64748b'; ctx.font = '11px Arial';
    ctx.fillText('Frecuencia por número (esperado: ' + expected.toFixed(1) + ')', pad, 16);
    var bw = (W - pad * 2) / 40;
    stats.forEach(function (s, i) {
      var h = (s.veces / maxFreq) * (H - 70);
      var x = pad + i * bw, y = H - 30 - h;
      ctx.fillStyle = s.n === 22 ? '#b45309' : '#facc15';
      ctx.fillRect(x + 1, y, bw - 2, h);
      ctx.fillStyle = '#1e293b';
      if (i % 2 === 0) ctx.fillText(String(s.n), x + 1, H - 12);
    });
    ctx.strokeStyle = '#dc2626'; ctx.setLineDash([5, 4]);
    var yExp = H - 30 - (expected / maxFreq) * (H - 70);
    ctx.beginPath(); ctx.moveTo(pad, yExp); ctx.lineTo(W - pad, yExp); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#dc2626'; ctx.fillText('esperado ' + expected.toFixed(1), W - 110, yExp - 4);
  }

  // Tabla de todos los sorteos (más reciente primero)
  if (el('tabla-sorteos')) el('tabla-sorteos').querySelector('tbody').innerHTML = draws.slice().reverse().map(function (d) {
    return '<tr><td>' + d.fecha + '</td><td>' + ballsHtml(d.numeros) + '</td><td>' +
      (d.mas === null ? '—' : d.mas) + '</td><td>' + (d.supermas === null ? '—' : d.supermas) + '</td></tr>';
  }).join('');

  // Buscador por fecha
  function buscar() {
    var f = el('fecha').value;
    var d = draws.find(function (x) { return x.fecha === f; });
    el('resultado-busqueda').innerHTML = d
      ? '<strong>' + d.fecha + ':</strong> ' + d.numeros.join(', ') + ' · Más ' +
        (d.mas === null ? '—' : d.mas) + ' · Súper Más ' + (d.supermas === null ? '—' : d.supermas)
      : 'No hay sorteo registrado el ' + f + ' en este dataset' +
        (total ? ' (' + fechaCorta(draws[0].fecha) + ' – ' + fechaCorta(draws[total - 1].fecha) + ').' : '.');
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
    box.textContent = 'Próximo sorteo: ' + fechaSorteoLarga(target) +
      ', 8:55 p. m. (hora de Rep. Dom.) — faltan ' +
      dias + (dias === 1 ? ' día, ' : ' días, ') + horas + ' h, ' + mins + ' min, ' + segs + ' s.';
  }
  tick(); setInterval(tick, 1000);

  // Expuesto para pruebas locales
  if (typeof window !== 'undefined') {
    window.LotoLab = { analyzeTicket: analyzeTicket, probabilities: probabilities,
      randomTicket: randomTicket, sugerido: sugerido, total: total,
      multiTicketProbability: multiTicketProbability,
      ticketsForProbability: ticketsForProbability, simulate: simulate,
      nextDrawDate: nextDrawDate, parseBoletoParam: parseBoletoParam,
      buildShareUrl: buildShareUrl, analysisSummaryText: analysisSummaryText,
      ticketSummary: ticketSummary, chiSquare: chiSquare, gammaincc: gammaincc,
      STORAGE_KEY: STORAGE_KEY };
  }
})();
