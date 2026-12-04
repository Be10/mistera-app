# MISTERA V47 - Dia 04 (EXCLUSIVAMENTE TEST)

## Alcance aprobado

- Solo Dia 04, 04/12/2026. Carta inicial, espera de 3 segundos tras visualizar el texto, boton de descubrimiento, busqueda con tres pistas opcionales acumulativas, confirmacion de hallazgo y carta final.
- La carta, las pistas y la nota final se leen de `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`, sin textos sorpresa incrustados en JS.
- El regalo fisico permanece en secreto. No se agregan fotografias, siluetas, multimedia, pistas sobre su identidad ni musica propia.
- La cancion antes planeada para Dia 04 se reserva sin asignar a otra sorpresa; no aparece en la experiencia.
- El codigo, texto, recursos y progreso de Dias 01-03 y 05-25 se preservan. No se modifican archivos de Dia 02.

## Reutilizacion sin refactorizar

- Reutiliza las clases visuales `m33-secret-view`, `m33-riddle-letter`, `m33-hint-list`, `m33-hint-note`, `m33-riddle-actions`, `m33-btn`, `m33-hint-button`, `m33-found-button` y `m33-found-note` del Dia 02, sin cambiar su CSS original.
- Reutiliza `MisteraSurprises.complete/getProgress` y el sincronizador D1 existente. Las pistas se guardan como `d04-hint-1`, `d04-hint-2` y `d04-hint-3` para usar el merge monotono ya existente, sin tocar la logica `d02-hints`.
- Como la funcion renderSecret del Dia 02 es privada y exclusiva de ese dia, se implementa `mistera-day04.js` aislado en lugar de modificarla.

## Cambios puntuales

- Nuevos: `public/mistera-day04.js`, `public/mistera-day04.css`, `scripts/qa_v47_day04.mjs`.
- Cambios minimos: `public/content/sorpresas-2026.json`, `public/data/sorpresas-2026.js` (solo objeto Dia 04); `public/index.html` (enlaces y cache bust); `public/app.js` y `public/surprises-experience.js` (enrutamiento Dia 04 solo en TEST); `public/surprises-store.js` (migracion unica del viejo borrador del Dia 04 en TEST); `scripts/build_worker_release.mjs` (no publicar los archivos Dia 04 en PRD mientras sea borrador).
- Ninguna modificacion en `mistera-special-days.js/css`, `styles.css`, `surprises.css`, archivos de Dia 03, audio, Worker, PIN, bases D1, reglas de fechas o Cloudflare.

## Estado editorial y aislamiento

- Dia 04 = `BORRADOR`, `secret-day04-v47`, visible solo en TEST protegido por PIN con `MISTERA_TEST_DRAFTS=1`.
- Dias publicados: 01, 02 y 03. Dias 04-25 siguen privados en la compilacion PRD; `mistera-day04.js/css` tambien se eliminan de PRD hasta su aprobacion.
- NO se ha realizado despliegue Cloudflare de esta V47. Los archivos fuente quedan preparados en OneDrive; el propietario debe desplegar solo TEST con su GitHub/Git Bash autenticado.
- NO editar `wrangler.prd.jsonc`, NO ejecutar `deploy_prd.sh`, NO hacer merge a main y NO modificar D1.

## QA efectuada sin tocar Cloudflare

- `node scripts/qa_v47_day04.mjs`: PASS; texto y etiquetas exactos, 3s desde que se ve texto, boton guardado, 3 pistas, cierre/reapertura, hallazgo sin pistas, final persistente, Dia 02 independiente, PRD protegido.
- `node scripts/qa_v44_regression.mjs`: PASS (01-02 y luces).
- `node scripts/qa_v45_day03.mjs`: PASS (carrusel, vales, persistencia).
- `node scripts/build_worker_release.mjs prd` + `node scripts/qa_v46_prd_day03.mjs`: PASS; PRD 01-03, 04-25 ocultos y sin archivos Dia 04.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: PASS; incluye el Dia 04 para pruebas privadas.
- Estos QA usan un workspace aislado con archivos de prueba; una validacion visual real en el telefono se hara tras publicar TEST.

## Procedimiento para probar en TEST

1. Sincronizar OneDrive en `Mistera_App/MISTERA_Codigo`, verificar que la rama local sea `test`.
2. Ejecutar: `export NODE_USE_SYSTEM_CA=1 && node scripts/qa_v47_day04.mjs && node scripts/qa_v44_regression.mjs && node scripts/qa_v45_day03.mjs`.
3. Revisar los archivos preparados (solo V47), commit y push a `origin/test` para activar exclusivamente el Build automatico de TEST.
4. Confirmar en Cloudflare que `mistera-staging` finalizo correctamente. Probar https://mistera-staging.mistera-app.workers.dev/ con PIN, sin parametros especiales.
5. NO crear PR hacia main hasta autorizacion expresa para publicar la sorpresa del Dia 04 en PRD.
