# Contribuir a LotoLeidsa Lab

> **Licencia propietaria:** este proyecto es propiedad de Enmanuel /
> HackingByJT, todos los derechos reservados (ver `LICENSE`). No se
> concede permiso para usar, copiar, modificar ni distribuir el código o
> el contenido sin permiso previo y por escrito del titular. Enviar una
> contribución no concede ningún derecho de uso sobre el proyecto.

Gracias por querer ayudar. Reglas breves:

1. **Nunca añadas predicciones.** Este proyecto es estadística histórica
   descriptiva. No se aceptan "métodos", "números seguros", modelos
   predictivos ni promesas de acierto. Cualquier aporte que sugiera que un
   número tiene más probabilidad en el próximo sorteo será rechazado.
2. **Datos verificables.** Todo sorteo nuevo debe venir del resultado
   oficial o de al menos 2 agregadores independientes, con su fecha y su
   fuente en el CSV. No inventes sorteos ni corrijas uno sin citar la fuente.
3. **Reproducibilidad.** Si cambias un cálculo, actualiza `tools/analyze.py`,
   vuelve a correrlo, actualiza `tools/ejemplo-salida.txt`, `web/data.js` y
   el informe. Los números del README deben coincidir con la salida del CLI.
4. **Cambios pequeños y claros.** Una PR, un tema. Explica qué cambia y por
   qué en la descripción.
5. **Juego responsable.** Mantén el tono honesto del proyecto: la lotería es
   entretenimiento, no una fuente de ingresos.

## Cómo probar localmente

```bash
python3 tools/analyze.py          # debe salir sin errores
cd web && python3 -m http.server 8000   # abre http://localhost:8000
```
