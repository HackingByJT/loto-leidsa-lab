# Datos

## Archivo

`loto_leidsa_2024-01-01_a_2026-12-09.csv` — dataset histórico ampliado.

- **Periodo:** 3 de enero de 2024 a 9 de diciembre de 2026.
- **Sorteos:** 301 de 307 fechas miércoles/sábado esperadas (98,0%).
  Por año: 2024 = 103/104, 2025 = 100/105, 2026 = 98/98.
  Sin sorteo: 25 dic 2024, 1 ene 2025, 22 y 25 oct 2025 (suspensión por lluvias), 24 y 31 dic 2025. No se inventó ningún sorteo.
- **Columnas:** `fecha,n1,n2,n3,n4,n5,n6,mas,supermas,fuente`
  - `n1`–`n6`: 6 números principales 1–40, distintos por sorteo.
  - `mas` 1–12 (en blanco el 2024-01-10, no verificado), `supermas` 1–15.
  - `fuente`: agregador(es) consultado(s) para ese sorteo.
- **Validación:** 1.806 números = 6 × 301, 0 sorteos inválidos, sin fechas duplicadas.

## Fuentes

elnumerodehoy.com, deultimominuto.com, elboletoganador.com,
loterianacional.com.do, lotodatard.com, labanca.do, revistamercado.do,
loteriashoy.net, turifamax.com, premios.do, fvdigital.do, enloteria.com,
loterias.com.do, entre otros. Cruce con al menos 2 fuentes cuando fue
posible; excepciones y discrepancias resueltas en
`docs/INFORME_LOTO_2024_2026.md`. Agregadores, no la web oficial de Leidsa;
el resultado que vale es siempre el oficial.

## Licencia y advertencia

Contenido propietario, todos los derechos reservados (ver `../LICENSE`):
no se concede permiso de uso, copia ni redistribución sin permiso escrito.

Estos datos son **historia, no pronóstico**. Cada sorteo es independiente
(6/40 = 15% por número; 6/6 = 1 en 3.838.380 = 0,000026% por boleto).
