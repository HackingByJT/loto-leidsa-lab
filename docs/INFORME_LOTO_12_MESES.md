# Loto de Leidsa — Informe histórico de 12 meses

## PRUEBA: ¿se puede predecir el boleto ganador?

**Periodo:** 10 de diciembre de 2025 a 9 de diciembre de 2026, inclusive. Fecha de corte: 9 de diciembre de 2026.

**Sorteos encontrados:** 103 de 105 fechas miércoles/sábado esperadas. **Cobertura: 98,1%.**
Faltan 2 fechas — 24 y 31 de diciembre de 2025 — que según las fuentes consultadas no tuvieron sorteo (Nochebuena y Fin de Año, marcadas como «sin sorteo»). Si esos sorteos existieron y no están publicados en ninguna fuente consultada, serían 2 huecos reales; no se inventó ningún sorteo para taparlos.

**Fuentes:** elnumerodehoy.com, loterianacional.com.do, lotodatard.com, labanca.do, revistamercado.do, loteriashoy.net, telodije.club / safrareport.com (solo para 3 sorteos de junio de 2026, ver §7). Cada sorteo se cruzó con al menos 2 fuentes cuando fue posible. El dataset completo está en `loto_leidsa_2025-12-10_a_2026-12-09.csv`.

---

## Conclusión — léela primero

**No hay patrón predictivo. El 90% de exactitud es imposible.**

- Cada sorteo del Loto saca 6 números distintos del 1 al 40. Hay **3.838.380 combinaciones posibles**. Acertar las 6 con un solo boleto es **1 en 3.838.380**.
- Para tener un 90% de probabilidad real de pegar el premio mayor habría que comprar el 90% de todas las combinaciones: **3.454.542 boletos × RD$50 = RD$172.727.100**. Eso es lo que costaría el «90%», no un análisis.
- En 103 sorteos reales (618 números), la distribución general es **compatible con el azar**: prueba chi-cuadrado de uniformidad **χ² = 46,98 con 39 grados de libertad, p = 0,178**. En lenguaje sencillo: si los números fueran perfectamente aleatorios, una desviación como la observada (o mayor) aparecería en el 17,8% de las veces. No hay evidencia de que el sorteo esté sesgado.
- **El backtest, el corazón de esta prueba, lo confirma:** con solo los primeros 6 meses se eligieron los 6 números más calientes y los 6 más fríos, y se probaron en los 6 meses siguientes. La jugada «caliente» acertó **1,04 números por sorteo** de media; la «fría», **0,85**; una jugada de control cualquiera (5, 10, 15, 20, 25, 30), **0,98**. Lo esperado por puro azar es **0,90** (6 × 6/40). Ninguna estrategia llegó nunca a 4, 5 ni 6 aciertos en esos 53 sorteos. La mejor, la caliente, solo llegó a 3 aciertos en 4 de 53 sorteos.
- Ningún número tiene más probabilidad en el próximo sorteo por haber salido mucho o poco antes. Cada número tiene siempre 6/40 = **15%** de probabilidad de salir en un sorteo dado, y cada boleto tiene siempre la misma probabilidad de 1 en 3.838.380.

**Veredicto para el negocio:** un negocio basado en «acertar el boleto ganador al menos en un 90%» no puede funcionar. Lo único que se puede vender con honestidad es estadística histórica y entretenimiento, dejando claro que es historia, no pronóstico.

---

## 1. Cobertura y método

- Fechas miércoles/sábado entre el 10 dic 2025 y el 9 dic 2026: **105**.
- Sorteos con 6 números verificados en el dataset: **103 (98,1%)**.
- Sorteos no encontrados: **2** (2025-12-24 y 2025-12-31, «sin sorteo» según las fuentes).
- Validación con Python: **0 sorteos inválidos**. Todos tienen 6 números distintos entre 1 y 40. Suma total de números: **618 = 6 × 103**. Correcto.
- Más (1–12) y Súper Más (1–15) se guardaron aparte en el CSV y **no se mezclaron** con los 6 principales. Sus frecuencias están en el §5.
- Se reconstruyeron las frecuencias **sorteo por sorteo, fecha por fecha**. No se usó ninguna tabla agregada de terceros como fuente de frecuencias (ver §6, el caso de La Banca).

## 2. Frecuencia de cada número (1–40) en 103 sorteos

Frecuencia esperada por azar para cada número: **15,45 veces** (103 × 6 / 40). Porcentaje = % de sorteos en los que salió (lo esperado es 15%).

| Nº | Veces | % sorteos | Desviación | Última vez | Atraso (sorteos) | Atraso (días) |
|---:|---:|---:|---:|---|---:|---:|
| 1 | 15 | 14.6% | -0.4 | 2026-11-18 | 6 | 21 |
| 2 | 20 | 19.4% | +4.6 | 2026-12-02 | 2 | 7 |
| 3 | 13 | 12.6% | -2.4 | 2026-11-25 | 4 | 14 |
| 4 | 18 | 17.5% | +2.6 | 2026-11-25 | 4 | 14 |
| 5 | 10 | 9.7% | -5.4 | 2026-12-05 | 1 | 4 |
| 6 | 13 | 12.6% | -2.4 | 2026-11-11 | 8 | 28 |
| 7 | 14 | 13.6% | -1.4 | 2026-11-11 | 8 | 28 |
| 8 | 13 | 12.6% | -2.4 | 2026-11-18 | 6 | 21 |
| 9 | 17 | 16.5% | +1.6 | 2026-12-05 | 1 | 4 |
| 10 | 29 | 28.2% | +13.6 | 2026-11-18 | 6 | 21 |
| 11 | 15 | 14.6% | -0.4 | 2026-12-09 | 0 | 0 |
| 12 | 12 | 11.7% | -3.4 | 2026-11-21 | 5 | 18 |
| 13 | 18 | 17.5% | +2.6 | 2026-11-28 | 3 | 11 |
| 14 | 21 | 20.4% | +5.6 | 2026-10-31 | 11 | 39 |
| 15 | 19 | 18.4% | +3.6 | 2026-11-28 | 3 | 11 |
| 16 | 7 | 6.8% | -8.4 | 2026-08-26 | 30 | 105 |
| 17 | 14 | 13.6% | -1.4 | 2026-10-28 | 12 | 42 |
| 18 | 9 | 8.7% | -6.4 | 2026-12-05 | 1 | 4 |
| 19 | 13 | 12.6% | -2.4 | 2026-12-02 | 2 | 7 |
| 20 | 18 | 17.5% | +2.6 | 2026-11-14 | 7 | 25 |
| 21 | 14 | 13.6% | -1.4 | 2026-12-09 | 0 | 0 |
| 22 | 22 | 21.4% | +6.6 | 2026-12-02 | 2 | 7 |
| 23 | 12 | 11.7% | -3.4 | 2026-11-25 | 4 | 14 |
| 24 | 19 | 18.4% | +3.6 | 2026-12-05 | 1 | 4 |
| 25 | 14 | 13.6% | -1.4 | 2026-10-14 | 16 | 56 |
| 26 | 15 | 14.6% | -0.4 | 2026-11-21 | 5 | 18 |
| 27 | 13 | 12.6% | -2.4 | 2026-11-28 | 3 | 11 |
| 28 | 15 | 14.6% | -0.4 | 2026-11-28 | 3 | 11 |
| 29 | 22 | 21.4% | +6.6 | 2026-12-09 | 0 | 0 |
| 30 | 15 | 14.6% | -0.4 | 2026-10-21 | 14 | 49 |
| 31 | 12 | 11.7% | -3.4 | 2026-12-05 | 1 | 4 |
| 32 | 18 | 17.5% | +2.6 | 2026-11-18 | 6 | 21 |
| 33 | 9 | 8.7% | -6.4 | 2026-09-30 | 20 | 70 |
| 34 | 14 | 13.6% | -1.4 | 2026-11-21 | 5 | 18 |
| 35 | 23 | 22.3% | +7.6 | 2026-12-09 | 0 | 0 |
| 36 | 14 | 13.6% | -1.4 | 2026-12-09 | 0 | 0 |
| 37 | 12 | 11.7% | -3.4 | 2026-11-14 | 7 | 25 |
| 38 | 15 | 14.6% | -0.4 | 2026-10-31 | 11 | 39 |
| 39 | 19 | 18.4% | +3.6 | 2026-12-09 | 0 | 0 |
| 40 | 13 | 12.6% | -2.4 | 2026-12-02 | 2 | 7 |

Gráfico simple (una █ = 1 aparición):

```
 1 ███████████████               15
 2 ████████████████████          20
 3 █████████████                 13
 4 ██████████████████            18
 5 ██████████                    10
 6 █████████████                 13
 7 ██████████████                14
 8 █████████████                 13
 9 █████████████████             17
10 █████████████████████████████ 29
11 ███████████████               15
12 ████████████                  12
13 ██████████████████            18
14 █████████████████████         21
15 ███████████████████           19
16 ███████                       7
17 ██████████████                14
18 █████████                     9
19 █████████████                 13
20 ██████████████████            18
21 ██████████████                14
22 ██████████████████████        22
23 ████████████                  12
24 ███████████████████           19
25 ██████████████                14
26 ███████████████               15
27 █████████████                 13
28 ███████████████               15
29 ██████████████████████        22
30 ███████████████               15
31 ████████████                  12
32 ██████████████████            18
33 █████████                     9
34 ██████████████                14
35 ███████████████████████       23
36 ██████████████                14
37 ████████████                  12
38 ███████████████               15
39 ███████████████████           19
40 █████████████                 13
```

**Top 5 calientes:** 10 (29 veces, 28,2% de los sorteos), 35 (23), 22 (22), 29 (22), 14 (21).

**Top 5 fríos:** 16 (7 veces, 6,8%), 18 (9), 33 (9), 5 (10), y empatados con 12 veces: 12, 23, 31 y 37.

### El caso del 10 — la única anomalía que merece una frase

El 10 salió 29 veces cuando se esperaban 15,45 (desviación +13,6; z ≈ +3,7). Salió mucho en los dos medios años por separado: 15 veces en los primeros 50 sorteos y 14 en los 53 siguientes. Eso llama la atención, pero hay que ponerlo en su sitio:

1. Con 40 números, que **uno** de ellos se desvíe tanto por puro azar no es tan raro como parece: la probabilidad de que al menos uno de 40 llegue a ese nivel es del orden del 0,4% por periodo, es decir, ocurre en 1 de cada ~250 periodos de 12 meses. Raro, sí; imposible, no.
2. Aunque el 10 estuviera realmente sesgado y tuviera un 28% de probabilidad en vez de 15%, eso solo subiría los aciertos esperados de una jugada que lo incluya de 0,90 a ~1,03 por sorteo. Eso es exactamente lo que dio el backtest con la estrategia caliente (1,04). **Un número «caliente» no te acerca al 6/6 ni al 90%: te acerca a acertar 1 número en vez de 0,9.**
3. El chi-cuadrado global (p = 0,178) dice que, mirando los 40 números juntos, el conjunto es compatible con el azar. No hay evidencia de un sesgo general del sorteo.

## 3. Atraso — números que llevan más tiempo sin salir (al 9 dic 2026)

El atraso **no** aumenta la probabilidad de que salga. Se incluye solo porque es lo que más se pregunta, y para que se vea que «atrasado» no significa «a punto de salir».

| Nº | Última vez | Sorteos sin salir | Días sin salir |
|---:|---|---:|---:|
| 16 | 2026-08-26 | 30 | 105 |
| 33 | 2026-09-30 | 20 | 70 |
| 25 | 2026-10-14 | 16 | 56 |
| 30 | 2026-10-21 | 14 | 49 |
| 17 | 2026-10-28 | 12 | 42 |
| 14 | 2026-10-31 | 11 | 39 |
| 38 | 2026-10-31 | 11 | 39 |
| 6 | 2026-11-11 | 8 | 28 |
| 7 | 2026-11-11 | 8 | 28 |
| 20 | 2026-11-14 | 7 | 25 |
| 37 | 2026-11-14 | 7 | 25 |
| 1 | 2026-11-18 | 6 | 21 |
| 8 | 2026-11-18 | 6 | 21 |
| 10 | 2026-11-18 | 6 | 21 |
| 32 | 2026-11-18 | 6 | 21 |
| 12 | 2026-11-21 | 5 | 18 |
| 26 | 2026-11-21 | 5 | 18 |
| 34 | 2026-11-21 | 5 | 18 |
| 3 | 2026-11-25 | 4 | 14 |
| 4 | 2026-11-25 | 4 | 14 |
| 23 | 2026-11-25 | 4 | 14 |
| 13 | 2026-11-28 | 3 | 11 |
| 15 | 2026-11-28 | 3 | 11 |
| 27 | 2026-11-28 | 3 | 11 |
| 28 | 2026-11-28 | 3 | 11 |
| 2 | 2026-12-02 | 2 | 7 |
| 19 | 2026-12-02 | 2 | 7 |
| 22 | 2026-12-02 | 2 | 7 |
| 40 | 2026-12-02 | 2 | 7 |
| 5 | 2026-12-05 | 1 | 4 |
| 9 | 2026-12-05 | 1 | 4 |
| 18 | 2026-12-05 | 1 | 4 |
| 24 | 2026-12-05 | 1 | 4 |
| 31 | 2026-12-05 | 1 | 4 |
| 11 | 2026-12-09 | 0 | 0 |
| 21 | 2026-12-09 | 0 | 0 |
| 29 | 2026-12-09 | 0 | 0 |
| 35 | 2026-12-09 | 0 | 0 |
| 36 | 2026-12-09 | 0 | 0 |
| 39 | 2026-12-09 | 0 | 0 |

Los más atrasados son el **16 (30 sorteos, 105 días, última vez 26 ago 2026)**, el **33 (20 sorteos, 70 días)** y el **25 (16 sorteos, 56 días)**. En el backtest, jugar a los atrasados/fríos dio 0,85 aciertos por sorteo, **por debajo** del azar (0,90).

## 4. Backtest — la prueba predictiva (el corazón del informe)

**Diseño:** corte el 10 de junio de 2026. Primeros 6 meses: 50 sorteos (10 dic 2025 – 6 jun 2026). Segundos 6 meses: 53 sorteos (10 jun – 9 dic 2026). Solo con los primeros 6 meses se eligieron las jugadas; luego se midieron, sorteo por sorteo, en los segundos 6 meses, sin tocarlas.

- **Caliente (primeros 6 meses):** 2, 10, 29, 14, 15, 22 — frecuencias en el primer periodo: 15, 15, 13, 12, 12, 11.
- **Fría (primeros 6 meses):** 5, 6, 16, 18, 27, 37 — frecuencias en el primer periodo: 2, 4, 3, 3, 3, 4. (Hay empates en la parte baja; el conjunto es el de las 6 frecuencias más bajas, con desempate por número.)
- **Controles:** jugada fija 1-2-3-4-5-6, y jugada fija 5, 10, 15, 20, 25, 30.

| Estrategia | Media de aciertos / sorteo | Total (53 sorteos) | 0 aciertos | 1 | 2 | 3 | 4–6 | Sorteos con ≥3 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Caliente | **1,038** | 55 | 16 | 23 | 10 | 4 | 0 | 4 de 53 |
| Fría | **0,849** | 45 | 21 | 20 | 11 | 1 | 0 | 1 de 53 |
| Control 1-2-3-4-5-6 | 0,792 | 42 | 23 | 20 | 8 | 2 | 0 | 2 de 53 |
| Control 5,10,15,20,25,30 | 0,981 | 52 | 16 | 23 | 13 | 1 | 0 | 1 de 53 |
| **Azar esperado** | **0,900** | **47,7** | — | — | — | — | — | ~2 de 53 |

Lectura:

- La caliente quedó 0,14 por encima del azar y la fría 0,05 por debajo. Con 53 sorteos, el error típico de esa media es de ~0,12, así que **ambas diferencias caben dentro del ruido**. No hay ventaja real.
- **Nadie llegó a 4, 5 ni 6 aciertos en 53 sorteos.** El máximo fue 3, y solo en 4 sorteos con la jugada caliente.
- La correlación entre las frecuencias del primer periodo y las del segundo es **r = 0,20** (0 = sin relación, 1 = relación perfecta). Débil: lo caliente en un semestre apenas se mantiene caliente en el siguiente.

**Prueba al revés (solo como comprobación, no es una predicción):** los 6 más calientes del segundo periodo (10, 35, 22, 24, 39, 9) evaluados en el primer periodo dieron 1,20 aciertos por sorteo, y los más fríos del segundo (2, 7, 30, 40, 16, 33) dieron 1,00. Esa prueba usa el futuro para elegir el pasado, así que no vale como estrategia; se incluye para mostrar que incluso con esa ventaja injusta el resultado sigue siendo ~1 acierto por sorteo, no 6.

## 5. Otros patrones (todos compatibles con azar)

- **Pares más repetidos (top 10):** 22-39 (7 veces), 9-32 (7), 10-32 (7), 9-10 (6), 9-24 (6), 10-24 (6), 2-15 (6), 2-29 (6), 10-15 (6), 10-30 (6). Lo esperado por par es 1,98 veces (1.545 pares en total / 780 pares posibles; salieron 685 pares distintos). Que el máximo sea 7 con 780 pares posibles es lo normal por azar; además, casi todos los pares top incluyen al 10, 9 o 22, que son de los números más frecuentes, así que no es un patrón independiente.
- **Pares/impares por sorteo** (nº de números pares en la jugada ganadora): 0 pares: 1 sorteo; 1 par: 5; 2 pares: 24; 3 pares: 34; 4 pares: 31; 5 pares: 7; 6 pares: 1. Lo esperado por azar (binomial 6; 0,5) es 1,6 / 9,7 / 24,1 / 32,2 / 24,1 / 9,7 / 1,6. Muy parecido.
- **Suma de los 6 números por sorteo:** media **122,3** (esperada por azar: 123,0), mínima 55, máxima 207, mediana 119.
- **Bola Más (1–12), 103 sorteos, esperado 8,6 por número:** 1:9, 2:3, 3:10, 4:7, 5:9, 6:8, 7:9, 8:7, 9:7, 10:12, 11:8, 12:14.
- **Bola Súper Más (1–15), 103 sorteos, esperado 6,9 por número:** 1:10, 2:5, 3:9, 4:6, 5:8, 6:4, 7:6, 8:6, 9:4, 10:7, 11:5, 12:7, 13:10, 14:6, 15:10.

## 6. La discrepancia de La Banca — por qué no se usó su tabla agregada

La página de estadísticas 2026 de La Banca decía que el 10 salió **42 veces en 86 sorteos**, y que el número que menos salió fue el 2, con 5 veces. Eso no cuadra con los sorteos individuales:

- Reconstruyendo sorteo por sorteo, el 10 salió **27 veces en los 98 sorteos de 2026** de este dataset (29 en los 103 del periodo total), no 42.
- La tabla de La Banca tiene **47 entradas para 40 números**: lista el mismo número dos veces con formatos distintos (por ejemplo «01» y «1», «02» y «2», «03» y «3», «05» y «5», «06» y «6», «07» y «7», «08» y «8», «09» y «9»).
- La suma de todas sus frecuencias es **669**, cuando 86 sorteos × 6 números = **516**. Sobran 153 apariciones. Es un error de agregación de esa página, no un patrón del sorteo.
- Además, esa página dice 86 sorteos en 2026 hasta el 10 de diciembre, mientras que por calendario hay 98 sorteos miércoles/sábado en 2026 hasta el 9 de diciembre. Su archivo está incompleto o cuenta otra cosa.

Conclusión: **no te fíes de tablas agregadas sin verificar sorteo por sorteo**. Este informe usa solo los sorteos individuales.

## 7. Limitaciones honestas

1. **2 fechas sin sorteo verificado** (24 y 31 dic 2025). Las fuentes las marcan como «sin sorteo». Si en realidad sí hubo sorteo esos días y no está publicado en ninguna fuente consultada, serían 2 huecos reales en el dataset. No cambia ninguna conclusión: 2 sorteos no mueven las frecuencias ni el backtest.
2. **3 sorteos de junio de 2026 (13, 17 y 20 de junio) se apoyan en fuentes secundarias** (revistamercado.do, telodije.club, safrareport.com) porque loterianacional.com.do mezclaba en su historial filas de otros juegos. Sus 6 números coinciden entre esas fuentes secundarias; el Más/Súper Más de esos días es el menos sólido del dataset.
3. **2 sorteos (22 y 29 de agosto de 2026) tenían una discrepancia entre fuentes:** loterianacional.com.do publicaba un número fuera de rango (46) para el 22 de agosto. Se usaron labanca.do, elnumerodehoy.com y revistamercado.do, que coinciden entre sí. Queda anotado en el CSV.
4. **Las fuentes no son la web oficial de Leidsa** (leidsa.com no permite lectura automática y no publica un archivo descargable). Son agregadores de resultados. El resultado que vale es siempre el oficial.
5. **El análisis es descriptivo, no pronóstico.** Describe lo que salió. No hay modelo, ponderación ni predicción, y ninguna frecuencia pasada cambia la probabilidad del próximo sorteo.
6. **El backtest usa un solo corte** (10 jun 2026). Con otro corte los números exactos cambiarían un poco; la conclusión no: ninguna estrategia de «calientes» o «fríos» se acerca a 6 aciertos.

## 8. Todos los sorteos (103)

| Fecha | Números (ordenados) | Más | Súper Más | Fuente |
|---|---|---:|---:|---|
| 2025-12-10 | 04, 12, 13, 23, 24, 38 | 08 | 01 | elnumerodehoy.com + turifamax |
| 2025-12-13 | 09, 10, 23, 24, 31, 33 | 04 | 15 | elnumerodehoy.com + turifamax |
| 2025-12-17 | 01, 02, 15, 29, 34, 40 | 12 | 12 | elnumerodehoy.com + premios.do |
| 2025-12-20 | 09, 20, 28, 31, 35, 40 | 07 | 06 | elnumerodehoy.com + premios.do |
| 2025-12-27 | 02, 10, 13, 15, 22, 30 | 11 | 05 | elnumerodehoy.com + turifamax |
| 2026-01-03 | 22, 24, 28, 35, 39, 40 | 05 | 02 | elnumerodehoy.com + loteriasdominicanahoy |
| 2026-01-07 | 07, 12, 13, 19, 28, 29 | 10 | 13 | elnumerodehoy.com + turifamax |
| 2026-01-10 | 02, 03, 14, 17, 24, 35 | 12 | 05 | loteriasdominicanahoy + lotodatard.com |
| 2026-01-14 | 04, 11, 19, 22, 31, 39 | 12 | 08 | elnumerodehoy.com + turifamax |
| 2026-01-17 | 04, 13, 15, 23, 26, 29 | 06 | 14 | loterianacional.com.do + lotodatard.com |
| 2026-01-21 | 01, 03, 06, 09, 25, 37 | 12 | 02 | loterianacional.com.do + lotodatard.com |
| 2026-01-24 | 01, 08, 11, 20, 22, 38 | 06 | 14 | loterianacional.com.do + lotodatard.com |
| 2026-01-28 | 01, 07, 08, 15, 35, 40 | 07 | 05 | loterianacional.com.do + lotodatard.com |
| 2026-01-31 | 04, 09, 10, 18, 32, 38 | 12 | 01 | loterianacional.com.do + lotodatard.com |
| 2026-02-04 | 02, 03, 04, 06, 20, 37 | 05 | 01 | loterianacional.com.do + lotodatard.com |
| 2026-02-07 | 14, 22, 27, 38, 39, 40 | 11 | 10 | loterianacional.com.do + lotodatard.com |
| 2026-02-11 | 04, 07, 08, 16, 21, 30 | 10 | 04 | loterianacional.com.do + lotodatard.com |
| 2026-02-14 | 10, 20, 25, 29, 32, 37 | 06 | 03 | loterianacional.com.do + lotodatard.com |
| 2026-02-18 | 10, 14, 26, 29, 32, 36 | 11 | 12 | loterianacional.com.do + lotodatard.com |
| 2026-02-21 | 08, 10, 14, 17, 25, 36 | 10 | 08 | loterianacional.com.do + lotodatard.com |
| 2026-02-25 | 01, 07, 10, 15, 33, 35 | 08 | 12 | loterianacional.com.do + lotodatard.com |
| 2026-02-28 | 17, 20, 28, 30, 36, 39 | 08 | 08 | loterianacional.com.do + lotodatard.com |
| 2026-03-04 | 03, 04, 19, 21, 22, 29 | 07 | 10 | loterianacional.com.do + lotodatard.com |
| 2026-03-07 | 07, 10, 12, 34, 38, 39 | 03 | 13 | loterianacional.com.do + lotodatard.com |
| 2026-03-11 | 01, 04, 13, 26, 37, 40 | 12 | 01 | loterianacional.com.do + lotodatard.com |
| 2026-03-14 | 02, 07, 16, 24, 32, 39 | 12 | 11 | loterianacional.com.do + lotodatard.com |
| 2026-03-18 | 02, 12, 15, 21, 23, 28 | 07 | 10 | loterianacional.com.do + lotodatard.com |
| 2026-03-21 | 07, 08, 16, 17, 21, 39 | 10 | 07 | loterianacional.com.do + lotodatard.com |
| 2026-03-25 | 10, 14, 15, 20, 22, 35 | 04 | 05 | loterianacional.com.do + lotodatard.com |
| 2026-03-28 | 09, 10, 19, 27, 30, 32 | 12 | 02 | loterianacional.com.do + lotodatard.com |
| 2026-04-01 | 11, 13, 15, 21, 30, 40 | 01 | 01 | loterianacional.com.do |
| 2026-04-04 | 13, 20, 22, 30, 32, 35 | 03 | 05 | loterianacional.com.do |
| 2026-04-08 | 02, 14, 28, 29, 31, 33 | 12 | 01 | loterianacional.com.do |
| 2026-04-11 | 02, 05, 11, 31, 34, 39 | 08 | 13 | loterianacional.com.do |
| 2026-04-15 | 11, 15, 17, 23, 29, 35 | 12 | 03 | loterianacional.com.do |
| 2026-04-18 | 02, 07, 14, 24, 32, 35 | 01 | 14 | loterianacional.com.do |
| 2026-04-22 | 02, 06, 09, 21, 22, 24 | 10 | 14 | loterianacional.com.do |
| 2026-04-25 | 01, 13, 14, 15, 25, 30 | 11 | 10 | loterianacional.com.do |
| 2026-04-29 | 02, 09, 12, 15, 26, 32 | 01 | 01 | loterianacional.com.do |
| 2026-05-02 | 06, 13, 17, 21, 29, 35 | 02 | 12 | loterianacional.com.do |
| 2026-05-06 | 02, 03, 08, 10, 13, 19 | 04 | 10 | loterianacional.com.do |
| 2026-05-09 | 01, 04, 27, 28, 30, 36 | 01 | 08 | loterianacional.com.do |
| 2026-05-13 | 04, 10, 25, 26, 33, 34 | 10 | 02 | loterianacional.com.do |
| 2026-05-16 | 03, 14, 18, 20, 29, 32 | 09 | 12 | loterianacional.com.do |
| 2026-05-20 | 01, 10, 14, 22, 30, 33 | 05 | 13 | loterianacional.com.do |
| 2026-05-23 | 02, 05, 10, 29, 30, 38 | 02 | 08 | loterianacional.com.do |
| 2026-05-27 | 02, 10, 15, 22, 34, 40 | 09 | 03 | loterianacional.com.do |
| 2026-05-30 | 01, 14, 18, 29, 32, 34 | 10 | 03 | loterianacional.com.do + telodije.club |
| 2026-06-03 | 02, 23, 29, 32, 36, 38 | 06 | 04 | loterianacional.com.do |
| 2026-06-06 | 07, 14, 24, 25, 35, 36 | 08 | 15 | loterianacional.com.do |
| 2026-06-10 | 06, 12, 18, 22, 29, 39 | 10 | 09 | loterianacional.com.do |
| 2026-06-13 | 09, 18, 19, 25, 36, 38 | 03 | 15 | revistamercado.do + telodije.club |
| 2026-06-17 | 22, 26, 30, 36, 38, 39 | 05 | 11 | telodije.club + safrareport.com + revistamercado.do |
| 2026-06-20 | 01, 07, 17, 20, 23, 34 | 05 | 14 | telodije.club + safrareport.com |
| 2026-06-24 | 03, 20, 28, 29, 30, 34 | 10 | 05 | revistamercado.do + telodije.club |
| 2026-06-27 | 03, 05, 06, 10, 13, 35 | 07 | 11 | loterianacional.com.do + telodije.club |
| 2026-07-01 | 06, 07, 14, 24, 33, 34 | 05 | 13 | loterianacional.com.do + revistamercado.do |
| 2026-07-04 | 02, 06, 10, 25, 27, 35 | 06 | 06 | loterianacional.com.do |
| 2026-07-08 | 09, 11, 13, 32, 36, 37 | 03 | 13 | loterianacional.com.do |
| 2026-07-11 | 08, 20, 21, 25, 28, 39 | 12 | 12 | loterianacional.com.do + loteriashoy.net |
| 2026-07-15 | 08, 15, 16, 24, 31, 37 | 03 | 11 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-18 | 04, 05, 14, 15, 22, 23 | 01 | 09 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-22 | 13, 19, 20, 22, 27, 39 | 03 | 01 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-25 | 03, 10, 12, 21, 26, 39 | 10 | 15 | loterianacional.com.do + elnumerodehoy.com |
| 2026-07-29 | 02, 12, 16, 25, 33, 35 | 03 | 15 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-01 | 07, 14, 16, 21, 27, 29 | 01 | 03 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-05 | 09, 10, 24, 32, 35, 37 | 01 | 13 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-08 | 02, 09, 15, 26, 29, 31 | 08 | 08 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-12 | 26, 32, 35, 37, 38, 39 | 06 | 06 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-15 | 04, 06, 10, 15, 23, 24 | 09 | 15 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-19 | 05, 10, 14, 19, 23, 30 | 07 | 03 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-22 | 11, 14, 17, 19, 28, 40 | 07 | 13 | labanca.do + elnumerodehoy.com + revistamercado.do |
| 2026-08-26 | 01, 05, 12, 16, 25, 27 | 07 | 04 | loterianacional.com.do + elnumerodehoy.com |
| 2026-08-29 | 10, 11, 17, 24, 25, 31 | 10 | 10 | labanca.do + elnumerodehoy.com + revistamercado.do |
| 2026-09-02 | 02, 11, 14, 19, 28, 38 | 12 | 05 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-05 | 01, 03, 06, 20, 34, 35 | 05 | 11 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-09 | 03, 04, 18, 20, 22, 31 | 06 | 07 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-12 | 05, 08, 09, 21, 24, 28 | 03 | 03 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-16 | 04, 08, 13, 17, 19, 32 | 04 | 04 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-19 | 05, 13, 22, 36, 37, 38 | 05 | 02 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-23 | 06, 10, 14, 17, 22, 32 | 05 | 06 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-26 | 11, 26, 27, 31, 33, 39 | 07 | 03 | loterianacional.com.do + elnumerodehoy.com |
| 2026-09-30 | 04, 06, 10, 31, 33, 38 | 12 | 15 | loterianacional.com.do + elnumerodehoy.com + labanca.do |
| 2026-10-03 | 04, 12, 14, 17, 27, 37 | 01 | 01 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-07 | 09, 22, 25, 34, 36, 39 | 04 | 12 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-10 | 12, 20, 22, 26, 30, 40 | 01 | 07 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-14 | 11, 25, 29, 35, 36, 40 | 09 | 10 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-17 | 05, 07, 09, 26, 32, 38 | 12 | 07 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-21 | 09, 10, 17, 24, 29, 30 | 11 | 07 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-24 | 10, 18, 27, 29, 35, 39 | 10 | 15 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-28 | 13, 17, 18, 20, 28, 37 | 11 | 13 | elnumerodehoy.com + loterianacional.com.do |
| 2026-10-31 | 08, 11, 13, 14, 23, 38 | 02 | 09 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-04 | 10, 15, 26, 28, 34, 36 | 04 | 07 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-07 | 01, 08, 15, 20, 27, 35 | 03 | 04 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-11 | 03, 06, 07, 19, 24, 34 | 09 | 09 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-14 | 10, 20, 24, 27, 37, 39 | 11 | 04 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-18 | 01, 08, 09, 10, 26, 32 | 09 | 14 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-21 | 04, 12, 24, 26, 34, 35 | 08 | 05 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-25 | 03, 04, 11, 23, 35, 40 | 11 | 15 | elnumerodehoy.com + loterianacional.com.do |
| 2026-11-28 | 13, 15, 21, 22, 27, 28 | 03 | 15 | elnumerodehoy.com + loterianacional.com.do |
| 2026-12-02 | 02, 11, 19, 22, 29, 40 | 04 | 03 | elnumerodehoy.com + loterianacional.com.do |
| 2026-12-05 | 05, 09, 18, 21, 24, 31 | 06 | 13 | elnumerodehoy.com + loterianacional.com.do |
| 2026-12-09 | 11, 21, 29, 35, 36, 39 | 09 | 01 | elnumerodehoy.com + loterianacional.com.do |

---

*Informe generado el 10 de diciembre de 2026 a partir del CSV `loto_leidsa_2025-12-10_a_2026-12-09.csv`. Cálculos con Python (script `analisis.py`, salida en `analisis_salida.txt`). Método y datos, abiertos a revisión: si un sorteo está mal, se corrige el CSV y se recalcula todo.*
