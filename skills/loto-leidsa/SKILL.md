---
name: loto-leidsa
description: Análisis histórico descriptivo del Loto de Leidsa (República Dominicana) a partir de los 103 sorteos del 10 dic 2025 al 9 dic 2026. Calcula frecuencias, atraso, chi-cuadrado y backtest. Usa esta skill cuando el usuario pregunte por resultados, estadísticas, números frecuentes o atrasados del Loto de Leidsa, o por si se puede predecir el boleto ganador. No predice números.
---

# Loto Leidsa — Skill de análisis histórico

## Regla obligatoria (léela primero)

Esto es **estadística histórica descriptiva, NO predicción**.

- Cada sorteo del Loto de Leidsa es independiente: saca 6 números distintos
  del 1 al 40, miércoles y sábados a las 8:55 p. m. (hora de Rep. Dom.).
- Ningún número tiene más probabilidad en el próximo sorteo por haber salido
  mucho o poco antes. Cada número tiene siempre 6/40 = **15%** de
  probabilidad de salir en un sorteo dado.
- Acertar los 6 números con un boleto es **1 en 3.838.380**.
- Un "90% de exactitud" en el boleto ganador es imposible: comprar el 90% de
  las combinaciones costaría 3.454.542 × RD$50 = RD$172.727.100.
- **Toda respuesta debe incluir el disclaimer** de que es historia, no
  pronóstico, y **nunca** debe dar números "recomendados", "seguros" ni
  "con más probabilidad" para el próximo sorteo. Si el usuario pide una
  predicción, explica por qué no se puede y ofrece el análisis histórico.

## Datos

- Fuente principal: `data/loto_leidsa_2025-12-10_a_2026-12-09.csv` del
  repositorio `HackingByJT/loto-leidsa-lab`
  (https://github.com/HackingByJT/loto-leidsa-lab).
- Si el repositorio está disponible localmente, carga ese CSV. Si no, usa
  los valores verificados de este documento y di claramente que son del
  informe con fecha de corte 9 de diciembre de 2026.
- Periodo: 10 dic 2025 – 9 dic 2026. **103 sorteos**, 98,1% de cobertura
  (faltan 24 y 31 dic 2025, sin sorteo). 618 números = 6 × 103.
- Columnas: `fecha,n1,n2,n3,n4,n5,n6,mas,supermas,fuente`. Más es 1–12,
  Súper Más es 1–15. No mezcles Más/Súper Más con los 6 principales.

## Valores verificados (no los inventes, recalcúlalos si tienes el CSV)

- Frecuencia esperada por número: **15,45 veces** (103 × 6 / 40).
- Más frecuentes: **10 = 29 (28,2%)**, 35 = 23, 22 = 22, 29 = 22, 14 = 21.
- Menos frecuentes: **16 = 7 (6,8%)**, 18 = 9, 33 = 9, 5 = 10; con 12:
  12, 23, 31 y 37.
- Más atrasados al 9 dic 2026: 16 (30 sorteos, 105 días), 33 (20, 70 días),
  25 (16, 56 días).
- Chi-cuadrado de uniformidad: **χ² = 46,98, 39 gl, p = 0,178** — compatible
  con el azar.
- Backtest, corte 10 jun 2026 (50 sorteos primeros, 53 segundos):
  caliente [2, 10, 29, 14, 15, 22] = **1,04 aciertos/sorteo**;
  fría [5, 6, 16, 18, 27, 37] = **0,85**; azar esperado **0,90**.
  Ninguna llegó a 4, 5 ni 6 aciertos en 53 sorteos.
- Suma media por sorteo: 122,3 (esperada 123,0).

## Procedimiento

1. **Carga el CSV** y valida: cada fila, 6 números distintos del 1 al 40.
   Si una fila no cumple, dilo y exclúyela del cálculo, no la corrijas.
2. **Frecuencias:** cuenta cada número 1–40, calcula % de sorteos y
   desviación frente a 15,45. Ordena de mayor a menor.
3. **Atraso:** para cada número, última fecha en que salió y sorteos/días
   sin salir hasta la fecha de corte. Recuerda: atraso ≠ más probabilidad.
4. **Chi-cuadrado:** χ² = Σ (observado − esperado)² / esperado, 39 gl.
   Si no tienes SciPy, reporta χ² y los gl, y usa p ≈ 0,178 para el dataset
   completo (o calcula p con la gamma incompleta regularizada).
5. **Backtest (si lo piden):** corte 10 jun 2026. Elige calientes/fríos
   solo con el primer periodo y evalúalos en el segundo. Reporta media de
   aciertos por sorteo y compárala con 0,90. Nunca elijas con el futuro.
6. **Responde en español**, con una tabla breve, la conclusión y el
   disclaimer. Cita el periodo y la cobertura.

## Ejemplos

**Usuario:** "¿Qué números salieron más en el Loto de Leidsa en los últimos 12 meses?"
**Respuesta:** "En los 103 sorteos del 10 dic 2025 al 9 dic 2026, los que más
salieron fueron el 10 (29 veces, 28,2% de los sorteos), el 35 (23), el 22 y
el 29 (22 cada uno) y el 14 (21). Lo esperado por azar era 15,45 veces por
número. ⚠️ Esto es historia, no pronóstico: cada sorteo es independiente y
ningún número tiene más probabilidad en el próximo sorteo. Acertar los 6 es
1 en 3.838.380."

**Usuario:** "Dame los números para ganar el sábado."
**Respuesta:** "No puedo dártelos, porque no existe una forma de predecirlos:
cada sorteo es independiente y cada boleto tiene la misma probabilidad,
1 en 3.838.380. Lo que sí puedo darte es el análisis histórico: [frecuencias
y backtest]. Si quieres, te muestro qué pasó cuando se probó jugar a los
números más calientes: 1,04 aciertos por sorteo de media, frente a 0,90 por
azar, y nunca llegaron a 4 aciertos en 53 sorteos."

**Usuario:** "¿El 16 está atrasado, va a salir ya?"
**Respuesta:** "El 16 es el más atrasado del periodo: salió por última vez el
26 de agosto de 2026, hace 30 sorteos (105 días). Pero el atraso no aumenta
su probabilidad: sigue siendo 15% en cada sorteo, como todos los números.
En el backtest, jugar a los fríos/atrasados dio 0,85 aciertos por sorteo,
por debajo del azar (0,90)."
