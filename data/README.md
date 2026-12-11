# Datos

## Archivo

`loto_leidsa_2025-12-10_a_2026-12-09.csv` — copia exacta del dataset del
informe histórico.

- **Periodo:** 10 de diciembre de 2025 a 9 de diciembre de 2026.
- **Sorteos:** 103 de 105 fechas miércoles/sábado esperadas (98,1%).
  Faltan el 24 y el 31 de diciembre de 2025, marcados como sin sorteo.
- **Columnas:** `fecha,n1,n2,n3,n4,n5,n6,mas,supermas,fuente`
  - `n1`–`n6`: los 6 números principales, del 1 al 40, distintos en cada
    sorteo. No se mezclan con Más ni Súper Más.
  - `mas`: bola Más, del 1 al 12. `supermas`: bola Súper Más, del 1 al 15.
  - `fuente`: agregador(es) consultado(s) para ese sorteo.
- **Validación:** 618 números = 6 × 103, 0 sorteos inválidos.

## Fuentes

elnumerodehoy.com, loterianacional.com.do, lotodatard.com, labanca.do,
revistamercado.do, loteriashoy.net, telodije.club / safrareport.com (solo 3
sorteos de junio de 2026). Cada sorteo se cruzó con al menos 2 fuentes
cuando fue posible. Las fuentes son agregadores, no la web oficial de Leidsa
(leidsa.com no publica un archivo descargable); el resultado que vale es
siempre el oficial.

## Advertencia

Estos datos son **historia, no pronóstico**. Cada sorteo es independiente y
ninguna frecuencia pasada cambia la probabilidad del próximo sorteo
(6/40 = 15% por número; 6/6 = 1 en 3.838.380 por boleto).
