/* LotoLeidsa Lab — app.js
   Estadística histórica descriptiva, NO predicción.
   Datos en data.js (LOTO_DRAWS), generados desde el CSV real. */
(function () {
  'use strict';
  var draws = (typeof LOTO_DRAWS !== 'undefined') ? LOTO_DRAWS : [];
  var total = draws.length;
  var expected = total * 6 / 40;
  var el = function (id) { return document.getElementById(id); };

  // Frecuencias, última vez y atraso (en sorteos, contando desde el final).
  var freq = {}, lastIdx = {};
  for (var n = 1; n <= 40; n++) { freq[n] = 0; lastIdx[n] = -1; }
  draws.forEach(function (d, i) {
    d.numeros.forEach(function (num) { freq[num]++; lastIdx[num] = i; });
  });
  var stats = [];
  for (var k = 1; k <= 40; k++) {
    var atraso = lastIdx[k] === -1 ? total : (total - 1 - lastIdx[k]);
    stats.push({
      n: k, veces: freq[k], pct: (freq[k] / total * 100),
      desv: freq[k] - expected,
      ultima: lastIdx[k] === -1 ? '—' : draws[lastIdx[k]].fecha,
      atraso: atraso
    });
  }
  el('total-sorteos').textContent = total;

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
      ctx.fillStyle = s.n === 10 ? '#b45309' : '#facc15';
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
    var balls = d.numeros.map(function (num) { return '<span class="ball">' + num + '</span>'; }).join('');
    return '<tr><td>' + d.fecha + '</td><td>' + balls + '</td><td>' + d.mas + '</td><td>' + d.supermas + '</td></tr>';
  }).join('');

  // Buscador por fecha
  function buscar() {
    var f = el('fecha').value;
    var d = draws.find(function (x) { return x.fecha === f; });
    el('resultado-busqueda').innerHTML = d
      ? '<strong>' + d.fecha + ':</strong> ' + d.numeros.join(', ') + ' · Más ' + d.mas + ' · Súper Más ' + d.supermas
      : 'No hay sorteo registrado el ' + f + ' en este dataset (10 dic 2025 – 9 dic 2026).';
  }
  el('buscar').addEventListener('click', buscar);

  // Cuenta atrás al próximo sorteo: sábado 12 dic 2026, 20:55 America/Santo_Domingo (UTC-4)
  var target = new Date('2026-12-12T20:55:00-04:00').getTime();
  function tick() {
    var diff = target - Date.now();
    var box = el('countdown');
    if (diff <= 0) {
      box.textContent = 'El sorteo del sábado 12 de diciembre de 2026, 8:55 p. m., ya pasó o está en curso. Consulta el resultado oficial de Leidsa.';
      return;
    }
    var dias = Math.floor(diff / 86400000);
    var horas = Math.floor(diff % 86400000 / 3600000);
    var mins = Math.floor(diff % 3600000 / 60000);
    var segs = Math.floor(diff % 60000 / 1000);
    box.textContent = 'Próximo sorteo: sábado 12 de diciembre de 2026, 8:55 p. m. (hora de Rep. Dom.) — faltan ' +
      dias + ' días, ' + horas + ' h, ' + mins + ' min, ' + segs + ' s.';
  }
  tick();
  setInterval(tick, 1000);
})();
