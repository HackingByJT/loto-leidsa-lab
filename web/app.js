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
  function ballsHtml(nums) {
    return nums.map(function (x) { return '<span class="ball">' + x + '</span>'; }).join('');
  }

  // Boleto sugerido: 6 más frecuentes históricos (misma probabilidad que todos)
  var calientes6 = stats.slice().sort(function (a, b) { return b.veces - a.veces || a.n - b.n; }).slice(0, 6);
  var sugerido = calientes6.map(function (s) { return s.n; }).sort(function (a, b) { return a - b; });
  if (el('boleto-sugerido')) {
    el('boleto-sugerido').innerHTML = ballsHtml(sugerido) +
      ' <span class="small">(' + sugerido.join(', ') + ' — 6/6 = 0,000026%, igual que cualquier boleto)</span>';
  }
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
  if (el('analizar-boleto')) {
    el('analizar-boleto').addEventListener('click', function () {
      var inputs = document.querySelectorAll('.boleto-num'), nums = [];
      for (var i = 0; i < inputs.length; i++) nums.push(inputs[i].value === '' ? NaN : Number(inputs[i].value));
      el('resultado-analisis').innerHTML = renderAnalysis(analyzeTicket(nums));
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
          'solo sube comprando más combinaciones distintas.</p>';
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
  el('top-calientes').innerHTML = calientes.map(function (s) {
    return '<li><strong>' + s.n + '</strong> — ' + s.veces + ' veces (' + s.pct.toFixed(1) + '% de los sorteos)</li>';
  }).join('');
  el('top-frios').innerHTML = frios.map(function (s) {
    return '<li><strong>' + s.n + '</strong> — ' + s.veces + ' veces (' + s.pct.toFixed(1) + '% de los sorteos)</li>';
  }).join('');

  // Tabla de frecuencia
  var maxFreq = Math.max.apply(null, stats.map(function (s) { return s.veces; }));
  el('tabla-frecuencia').querySelector('tbody').innerHTML = stats.map(function (s) {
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
  el('tabla-sorteos').querySelector('tbody').innerHTML = draws.slice().reverse().map(function (d) {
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
      : 'No hay sorteo registrado el ' + f + ' en este dataset (3 ene 2024 – 9 dic 2026).';
  }
  el('buscar').addEventListener('click', buscar);

  // Cuenta atrás al próximo sorteo: sábado 12 dic 2026, 20:55 America/Santo_Domingo (UTC-4)
  var target = new Date('2026-12-12T20:55:00-04:00').getTime();
  function tick() {
    var diff = target - Date.now(), box = el('countdown');
    if (!box) return;
    if (diff <= 0) {
      box.textContent = 'El sorteo del sábado 12 de diciembre de 2026, 8:55 p. m., ya pasó o está en curso. Consulta el resultado oficial de Leidsa.';
      return;
    }
    var dias = Math.floor(diff / 86400000), horas = Math.floor(diff % 86400000 / 3600000);
    var mins = Math.floor(diff % 3600000 / 60000), segs = Math.floor(diff % 60000 / 1000);
    box.textContent = 'Próximo sorteo: sábado 12 de diciembre de 2026, 8:55 p. m. (hora de Rep. Dom.) — faltan ' +
      dias + ' días, ' + horas + ' h, ' + mins + ' min, ' + segs + ' s.';
  }
  tick(); setInterval(tick, 1000);

  // Expuesto para pruebas locales
  if (typeof window !== 'undefined') {
    window.LotoLab = { analyzeTicket: analyzeTicket, probabilities: probabilities,
      randomTicket: randomTicket, sugerido: sugerido, total: total,
      multiTicketProbability: multiTicketProbability,
      ticketsForProbability: ticketsForProbability, simulate: simulate };
  }
})();
