# MISTERA V79 — Publicación autorizada del Día 17 en PRD

**Aprobación:** usuario validó visual y funcionalmente Día 17 en TEST y solicitó publicar en PRD el 15/12/2026.

## Alcance mínimo

- Solo el Día 17 cambia de `BORRADOR` a `PUBLICADO` en los dos catálogos (JSON y semilla JS). Todos sus textos, las dos pistas, los botones, la fecha `2026-12-17T00:00:00-05:00` y la identidad **oculta** del regalo permanecen idénticos a V78.
- `public/app.js` y `public/surprises-experience.js` identifican la aprobación del Día 17 desde la semilla instalada, en TEST protegido y PRD. Incluso si el navegador o el refresco de nube tienen un catálogo viejo, se abre la misma experiencia V78 aprobada. El bloqueo por fecha real se conserva en PRD.
- `public/surprises-store.js` restaura **solo** los datos editoriales del Día 17 en equipos antiguos, con progreso y demás días preservados.
- `public/index.html` actualiza las cuatro claves caché de los módulos compartidos a `day17=79` y el JS del Día 17 a `?v=79`. No toca claves de días 01–16; sigue utilizando el CSS aprobado del Día 16.
- El `scripts/build_worker_release.mjs` conserva el saneamiento de borradores, que ahora solo corresponde a los Días 18–25, y su lógica de aislamiento de TEST.
- Se renuevan las comprobaciones de CI y únicamente las expectativas de publicaciones futuras de las dos suites de regresión V77. Se incorpora `qa_v79_prd_day17.mjs` (recorrido casa → acertijo → 0/1/2 pistas → final, cinco estados, registros obsoletos y PRD) y `qa_v79_sync.mjs` (SHA-256 OneDrive).

**No se han modificado** los datos, imágenes, estilos, animaciones ni música de los Días 01–16; tampoco las sorpresas 18–25, la villa, los accesos ni la configuración D1/Worker. El JS V78 del Día 17 es byte por byte idéntico.

## Verificaciones antes de publicar

- CI PRD: PASS. CI TEST público: PASS. Build TEST privado + suites locales: PASS.
- La prueba de rutas privadas del Worker TEST remoto es inaccesible desde el entorno aislado, por lo que no se incluye como éxito. Se ejecutará normalmente en el Git Bash del usuario si fuera necesario publicar TEST; no se requiere para desplegar PRD.
- Comparación local PRD V77→V79: 98 archivos iguales, 6 archivos de integración/catálogo modificados, **un** módulo Día 17 añadido y **ningún** archivo eliminado. Días 01–16 idénticos en sus recursos y catálogo; Días 18–25 ocultos.
- PRD integra el Día 17 pero **no** lo abre antes del 17/12/2026 00:00, hora de Perú. Modo simulación ausente.
- El historial `scripts/published-history.json` sigue en 01–16 durante la preparación y **solo** se añade 17 cuando Wrangler confirma el despliegue.

## Publicación remota

1. Esperar a que OneDrive muestre V79, validar la rama `test` y ejecutar `node scripts/qa_v79_sync.mjs` desde Git Bash: falla cerrado si cualquier archivo difiere del aprobado.
2. Ejecutar `bash scripts/deploy_prd.sh`; esto vuelve a ejecutar `ci_build_prd.sh`, exige la confirmación `PUBLICAR-PRD`, despliega a `mistera-prd` con su D1 exclusiva **sin modificar progreso**, y registra el Día 17 solo si Wrangler confirma éxito.
3. Verificar historial 01–17, anonimato/PIN mediante `node scripts/qa_prd_private_gate_v38.mjs`, y la versión nueva del Worker en el registro Wrangler.
4. Versionar los archivos y el historial en GitHub `test`; promover a `main` únicamente con diff aprobado y comprobación de compilación automática.

**Estado:** archivos fuente preparados, probados y listos para sincronizar; **no** equivale a despliegue remoto. No afirmar publicado hasta comprobar salida Wrangler PRD.
