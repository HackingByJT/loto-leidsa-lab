# Seguridad — LotoLeidsa Lab

> Estadística histórica descriptiva, **NO predicción**: cada sorteo del
> Loto de Leidsa es independiente y acertar los 6 números con un boleto
> es 1 en 3.838.380, igual para cualquier boleto. Licencia Apache 2.0.

## Alcance

LotoLeidsa Lab es un **sitio estático** publicado en GitHub Pages:

- **No hay servidor propio, ni cuentas, ni base de datos.** Todo el
  cálculo (análisis, comprobación de premios, simulador) ocurre en el
  navegador del visitante.
- **Ningún dato del visitante sale de su navegador.** Lo único que se
  guarda es en `localStorage` local: boletos guardados, tema, idioma,
  pestaña y menú colapsado. No hay analítica ni rastreadores.
- Los datos de sorteos son públicos (CSV en `data/`, API JSON estática
  en `web/api/`) y llegan por una pipeline semiautomática con validación
  doble fuente y revisión humana por pull request; nunca se hace
  scraping de leidsa.com.

## Medidas aplicadas (v1.8.0; acciones actualizadas en v1.9.0)

- **Content-Security-Policy** por `<meta>` en `index.html` y
  `widget.html`: `default-src 'self'`, `script-src 'self'`,
  `style-src 'self'`, `object-src 'none'`, `base-uri 'self'`,
  `form-action 'none'`, `upgrade-insecure-requests`. Sin scripts ni
  estilos inline: el arranque de tema/idioma vive en `web/boot.js` y el
  widget en `web/widget.css`/`web/widget.js`; los anchos/colores
  dinámicos se aplican por CSSOM, no con atributos `style=`.
- **`Referrer-Policy` equivalente por meta**
  (`strict-origin-when-cross-origin`) y enlaces externos con
  `rel="noopener noreferrer"`.
- **Escape de HTML** en toda entrada del usuario que se renderiza
  (nombres de boletos guardados, parámetros de URL, fechas), auditado
  contra XSS almacenado vía `localStorage`.
- **CodeQL** (JavaScript y Python) en push/PR y semanal
  (`.github/workflows/codeql.yml`) y **Dependabot** semanal para las
  acciones de GitHub (`.github/dependabot.yml`); el proyecto no tiene
  dependencias de runtime. En v1.9.0 se fusionaron las actualizaciones
  de acciones propuestas por Dependabot.
- **`security.txt`** en `web/.well-known/security.txt` (RFC 9116).

## Limitaciones conocidas de GitHub Pages

GitHub Pages **no permite cabeceras HTTP personalizadas**, así que no
podemos fijar `Strict-Transport-Security` (HSTS),
`X-Frame-Options`/`frame-ancestors` (que además no funciona por
`<meta>`), ni `Permissions-Policy` como cabecera. HTTPS y la
redirección a HTTPS los gestiona GitHub. El widget embebible está
pensado para iframes de terceros, con su aviso de honestidad fijo.

La **protección de rama** no está activada a propósito: el propietario
sube cambios directamente y los sorteos nuevos entran por PR de
revisión humana; exigir revisiones de terceros bloquearía ese flujo en
un proyecto personal de un solo mantenedor. La revisión humana del PR
de datos es el control principal de integridad de los sorteos.

## Versiones soportadas

Solo la última versión publicada (la rama `project` y la web en vivo).
No se mantienen parches para versiones anteriores.

## Cómo reportar

- Preferido: **reporte privado de vulnerabilidades de GitHub**
  (Security → Report a vulnerability) en
  https://github.com/HackingByJT/loto-leidsa-lab/security/advisories/new
  — requiere que el propietario tenga activado *Private vulnerability
  reporting* en Settings → Security.
- Alternativa: abrir un hilo en
  [Discussions](https://github.com/HackingByJT/loto-leidsa-lab/discussions)
  sin detalles explotables, o un issue con la plantilla de error si no
  es sensible.

Por favor no publiques detalles explotables antes de dar tiempo a
corregirlos. Fuera de alcance: ingeniería social, denegación de
servicio contra GitHub Pages, y la seguridad de sitios de terceros
(Leidsa, agregadores) que este proyecto solo enlaza o cita.
