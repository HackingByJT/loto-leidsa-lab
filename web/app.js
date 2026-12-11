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

  // --- Más (1-12) y Súper Más (1-15): historia descriptiva, no predicción.
  // Todo se deriva de LOTO_DRAWS; el Más puede faltar (null) en algún sorteo.
  function fmtIntEs(x) { return Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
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
      return { error: 'El ' + label + ' debe ser un entero entre 1 y ' + max + ' (o déjalo vacío).' };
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
  function fechaSorteoLarga(date) { // fecha AST de un instante, en español
    var wall = new Date(date.getTime() - AST_OFFSET_MS);
    return DIAS[wall.getUTCDay()] + ' ' + wall.getUTCDate() + ' de ' +
      MESES[wall.getUTCMonth()] + ' de ' + wall.getUTCFullYear();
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
      return { error: 'El boleto del enlace no es válido: deben ser 6 números distintos entre 1 y 40.' };
    }
    var extras = normalizeExtras({ mas: getParam(search, 'mas'),
      supermas: getParam(search, 'supermas') });
    if (extras.error)
      return { error: 'El enlace no es válido: ' + extras.error };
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
    return url + q + '#analizador';
  }

  // Boleto sugerido: 6 más frecuentes históricos (misma probabilidad que todos)
  var calientes6 = stats.slice().sort(function (a, b) { return b.veces - a.veces || a.n - b.n; }).slice(0, 6);
  var sugerido = calientes6.map(function (s) { return s.n; }).sort(function (a, b) { return a - b; });
  if (el('boleto-sugerido')) {
    el('boleto-sugerido').innerHTML = ballsHtml(sugerido) +
      ' <span class="small">(' + sugerido.join(', ') + ' — 6/6 = 0,000026%, igual que cualquier boleto)</span>';
  }
  if (el('sugerido-mas-supermas') && masStats.sugerido && supermasStats.sugerido) {
    var tieNote = function (st) {
      return st.calientes.length > 1
        ? ' (empatado con ' + st.calientes.slice(1).map(function (s) { return s.n; }).join(', ') + ')'
        : '';
    };
    el('sugerido-mas-supermas').innerHTML =
      '<strong>Más y Súper Más más frecuentes (descriptivo):</strong>' +
      extraBallHtml('Más', masStats.sugerido.n, 'mas') +
      ' <span class="small">' + masStats.sugerido.veces + ' veces en ' + masStats.valores +
      ' valores' + tieNote(masStats) + ' — probabilidad exacta 1/12 = 8,333%, ' +
      'la misma que cualquier Más</span>' +
      extraBallHtml('Súper Más', supermasStats.sugerido.n, 'supermas') +
      ' <span class="small">' + supermasStats.sugerido.veces + ' veces en ' +
      supermasStats.valores + ' valores' + tieNote(supermasStats) +
      ' — probabilidad exacta 1/15 = 6,667%, la misma que cualquier Súper Más. ' +
      'Ser el más frecuente en la historia no da ninguna ventaja.</span>';
  }
  // Sección Más y Súper Más: tablas, chi-cuadrado y probabilidades exactas
  (function renderMasSupermas() {
    function renderExtra(st, resumenId, tablaId, label, cls) {
      var resumen = el(resumenId), tabla = el(tablaId);
      if (!resumen && !tabla) return;
      var hot = st.calientes.map(function (s) { return s.n; });
      var cold = st.frios.map(function (s) { return s.n; });
      var fmtList = function (list) {
        return list.map(function (s) { return s.n + ' (' + s.veces + ' veces)'; }).join(', ');
      };
      if (resumen) {
        resumen.innerHTML = '<strong>' + st.valores + ' valores</strong> registrados' +
          (st.faltantes.length
            ? ' (sin dato el ' + st.faltantes.join(', ') + ')' : '') +
          '. Esperado por azar: <strong>' + fmtDec(st.esperado, 2) + ' veces</strong> por número (' +
          fmtDec(100 / st.max, 3) + '% de los valores). Más frecuente(s): <strong>' +
          fmtList(st.calientes) + '</strong>. Menos frecuente(s): <strong>' + fmtList(st.frios) +
          '</strong>. Chi-cuadrado de uniformidad: <strong>χ² = ' + fmtDec(st.chi.chi2, 2) +
          ', ' + st.chi.df + ' gl, p = ' + fmtDec(st.chi.p, 3) + '</strong> — ' +
          (st.chi.p > 0.05
            ? 'compatible con el azar (p &gt; 0,05); no hay patrón aprovechable.'
            : 'por debajo de 0,05; aun así no convierte el pasado en predicción.') +
          ' Cualquier ' + label + ' tiene la misma probabilidad en el próximo sorteo.';
      }
      if (tabla) {
        var maxF = Math.max.apply(null, st.numeros.map(function (s) { return s.veces; }));
        tabla.querySelector('tbody').innerHTML = st.numeros.map(function (s) {
          var rowCls = hot.indexOf(s.n) >= 0 ? ' class="caliente"'
            : (cold.indexOf(s.n) >= 0 ? ' class="frio"' : '');
          var tag = hot.indexOf(s.n) >= 0 ? ' 🔥' : (cold.indexOf(s.n) >= 0 ? ' ❄️' : '');
          return '<tr' + rowCls + '><td><strong>' + s.n + '</strong>' + tag + '</td><td>' +
            s.veces + '</td><td>' + fmtDec(s.pct, 1) + '%</td><td>' + s.ultima + '</td><td>' +
            s.atraso + '</td><td><span class="bar ' + cls + '" style="width:' +
            Math.round(s.veces / maxF * 100) + 'px"></span></td></tr>';
        }).join('');
      }
    }
    renderExtra(masStats, 'mas-resumen', 'tabla-mas', 'Más', 'mas');
    renderExtra(supermasStats, 'supermas-resumen', 'tabla-supermas', 'Súper Más', 'supermas');
    var tablaProb = el('tabla-probabilidades-mas');
    if (tablaProb) {
      var ep = extraProbabilities();
      var rows = [
        ['Acertar el Más', ep.mas], ['Acertar el Súper Más', ep.supermas],
        ['Acertar Más y Súper Más', ep.ambos],
        ['6/6 + Más', ep.seisMas], ['6/6 + Súper Más', ep.seisSupermas],
        ['6/6 + Más + Súper Más', ep.seisAmbos]
      ];
      tablaProb.querySelector('tbody').innerHTML = rows.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td>1 en ' + fmtIntEs(r[1].denominador) +
          ' (1/' + fmtIntEs(r[1].denominador) + ')</td><td>' + fmtPctEs(r[1].pct) + '</td></tr>';
      }).join('');
      var setT = function (id, txt) { if (el(id)) el(id).textContent = txt; };
      setT('formula-6-mas', fmtIntEs(ep.seisMas.denominador));
      setT('formula-6-supermas', fmtIntEs(ep.seisSupermas.denominador));
      setT('formula-6-ambos', fmtIntEs(ep.seisAmbos.denominador));
      setT('formula-esperado-mas', masStats.valores + ' ÷ 12 = ' + fmtDec(masStats.esperado, 2) +
        ' y ' + supermasStats.valores + ' ÷ 15 = ' + fmtDec(supermasStats.esperado, 2));
    }
  })();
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
  function analyzeTicket(nums, extras) {
    var norm = normalizeExtras(extras);
    if (norm.error) return { error: norm.error };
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
    var html = '<h3>Tu boleto: ' + res.numeros.join(', ') +
      (extrasTxt ? ' · ' + extrasTxt : '') + '</h3><p class="balls">' + ballsHtml(res.numeros) +
      extraBallHtml('Más', res.mas, 'mas') + extraBallHtml('Súper Más', res.supermas, 'supermas') + '</p>';
    html += '<div class="table-wrap"><table><thead><tr><th>Número</th><th>Veces en ' + res.total +
      ' sorteos</th><th>% sorteos</th><th>Última vez</th><th>Atraso (sorteos)</th></tr></thead><tbody>' +
      res.perNumber.map(function (s) {
        return '<tr><td><button type="button" class="num-btn" data-numero="' + s.n +
      '" aria-label="Ver detalle del número ' + s.n + '">' + s.n + '</button></td><td>' + s.veces + '</td><td>' +
          s.pct.toFixed(1) + '%</td><td>' + s.ultima + '</td><td>' + s.atraso + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var extraLi = function (det) {
      if (!det) return '';
      return '<li><strong>' + det.label + ' ' + det.valor + ':</strong> salió ' + det.veces +
        ' veces en ' + det.valores + ' valores (' + fmtDec(det.pct, 1) +
        '%; esperado por azar: ' + fmtDec(det.esperado, 2) + ' veces), última vez el ' +
        det.ultima + ', atraso de ' + det.atraso + ' sorteo(s). Probabilidad exacta de ' +
        'acertarlo: 1 en ' + det.denominador + ' (' + fmtPctEs(det.probabilidadPct) +
        '), la misma que cualquier ' + det.label + '.</li>';
    };
    html += '<ul>' +
      '<li><strong>Suma:</strong> ' + res.suma + ' (media histórica por sorteo: ' + res.sumaMedia.toFixed(1) + '; esperada por azar: 123,0)</li>' +
      '<li><strong>Pares/impares:</strong> ' + res.pares + ' pares, ' + res.impares + ' impares</li>' +
      extraLi(res.masDetalle) + extraLi(res.supermasDetalle) +
      '<li><strong>Combinación exacta' + (extrasTxt ? ' (6 números + ' + extrasTxt + ')' : '') +
      ':</strong> ' + (res.exactWithExtrasDates.length
        ? 'salió ' + res.exactWithExtrasDates.length + ' vez/veces en el dataset: el ' +
          res.exactWithExtrasDates.join(', ')
        : 'nunca salió completa' + (extrasTxt ? ' con ese Más/Súper Más' : '') +
          ' en los ' + res.total + ' sorteos del dataset') + '</li>' +
      (extrasTxt && res.exactDates.length !== res.exactWithExtrasDates.length
        ? '<li><strong>Los 6 números sin Más/Súper Más:</strong> salieron el ' +
          res.exactDates.join(', ') + '.</li>' : '') +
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
      (extrasTxt
        ? '<p><strong>Probabilidad conjunta exacta de 6/6 + ' + extrasTxt + ':</strong> 1 en ' +
          fmtIntEs(res.jointProbability.denominador) + ' (' + fmtPctEs(res.jointProbability.pct) +
          '), igual para cualquier combinación. ' +
          (res.mas !== null && res.supermas !== null
            ? 'Acertar ambos (Más y Súper Más, sin contar los 6): 1 en 180 (0,556%). '
            : '') + '</p>'
        : '<p class="small">Si añades Más y/o Súper Más arriba, aquí verás también su ' +
          'probabilidad conjunta exacta (6/6+Más = 1 en 46.060.560; ' +
          '6/6+Súper Más = 1 en 57.575.700; 6/6+ambos = 1 en 690.908.400).</p>') +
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
    var extrasTxt = extrasLabel(res.extras);
    var extraLine = function (det) {
      return det ? det.label + ' ' + det.valor + ': ' + det.veces + ' veces en ' +
        det.valores + ' valores (' + fmtDec(det.pct, 1) + '%), última vez ' + det.ultima +
        ', atraso ' + det.atraso + ' sorteo(s); probabilidad exacta 1 en ' +
        det.denominador + ' (' + fmtPctEs(det.probabilidadPct) + '), igual que cualquier ' +
        det.label + '.\n' : '';
    };
    return 'LotoLeidsa Lab — análisis histórico de mi boleto\n' +
      'Boleto: ' + res.numeros.join(', ') + (extrasTxt ? ' · ' + extrasTxt : '') + '\n' +
      'Suma: ' + res.suma + ' · Pares: ' + res.pares + ', impares: ' + res.impares + '\n' +
      extraLine(res.masDetalle) + extraLine(res.supermasDetalle) +
      'Mejor coincidencia histórica: ' + res.bestMatch + ' aciertos en ' + res.total + ' sorteos' +
      (res.exactWithExtrasDates.length
        ? ' (la combinación exacta' + (extrasTxt ? ' con ' + extrasTxt : '') +
          ' salió el ' + res.exactWithExtrasDates.join(', ') + ')'
        : ' (la combinación exacta' + (extrasTxt ? ' con ' + extrasTxt : '') +
          ' nunca salió completa en el dataset)') + '\n' +
      'Probabilidad exacta de 6/6: 1 en 3.838.380 (0,000026%), igual que cualquier boleto.\n' +
      (extrasTxt
        ? 'Probabilidad conjunta exacta de 6/6 + ' + extrasTxt + ': 1 en ' +
          fmtIntEs(res.jointProbability.denominador) + ' (' +
          fmtPctEs(res.jointProbability.pct) + '), igual para cualquier combinación.\n'
        : '') +
      'Historia, no pronóstico: el pasado no cambia la probabilidad del próximo sorteo.\n' +
      (url || buildShareUrl(res.numeros, null, res.extras));
  }
  if (el('compartir-boleto')) {
    el('compartir-boleto').addEventListener('click', function () {
      var res = analyzeTicket(readTicketInputs(), readExtrasInputs());
      if (res.error) {
        setFeedback('compartir-feedback', '⚠️ ' + res.error + ' Completa el boleto antes de compartirlo.', true);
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
      setExtrasInputs(fromUrl);
      runAnalysis(fromUrl.numeros, fromUrl);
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
      var extrasTxt = extrasLabel(t);
      return '<li><strong>' + escapeHtml(t.name) + '</strong> ' + ballsHtml(t.numeros) +
        extraBallHtml('Más', t.mas, 'mas') + extraBallHtml('Súper Más', t.supermas, 'supermas') +
        ' <span class="small">(' + t.numeros.join(', ') +
        (extrasTxt ? ' · ' + extrasTxt : '') + ')</span>' +
        ' <button type="button" class="secondary" data-accion="cargar" data-indice="' + i +
        '" aria-label="Cargar y analizar el boleto ' + escapeHtml(t.name) + '">Cargar</button>' +
        ' <button type="button" class="secondary" data-accion="borrar" data-indice="' + i +
        '" aria-label="Borrar el boleto guardado ' + escapeHtml(t.name) + '">Borrar</button></li>';
    }).join('');
    comp.innerHTML = '<h4>Comparación descriptiva (sin ranking: ninguno tiene más probabilidad)</h4>' +
      '<div class="table-wrap"><table><thead><tr><th>Nombre</th><th>Números</th><th>Más</th>' +
      '<th>Súper Más</th><th>Suma</th>' +
      '<th>Pares</th><th>Frecuencia media histórica</th><th>Mejor coincidencia histórica</th>' +
      '<th>Aciertos esperados/sorteo</th></tr></thead><tbody>' +
      list.map(function (t) {
        var s = ticketSummary(t.numeros, t);
        var cell = function (det) {
          return det ? det.valor + ' (' + det.veces + ' veces, atraso ' + det.atraso + ')' : '—';
        };
        return '<tr><td>' + escapeHtml(t.name) + '</td><td>' + t.numeros.join(', ') +
          '</td><td>' + cell(s.masDetalle) + '</td><td>' + cell(s.supermasDetalle) +
          '</td><td>' + s.suma + '</td><td>' + s.pares + '</td><td>' +
          fmtDec(s.frecuenciaMedia, 1) + ' veces</td><td>' + s.mejorCoincidencia +
          '</td><td>0,90</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="small">Todos tienen la misma probabilidad exacta: 6/6 = 1 en 3.838.380; ' +
      'cualquier Más vale 1/12 y cualquier Súper Más 1/15. ' +
      'Las diferencias de la tabla son solo historia.</p>';
  }
  if (el('guardar-boleto')) {
    el('guardar-boleto').addEventListener('click', function () {
      var res = analyzeTicket(readTicketInputs(), readExtrasInputs());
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
      var entry = { name: name, numeros: res.numeros };
      if (res.mas !== null) entry.mas = res.mas;
      if (res.supermas !== null) entry.supermas = res.supermas;
      list.push(entry);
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
        setExtrasInputs(ticket);
        runAnalysis(ticket.numeros, ticket);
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
      var res = analyzeTicket(readTicketInputs(), readExtrasInputs());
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
      var extraCheck = function (label, mine, drawn) {
        if (mine === null || mine === undefined) return '';
        if (drawn === null || drawn === undefined)
          return '<li><strong>' + label + ':</strong> tu ' + mine +
            ' — sin dato en ese sorteo del dataset, no se puede comprobar.</li>';
        return '<li><strong>' + label + ':</strong> tu ' + mine + ' vs. ' + drawn +
          ' del sorteo — <strong>' + (mine === drawn ? 'acierto ✅' : 'sin acierto') +
          '</strong> (probabilidad exacta de acertarlo: 1 en ' +
          (label === 'Más' ? 12 : 15) + ', igual que cualquier ' + label + ').</li>';
      };
      var extrasHtml = extraCheck('Más', res.mas, draw.mas) +
        extraCheck('Súper Más', res.supermas, draw.supermas);
      box.innerHTML = '<p><strong>' + fechaLarga(draw.fecha) + ':</strong> ' +
        ballsHtml(draw.numeros, hits) + ' · Más ' +
        (draw.mas === null ? '—' : draw.mas) + ' · Súper Más ' +
        (draw.supermas === null ? '—' : draw.supermas) + '</p>' +
        '<p>Tu boleto (' + res.numeros.join(', ') +
        (extrasLabel(res.extras) ? ' · ' + extrasLabel(res.extras) : '') +
        ') habría tenido <strong>' + hits.length +
        ' acierto(s)</strong>' + (hits.length ? ': ' + hits.join(', ') : '') + '.</p>' +
        (extrasHtml ? '<ul>' + extrasHtml + '</ul>' : '') +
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
    return '<tr><td><button type="button" class="num-btn" data-numero="' + s.n +
      '" aria-label="Ver detalle del número ' + s.n + '">' + s.n + '</button></td><td>' + s.veces + '</td><td>' +
      s.pct.toFixed(1) + '%</td><td>' + (s.desv >= 0 ? '+' : '') + s.desv.toFixed(1) +
      '</td><td>' + s.ultima + '</td><td>' + s.atraso + '</td><td><span class="bar" style="width:' +
      w + 'px"></span></td></tr>';
  }).join('');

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
    ctx.fillText('Frecuencia por número (esperado: ' + expected.toFixed(1) + ')', pad, 16);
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
    ctx.fillStyle = dark ? '#fca5a5' : '#dc2626'; ctx.fillText('esperado ' + expected.toFixed(1), W - 110, yExp - 4);
  }
  }
  drawChart();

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
      btn.textContent = theme === 'dark' ? '☀️ Tema claro' : '🌙 Tema oscuro';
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
      var t = hi === lo ? 0 : (d.valor - lo) / (hi - lo);
      var label = heatmapMode === 'atraso'
        ? d.atraso + ' sorteos sin salir' : d.veces + ' veces';
      return '<button type="button" class="heat-cell' +
        (d.n === selectedNumber ? ' selected' : '') + '" data-numero="' + d.n +
        '" style="background:' + heatColor(t, heatmapMode) +
        '" aria-label="Número ' + d.n + ': ' + label + '. Ver detalle">' +
        d.n + '<small>' + d.valor + '</small></button>';
    }).join('');
    var bf = el('heatmap-frecuencia'), ba = el('heatmap-atraso');
    if (bf) bf.setAttribute('aria-pressed', heatmapMode === 'frecuencia' ? 'true' : 'false');
    if (ba) ba.setAttribute('aria-pressed', heatmapMode === 'atraso' ? 'true' : 'false');
    var leg = el('heatmap-leyenda');
    if (leg) leg.textContent = (heatmapMode === 'atraso'
      ? 'Color más intenso = más sorteos sin salir (atraso histórico). '
      : 'Color más intenso = más frecuente en la historia. ') +
      'La tabla de frecuencia de arriba es la alternativa en texto de este gráfico. ' +
      'Ni la frecuencia ni el atraso cambian la probabilidad del próximo sorteo (15% por número).';
  }
  function renderNumberDetail(n) {
    var box = el('detalle-numero'), d = numberDetail(n);
    if (!box || !d) return null;
    selectedNumber = d.n;
    var years = Object.keys(d.porAnio).sort().map(function (y) {
      return y + ': ' + d.porAnio[y];
    }).join(' · ') || '—';
    box.innerHTML =
      '<h4>Detalle histórico del número ' + d.n + '</h4>' +
      '<div class="detail-grid">' +
      '<span><strong>Veces:</strong> ' + d.veces + ' (' + fmtDec(d.pct, 1) +
        '% de los sorteos; esperado ' + fmtDec(d.esperado, 1) + ')</span>' +
      '<span><strong>Última vez:</strong> ' + d.ultima + '</span>' +
      '<span><strong>Atraso:</strong> ' + d.atraso + ' sorteos</span>' +
      '<span><strong>Hueco medio/máx:</strong> ' +
        (d.huecoMedio === null ? '—' : fmtDec(d.huecoMedio, 1)) + ' / ' +
        (d.huecoMax === null ? '—' : d.huecoMax) + ' sorteos</span>' +
      '<span><strong>Por año:</strong> ' + years + '</span>' +
      '<span><strong>Probabilidad próximo sorteo:</strong> 15% (6/40), igual que cualquier número</span>' +
      '</div>' +
      '<p><strong>Suele salir junto a:</strong> ' +
      d.coocurrencias.map(function (c) {
        return '<button type="button" class="num-btn" data-numero="' + c.n +
          '" aria-label="Ver detalle del número ' + c.n + '">' + c.n + '</button> (' +
          c.veces + ' veces)';
      }).join(', ') + '.</p>' +
      '<p class="small"><strong>Apariciones recientes:</strong> ' +
      d.recientes.join(', ') + '. Historia descriptiva, no predicción.</p>';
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
      if (t) selectNumber(Number(t.getAttribute('data-numero')), true);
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
  (function renderHistogram() {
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
        '" fill="#facc15" stroke="#b45309"><title>Suma ' + b.desde + '–' + b.hasta +
        ': ' + b.veces + ' sorteos</title></rect>' +
        '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (by - 4).toFixed(1) +
        '" font-size="12" text-anchor="middle">' + b.veces + '</text>' +
        '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (H - 26) +
        '" font-size="11" text-anchor="middle">' + b.desde + '</text>';
    }).join('');
    box.innerHTML = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H +
      '" role="img" aria-label="Histograma de la suma de los 6 números en ' + h.total +
      ' sorteos; media observada ' + fmtDec(h.media, 1) +
      ', media teórica 123">' + bars +
      '<line class="axis" x1="' + pad + '" y1="' + (H - 44) + '" x2="' + (W - pad) +
      '" y2="' + (H - 44) + '"/>' +
      '<line class="mean-line" x1="' + x(h.teorica).toFixed(1) + '" y1="18" x2="' +
      x(h.teorica).toFixed(1) + '" y2="' + (H - 44) + '"/>' +
      '<text x="' + (x(h.teorica) + 6).toFixed(1) + '" y="30" font-size="13">media teórica 123</text>' +
      '<text x="' + pad + '" y="' + (H - 6) + '" font-size="12">Suma de los 6 números (rangos de 10)</text>' +
      '</svg>';
    var res = el('histograma-resumen');
    if (res) res.textContent = 'Media observada: ' + fmtDec(h.media, 1) +
      ' frente a 123,0 teórica en ' + h.total + ' sorteos. La forma es la campana ' +
      'esperada por azar; una suma «típica» no tiene más probabilidad de ganar.';
  })();

  // --- Render: ventana móvil ---
  var rollingWindow = 30;
  function renderRolling() {
    var box = el('ventana-movil');
    if (!box) return;
    var r = rollingCounts(rollingWindow);
    var row = function (f) {
      var wpx = Math.min(120, Math.abs(f.diferencia) * 6);
      return '<tr><td><button type="button" class="num-btn" data-numero="' + f.n +
        '" aria-label="Ver detalle del número ' + f.n + '">' + f.n + '</button></td><td>' +
        f.vecesVentana + ' (' + fmtDec(f.pctVentana, 1) + '%)</td><td>' +
        fmtDec(f.pctHistorico, 1) + '%</td><td>' +
        (f.diferencia >= 0 ? '+' : '') + fmtDec(f.diferencia, 1) +
        ' pp <span class="rolling-bar' + (f.diferencia < 0 ? ' down' : '') +
        '" style="width:' + wpx.toFixed(0) + 'px"></span></td></tr>';
    };
    box.innerHTML =
      '<div class="two-col"><div><h4>Más por encima de su histórico (últimos ' +
      r.ventana + ')</h4><div class="table-wrap"><table><thead><tr><th>Número</th>' +
      '<th>En ventana</th><th>Histórico</th><th>Diferencia</th></tr></thead><tbody>' +
      r.suben.map(row).join('') + '</tbody></table></div></div>' +
      '<div><h4>Más por debajo de su histórico (últimos ' + r.ventana +
      ')</h4><div class="table-wrap"><table><thead><tr><th>Número</th>' +
      '<th>En ventana</th><th>Histórico</th><th>Diferencia</th></tr></thead><tbody>' +
      r.bajan.map(row).join('') + '</tbody></table></div></div></div>';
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
  (function renderPairs() {
    var box = el('heatmap-pares');
    if (!box) return;
    var p = pairCounts(), cell = 15, off = 26, size = off + 40 * cell + 4;
    var parts = ['<svg class="chart-svg" viewBox="0 0 ' + size + ' ' + size +
      '" role="img" aria-label="Mapa de calor de pares: veces que cada pareja de números ' +
      'salió junta. Esperado por azar ' + fmtDec(p.esperado, 2) + ' por pareja; máximo ' +
      p.max.a + '-' + p.max.b + ' con ' + p.max.veces + ' veces">'];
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
          var t = p.max.veces ? v / p.max.veces : 0;
          var isMax = (a === p.max.a && b === p.max.b) || (a === p.max.b && b === p.max.a);
          parts.push('<rect x="' + x + '" y="' + y + '" width="' + cell +
            '" height="' + cell + '" fill="' + heatColor(t, 'frecuencia') + '"' +
            (isMax ? ' stroke="#dc2626" stroke-width="2"' : '') +
            '><title>Par ' + Math.min(a, b) + '-' + Math.max(a, b) + ': ' + v +
            ' veces (esperado ' + fmtDec(p.esperado, 2) + ')</title></rect>');
        }
      }
    }
    parts.push('</svg>');
    box.innerHTML = parts.join('');
    var res = el('pares-resumen');
    if (res) res.textContent = 'Esperado por azar: ' + fmtDec(p.esperado, 2) +
      ' veces por pareja (780 parejas). La más repetida es ' + p.max.a + '-' + p.max.b +
      ' con ' + p.max.veces + ' veces (marcada en rojo), normal al mirar tantas parejas. ' +
      'Ninguna pareja tiene ventaja en el próximo sorteo.';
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
      extraProbabilities: extraProbabilities, validateExtra: validateExtra,
      normalizeExtras: normalizeExtras, renderAnalysis: renderAnalysis,
      loadSaved: loadSaved, STORAGE_KEY: STORAGE_KEY,
      numberDetail: numberDetail, pairCounts: pairCounts,
      rollingCounts: rollingCounts, sumHistogram: sumHistogram,
      heatmapData: heatmapData, applyTheme: applyTheme,
      currentTheme: currentTheme, selectNumber: selectNumber };
  }
})();
