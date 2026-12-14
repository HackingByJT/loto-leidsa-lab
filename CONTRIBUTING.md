# Contribuir a LotoLeidsa Lab

> **Licencia Apache 2.0:** este proyecto está licenciado bajo la
> Apache License, Version 2.0 (ver `LICENSE`). Copyright 2026
> Enmanuel / HackingByJT. Al enviar una contribución aceptas que se
> publique bajo esa misma licencia.

Gracias por querer ayudar. Reglas breves:

1. **Nunca añadas predicciones.** Este proyecto es estadística histórica
   descriptiva. No se aceptan "métodos", "números seguros", modelos
   predictivos ni promesas de acierto. Cualquier aporte que sugiera que un
   número tiene más probabilidad en el próximo sorteo será rechazado.
2. **Datos verificables.** Todo sorteo nuevo debe venir del resultado
   oficial o de al menos 2 agregadores independientes, con su fecha y su
   fuente en el CSV. No inventes sorteos ni corrijas uno sin citar la fuente.
3. **Reproducibilidad.** Si cambias un cálculo, actualiza la herramienta
   correspondiente (`tools/analyze.py`, `advanced.py`, `mas_supermas.py`,
   `sync_texts.py`), vuelve a correrla, actualiza los
   `tools/ejemplo-salida*.txt` afectados y regenera datos y textos con
   `tools/build_data.py` (datos, API, feed, sitemap y bloques `sync`).
   Los números del README deben coincidir con la salida del CLI;
   `python3 tools/build_data.py --check` lo verifica.
4. **Cambios pequeños y claros.** Una PR, un tema. Explica qué cambia y por
   qué en la descripción.
5. **Juego responsable.** Mantén el tono honesto del proyecto: la lotería es
   entretenimiento, no una fuente de ingresos.

## Actualizar los datos con un sorteo nuevo (v1.3.0; textos sync v1.9.0)

Hay dos vías, y ambas exigen **revisión humana en pull request** y
**dos fuentes** que coincidan. Nunca hagas scraping de leidsa.com; ante
cualquier discrepancia, el resultado que vale es el oficial de Leidsa.

**Vía automática (la habitual):** el workflow `update-draws.yml` ejecuta
`tools/fetch_latest.py` las mañanas posteriores a cada sorteo. Toma el
JSON público de La Banca (labanca.do, CC BY 4.0, con atribución), lo cruza
con una segunda fuente, lo valida, regenera los datos con
`tools/build_data.py` y abre una PR. Al revisarla:

1. Comprueba la fecha (miércoles/sábado), los 6 números, el Más y el
   Súper Más contra las dos fuentes citadas en la PR.
2. Verifica que el CSV solo gana la fila nueva, con su columna `fuente`,
   y que `web/data.js`, `web/api/*.json`, `web/feed.xml`,
   `web/sitemap.xml` y los bloques `sync` de textos coinciden con el
   nuevo sorteo (se regeneran automáticamente, v1.9.0).
3. Si algo no cuadra, cierra la PR sin fusionar y deja constancia del
   motivo; no «arregles» el sorteo sin citar una fuente.
4. La CI (`ci.yml`) debe estar en verde antes de fusionar.

**Vía manual:** añade la fila al CSV citando al menos 2 agregadores
independientes en `fuente`, ejecuta `python3 tools/build_data.py` y abre
una PR con el CSV y los archivos regenerados.

**Cifras narrativas (automáticas desde v1.9.0):** al entrar un sorteo,
los bloques `sync` de README, `docs/INFORME_LOTO_2024_2026.md`, skill
(x2), `data/README.md`, `tools/README.md`, `web/index.html` y el
diccionario i18n de `web/app.js` se regeneran solos vía
`tools/sync_texts.py` (invocado por `build_data.py`); no edites a mano
el interior de un bloque `<!-- sync:… -->`. Revisa el diff en la PR y
verifica con `python3 tools/build_data.py --check` (falla si algún
bloque queda desincronizado). Los `tools/ejemplo-salida*.txt` son
salidas de ejemplo: refréscalos re-ejecutando su herramienta cuando
quieras que reflejen el último sorteo. Nunca publiques cifras que no
salgan de la salida actual del CLI. Recuerda etiquetar el coste de la
calculadora con los precios oficiales por jugada (Loto RD$50, Más
RD$100, Súper Más RD$200; ficha de Leidsa).

## Cómo probar localmente

```bash
python3 tools/analyze.py          # debe salir sin errores
python3 tools/fetch_latest.py --dry-run   # valida el último sorteo, sin escribir
python3 tools/build_data.py       # regenera datos, API, feed, sitemap y textos sync
python3 tools/build_data.py --check   # valida CSV, sitemap y textos sync (~25 s)
cd web && python3 -m http.server 8000   # abre http://localhost:8000
```
