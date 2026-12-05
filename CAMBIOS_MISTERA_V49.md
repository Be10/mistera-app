# MISTERA V49 — Día 05 (EXCLUSIVAMENTE TEST)

## Alcance autorizado

Aniversario del 05/12/2026: video original → continuar → fotografía de boda con giro reversible → carta exacta con gatito flotante → descubrir sorpresa → mensaje exacto → composición de Súper Trío Marino (izquierda), Inca Kola (centro posterior) y Causa de Pulpo al Olivo (derecha).

**Día 05 permanece `BORRADOR`; días 01–04 siguen publicados; 06–25 no cambian. No se ha publicado en PRD ni tocado PIN, D1, autenticación, audio global, villa o configuración Cloudflare.**

## Recursos originales conservados (copias exactas, solo nombres de almacenamiento ASCII)

Carpeta `public/assets/sorpresas/dia-05/`:

| Archivo interno | Archivo adjunto original | Uso |
|---|---|---|
| `intro.mp4` | `DAY_05_Video_Intro(1).mp4` | Video H.264/AAC 720×1280, 10,659 s |
| `foto-boda.webp` | `Foto_Boda_Final(1).webp` | Frente de tarjeta |
| `gatito.webp` | `Gatito(1).webp` | Decoración flotante |
| `trio-marino.webp` | `Trío marino peruano en plato de cerámica(1).webp` | Izquierda |
| `causa-pulpo.webp` | `Causa de pulpo con salsa morada(1).webp` | Derecha |
| `inca-kola.webp` | `Botella Refrescante de Inca Kola(2).webp` | Centro posterior |

Se mantuvieron los bytes originales (SHA-256 verificados por QA V49). **No se modificaron visualmente ni se recomprimieron.**

## Código nuevo y cambios mínimos

**Nuevos:** `public/mistera-day05.js`, `public/mistera-day05.css`, `scripts/qa_v49_day05.mjs`, `scripts/qa_v49_interactions.mjs`, y seis medios en `public/assets/sorpresas/dia-05/`.

**Modificados estrictamente para incorporar Día 05:**

- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: **solo objeto Día 05**. Textos exactos en cinco párrafos de carta y cuatro de revelación, imágenes y estado `BORRADOR`.
- `public/index.html`: dos inclusiones CSS/JS exclusivas del Día 05 y cuatro extensiones del caché-bust para cargar el contenido actualizado.
- `public/app.js` y `public/surprises-experience.js`: únicamente autorización y ruta privada del Día 05 en TEST, más la limpieza de su video al cerrar.
- `public/surprises-store.js`: migración puntual de un eventual borrador local antiguo del Día 05, sin sobrescribir el progreso ni otro día.
- `scripts/build_worker_release.mjs`: exclusión total del JS/CSS/medios del Día 05 en cualquier compilación pública mientras sea borrador.
- `scripts/ci_build_test.sh`: incorpora los dos QA V49 al pipeline habitual.
- `scripts/qa_v47_day04.mjs`: la comparación fija de días ajenos al Día 04 omite ahora el Día 05, que tiene su propia prueba exacta, y verifica que el día 05 siga privado en PRD y accesible únicamente en TEST protegido.

**No modificados:** `mistera-special-days.js/css` (Días 01 y 02), `mistera-day03.js/css`, `mistera-day04.js/css`, `surprises.css`, `styles.css`, `worker/`, `wrangler.*.jsonc`, configuraciones D1 y secretos.

Se reprodujo la misma curva/tiempo del giro 3D del Día 01 en un componente aislado para alojar la carta larga. Se reutilizaron los botones `m33-btn` y `MisteraSurprises.complete/getProgress`. La comida no se agrega al DOM hasta pulsar **Descubrir sorpresa**; el flag compartido de progreso es `d05-revealed`. Al volver a entrar se presenta de nuevo el video, la tarjeta puede girarse y la sección revelada sigue disponible mediante el mismo botón.

## Verificaciones realizadas localmente

- `node scripts/qa_test_auth_v41.mjs`: PASS (simulación local de barrera PIN/D1).
- `node scripts/qa_v39_pin.mjs`: PASS.
- `node scripts/qa_v44_regression.mjs`: PASS.
- `node scripts/qa_v45_day03.mjs`: PASS.
- `node scripts/qa_v47_day04.mjs`: PASS.
- `node scripts/qa_v49_day05.mjs`: PASS (integridad de los seis originales, textos, 24 días intactos, referencias y privacidad).
- `node scripts/qa_v49_interactions.mjs`: PASS (simulación DOM de video, Continuar, giro repetido, click sin giro, bloqueo de imágenes, 3 imágenes al revelar, persistencia, reingreso y parada de audio).
- `node scripts/build_worker_release.mjs prd` y `node scripts/qa_v48_prd_day04.mjs`: PASS en **workspace local parcial de QA**: publicación sigue 01–04, Día 05 completamente excluido.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: PASS en **workspace local parcial de QA**, conserva los seis recursos y el módulo aislado del Día 05.

**Límite de verificación:** no se pudo completar una prueba visual de navegador Chromium (bloqueo administrativo de navegación en el entorno). La inspección real en móviles/PC, reproducción audiovisual y despliegue autenticado de Cloudflare deben confirmarse al publicar TEST.

## Publicación exclusiva en TEST

Después de sincronizar OneDrive, desde el repositorio `Mistera_App/MISTERA_Codigo` en la rama `test`, comprobar `git status`, ejecutar todos los QA y `bash scripts/ci_build_test.sh` con variables `MISTERA_TEST_DRAFTS=1`, `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO`, `NODE_USE_SYSTEM_CA=1`. Registrar únicamente los archivos detallados, crear commit y `git push origin test` para activar el Build de `mistera-staging`. Confirmar Cloudflare Build PASS y ejecutar `node scripts/qa_test_private_gate_v41.mjs`. Probar casita 05 real en TEST con PIN. **Prohibido merge a `main` o publicar PRD sin autorización expresa.**
