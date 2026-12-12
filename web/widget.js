'use strict';
/* LotoLeidsa Lab widget v1.8.0. Historia, no predicción. Apache 2.0.
   Solo se leen ?lang y ?theme; cualquier otro parámetro se ignora y el
   disclaimer es fijo (no existe parámetro que lo oculte). */
var WIDGET_TEXT = {
  es: {
    title: 'LotoLeidsa Lab — último sorteo',
    ballsLabel: 'Números del último sorteo',
    mas: 'Más',
    supermas: 'Súper Más',
    next: 'Próximo sorteo',
    link: 'Ver el análisis histórico completo en LotoLeidsa Lab',
    disclaimer: 'Historia, no predicción: cada sorteo es independiente; 6/6 = 1 en 3.838.380 para cualquier boleto.',
    locale: 'es-DO'
  },
  en: {
    title: 'LotoLeidsa Lab — latest draw',
    ballsLabel: 'Numbers from the latest draw',
    mas: 'Más',
    supermas: 'Súper Más',
    next: 'Next draw',
    link: 'See the full historical analysis at LotoLeidsa Lab',
    disclaimer: 'History, not prediction: every draw is independent; 6/6 = 1 in 3,838,380 for every ticket.',
    locale: 'en-US'
  }
};

function widgetParams(search) {
  var q = new URLSearchParams(search || '');
  var lang = (q.get('lang') || 'es').toLowerCase();
  var theme = (q.get('theme') || 'auto').toLowerCase();
  return {
    lang: lang === 'en' ? 'en' : 'es',
    theme: (theme === 'dark' || theme === 'light') ? theme : 'auto'
  };
}

/* Próximo sorteo: miércoles (3) o sábado (6), 20:55 AST (UTC-4, sin DST).
   Devuelve el instante UTC (ms) del próximo sorteo estrictamente futuro. */
function nextDrawMs(nowMs) {
  var AST_OFFSET_MS = 4 * 60 * 60 * 1000;
  var ast = new Date(nowMs - AST_OFFSET_MS); // hora de pared AST en campos UTC
  for (var add = 0; add < 8; add++) {
    var cand = Date.UTC(ast.getUTCFullYear(), ast.getUTCMonth(),
                        ast.getUTCDate() + add, 20, 55, 0);
    var day = new Date(cand).getUTCDay();
    if ((day === 3 || day === 6) && cand + AST_OFFSET_MS > nowMs) {
      return cand + AST_OFFSET_MS;
    }
  }
  return null; // inalcanzable: en 8 días siempre hay mié/sáb
}

function formatDrawDate(fechaIso, locale) {
  var p = fechaIso.split('-');
  var noonUtc = Date.UTC(+p[0], +p[1] - 1, +p[2], 12, 0, 0);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    timeZone: 'America/Santo_Domingo'
  }).format(new Date(noonUtc));
}

function formatNextDraw(ms, locale) {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
    timeZone: 'America/Santo_Domingo'
  }).format(new Date(ms));
}

function renderWidget() {
  var params = widgetParams(window.location.search);
  var t = WIDGET_TEXT[params.lang];
  document.documentElement.lang = params.lang;
  document.documentElement.setAttribute('data-theme', params.theme);
  document.title = t.title;

  var draws = (typeof LOTO_DRAWS !== 'undefined' && LOTO_DRAWS.length)
    ? LOTO_DRAWS : [];
  var latest = draws[draws.length - 1];

  document.getElementById('w-title').textContent = t.title;
  document.getElementById('w-mas-label').textContent = t.mas;
  document.getElementById('w-supermas-label').textContent = t.supermas;
  document.getElementById('w-next-label').textContent = t.next;
  document.getElementById('w-link').textContent = t.link;
  /* Disclaimer fijo: siempre se escribe, sin condición de parámetros. */
  document.getElementById('w-disclaimer').textContent = t.disclaimer;

  if (latest) {
    var dateEl = document.getElementById('w-date');
    dateEl.setAttribute('datetime', latest.fecha);
    dateEl.textContent = formatDrawDate(latest.fecha, t.locale);
    var balls = document.getElementById('w-balls');
    balls.setAttribute('aria-label',
      t.ballsLabel + ': ' + latest.numeros.join(', '));
    balls.innerHTML = '';
    latest.numeros.forEach(function (n) {
      var li = document.createElement('li');
      li.textContent = String(n);
      balls.appendChild(li);
    });
    document.getElementById('w-mas').textContent =
      latest.mas == null ? '—' : String(latest.mas);
    document.getElementById('w-supermas').textContent =
      latest.supermas == null ? '—' : String(latest.supermas);
  }

  var nextMs = nextDrawMs(Date.now());
  var nextEl = document.getElementById('w-next');
  nextEl.setAttribute('datetime', new Date(nextMs).toISOString());
  nextEl.textContent = formatNextDraw(nextMs, t.locale);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.LOTO_WIDGET = {
    params: widgetParams, nextDrawMs: nextDrawMs,
    formatDrawDate: formatDrawDate, formatNextDraw: formatNextDraw,
    text: WIDGET_TEXT
  };
  renderWidget();
}
