<!--
  LotoLeidsa Lab — historia descriptiva, no predicción.
  History, not prediction: every draw is independent; 6/6 = 1 in
  3,838,380 for every ticket. Licencia Apache 2.0.
  Puedes escribir en español o en inglés. / Spanish or English welcome.
-->

## Qué cambia

<!-- Resumen breve: qué, por qué y dónde (archivos/secciones). -->

## Tipo de cambio

- [ ] Datos de sorteos (CSV / datos generados)
- [ ] Web / widget / PWA
- [ ] Herramientas (`tools/`)
- [ ] Documentación / skill / plugin
- [ ] CI / plantillas / comunidad

## Checklist obligatorio

- [ ] **Disclaimer preservado en ES y EN:** «Historia, no predicción:
      cada sorteo es independiente; 6/6 = 1 en 3.838.380 para cualquier
      boleto» / "History, not prediction: every draw is independent;
      6/6 = 1 in 3,838,380 for every ticket" sigue visible donde
      corresponda (web, widget —fijo, sin parámetro que lo oculte—,
      README, API/feed) y ningún texto nuevo lo contradice.
- [ ] **Sin afirmaciones de predicción:** nada sugiere que un número,
      boleto o estrategia tenga más probabilidad de ganar; el boleto
      sugerido sigue etiquetado como histórico/descriptivo con su
      probabilidad real.
- [ ] **Datos con fuentes y validación** (si aplica): cada sorteo nuevo
      o corregido cita sus fuentes (URLs en el CSV/PR), está cruzado
      cuando es posible, no se inventó ningún dato y el resultado
      oficial de Leidsa prevalece. Nunca scraping de leidsa.com.
- [ ] **Datos regenerados** (si aplica): ejecuté
      `python3 tools/build_data.py` y commiteé `web/data.js`,
      `web/api/*.json`, `web/feed.xml` y `web/sitemap.xml` generados,
      sin editarlos a mano.
- [ ] **Tests/CI en verde:** `python3 tools/build_data.py --check` pasa
      y el workflow de CI (datos, JS, JSON/XML, plantillas) queda verde.
- [ ] **Licencia Apache 2.0:** el cambio es compatible con Apache 2.0 y
      no introduce contenido propietario ni dependencias con licencias
      incompatibles; la atribución de fuentes (p. ej. labanca.do,
      CC BY 4.0) se mantiene.
- [ ] **CHANGELOG/README** actualizados si el cambio es visible para el
      usuario (y la skill en sus dos copias idénticas, si aplica).
