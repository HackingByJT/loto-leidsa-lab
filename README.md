# LotoLeidsa Lab — Análisis histórico honesto del Loto de Leidsa

![LotoLeidsa Lab](assets/logo.svg)

> **⚠️ Esto es estadística histórica descriptiva, NO una predicción.**
> Cada sorteo del Loto de Leidsa es independiente. Ningún número tiene más
> probabilidad de salir en el próximo sorteo por haber salido mucho o poco
> antes. La probabilidad de acertar los 6 números con un solo boleto es
> **1 en 3.838.380**. Un "90% de exactitud" en el boleto ganador es imposible:
> costaría comprar el 90% de todas las combinaciones,
> 3.454.542 boletos × RD$50 = **RD$172.727.100**.

**Web en vivo:** https://HackingByJT.github.io/loto-leidsa-lab/

**Periodo analizado:** 10 de diciembre de 2025 a 9 de diciembre de 2026 ·
**103 sorteos** de 105 fechas miércoles/sábado esperadas (**98,1% de cobertura**).
Faltan solo el 24 y el 31 de diciembre de 2025, marcados como sin sorteo en las
fuentes. No se inventó ningún sorteo.

## Qué es

LotoLeidsa Lab es un proyecto abierto que recopila, verifica y analiza los
resultados históricos del Loto de Leidsa (6 números del 1 al 40, sorteos
miércoles y sábados a las 8:55 p. m., hora de República Dominicana), y
demuestra con datos por qué **no se puede predecir el boleto ganador**.

Incluye:

- 🌐 **Plataforma web estática** (`web/`) — frecuencias, atrasos, buscador por
  fecha, todos los sorteos y el backtest. Sin dependencias externas ni build.
  Se publica en GitHub Pages.
- 🧠 **Skill para Claude Code y Codex** (`skills/loto-leidsa/SKILL.md`) — formato
  Agent Skills, compatible con ambos asistentes.
- 🔌 **Plugin de Claude Code** (`.claude-plugin/`) — instala la skill desde
  este repositorio.
- 🐍 **CLI reproducible** (`tools/analyze.py`, solo biblioteca estándar de
  Python) — recalcula todo desde el CSV.
- 📊 **Datos abiertos** (`data/`) — los 103 sorteos en CSV, con fuentes.

## Qué NO es

- ❌ No predice números ganadores.
- ❌ No vende ni recomienda jugadas.
- ❌ No es un sistema para ganar la lotería, ni una fuente de ingresos.
- ❌ Ningún número "caliente", "frío" o "atrasado" tiene más probabilidad en
  el próximo sorteo.

Si alguien te vende un "método" con 90% de exactitud para el Loto, es un
engaño. Este proyecto existe precisamente para demostrarlo con datos.

## Hallazgos clave (103 sorteos)

Frecuencia esperada por número, por puro azar: **15,45 veces** (103 × 6 / 40),
es decir, salir en el 15% de los sorteos.

| | Números |
|---|---|
| **Más frecuentes** | **10 = 29 veces (28,2%)**, 35 = 23, 22 = 22, 29 = 22, 14 = 21 |
| **Menos frecuentes** | **16 = 7 veces (6,8%)**, 18 = 9, 33 = 9, 5 = 10; empatados con 12: 12, 23, 31 y 37 |
| **Más atrasados al 9 dic 2026** | 16 (30 sorteos, 105 días), 33 (20 sorteos, 70 días), 25 (16 sorteos, 56 días) |

- **Chi-cuadrado de uniformidad:** χ² = 46,98 con 39 grados de libertad,
  **p = 0,178**. La distribución general es compatible con el azar: una
  desviación como la observada aparecería en el 17,8% de los periodos
  puramente aleatorios.
- **El 10 es la única anomalía notable** (29 vs 15,45 esperadas, z ≈ +3,7,
  alto en los dos semestres: 15 + 14). Aun así, si estuviera sesgado solo
  subiría los aciertos esperados de ~0,90 a ~1,03 por jugada. No acerca al 6/6.
- **Backtest (la prueba clave):** corte el 10 de junio de 2026. Con solo los
  primeros 6 meses (50 sorteos) se eligieron los 6 números más calientes
  [2, 10, 29, 14, 15, 22] y los 6 más fríos [5, 6, 16, 18, 27, 37], y se
  probaron en los 6 meses siguientes (53 sorteos):
  - Jugada caliente: **1,04 aciertos por sorteo** (máximo 3; nunca 4, 5 ni 6)
  - Jugada fría: **0,85 aciertos por sorteo**
  - Control 5, 10, 15, 20, 25, 30: 0,98
  - **Azar esperado: 0,90 aciertos por sorteo** (6 × 6/40)
  - Correlación de frecuencias entre semestres: r = 0,20 (débil)
- Suma media de los 6 números por sorteo: 122,3 (esperada: 123,0).
- Pares/impares y pares de números repetidos: todos compatibles con el azar.

El informe completo, sorteo por sorteo, está en
[`docs/INFORME_LOTO_12_MESES.md`](docs/INFORME_LOTO_12_MESES.md).

## Cómo usar la web

1. Abre https://HackingByJT.github.io/loto-leidsa-lab/
   o, en local, sirve la carpeta `web/` con cualquier servidor estático:
   ```bash
   cd web && python3 -m http.server 8000
   # abre http://localhost:8000
   ```
   No requiere build ni dependencias externas. Los datos están embebidos en
   `web/data.js`, generado desde el CSV real.
2. Verás: frecuencia 1–40 con barras, última vez y atraso de cada número,
   rankings de calientes/fríos, buscador por fecha, tabla de los 103 sorteos,
   gráfico de frecuencias, resultado del backtest y cuenta atrás al próximo
   sorteo. El aviso **"historia, no pronóstico"** está en la parte superior
   de la página.

## Cómo usar la skill (Claude Code y Codex)

La skill está en `skills/loto-leidsa/SKILL.md` (formato Agent Skills).

**Claude Code:**
```bash
# Opción A: instalar el plugin de este repo (recomendado)
# En Claude Code: /plugin install loto-leidsa-lab
# desde el marketplace de este repositorio (ver .claude-plugin/marketplace.json)
# Opción B: copiar la skill manualmente
mkdir -p ~/.claude/skills/loto-leidsa
cp skills/loto-leidsa/SKILL.md ~/.claude/skills/loto-leidsa/
```

**Codex:**
```bash
mkdir -p ~/.codex/skills/loto-leidsa
cp skills/loto-leidsa/SKILL.md ~/.codex/skills/loto-leidsa/
```

Después pregunta, por ejemplo: *"Analiza el Loto de Leidsa con la skill
loto-leidsa: ¿qué números salieron más en los últimos 12 meses?"* La skill
obliga al asistente a cargar el CSV, recalcular y responder siempre con el
disclaimer, sin predecir el próximo sorteo.

## Cómo usar el CLI

```bash
python3 tools/analyze.py
# o con otro CSV compatible:
python3 tools/analyze.py data/loto_leidsa_2025-12-10_a_2026-12-09.csv
```

Valida que cada sorteo tenga 6 números distintos del 1 al 40, imprime
frecuencias, top/bottom, atraso, chi-cuadrado (con p aproximado, sin SciPy)
y el backtest caliente vs. fría con corte el 10 de junio de 2026.
Ver `tools/README.md` y la salida de ejemplo en `tools/ejemplo-salida.txt`.

## Estructura del repo

```
loto-leidsa-lab/
├── README.md                  Este archivo
├── LICENSE                    MIT
├── CONTRIBUTING.md
├── .github/workflows/pages.yml   Despliegue a GitHub Pages desde web/
├── assets/
│   ├── logo.svg               Logo del proyecto
│   └── favicon.svg
├── web/                       Plataforma web estática (GitHub Pages)
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── data.js                103 sorteos embebidos, generados desde el CSV
│   └── assets/                Copia del logo y favicon para GitHub Pages
├── skills/loto-leidsa/
│   └── SKILL.md               Skill Agent Skills (Claude Code y Codex)
├── .claude/skills/loto-leidsa/
│   └── SKILL.md               Misma skill, lista para Claude Code
├── .claude-plugin/
│   ├── plugin.json            Plugin de Claude Code
│   └── marketplace.json       Marketplace para instalar desde GitHub
├── tools/
│   ├── analyze.py             CLI reproducible (solo stdlib)
│   ├── README.md
│   └── ejemplo-salida.txt
├── data/
│   ├── loto_leidsa_2025-12-10_a_2026-12-09.csv
│   └── README.md              Fuentes y cobertura
└── docs/
    └── INFORME_LOTO_12_MESES.md   Informe histórico completo
```

## Fuentes y limitaciones

Fuentes: elnumerodehoy.com, loterianacional.com.do, lotodatard.com,
labanca.do, revistamercado.do, loteriashoy.net, telodije.club /
safrareport.com (solo 3 sorteos de junio de 2026). Cada sorteo se cruzó con
al menos 2 fuentes cuando fue posible. Las fuentes son agregadores, no la web
oficial de Leidsa (leidsa.com no publica un archivo descargable); el resultado
que vale es siempre el oficial.

Limitaciones honestas (detalle en el informe, §7): 2 fechas sin sorteo
verificado (24 y 31 dic 2025); 3 sorteos de junio de 2026 apoyados en fuentes
secundarias; 1 discrepancia entre fuentes el 22 de agosto de 2026 (un número
fuera de rango, 46, en una fuente, descartado). Además, se detectó y se
documenta que la tabla agregada de La Banca 2026 estaba mal: sumaba 669
frecuencias cuando 86 × 6 = 516, duplicando números como "01" y "1". Por eso
este proyecto reconstruye todo sorteo por sorteo.

## Juego responsable

La lotería es entretenimiento, nunca una fuente de ingresos. Juega solo
dinero que puedas permitirte perder, solo si eres mayor de edad, y con un
límite fijado antes de empezar. Si el juego deja de ser diversión, busca
ayuda.

## Licencia

MIT — ver [`LICENSE`](LICENSE). Copyright 2026 Enmanuel / HackingByJT.

---
