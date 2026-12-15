# MISTERA V75 — Reparación del acceso al Día 16 en TEST

## Incidencia reproducida

La publicación V74 en `mistera-staging` subió correctamente los siete assets nuevos, pero el `openHouse(day)` real de `public/app.js` omitía `privateDay16` al evaluar un día todavía en BORRADOR. En TEST protegido, al abrir la casa 16 desde la URL ordinaria (sin `?mistera-pruebas=1`) y tener la fecha habilitada, el resultado era el aviso `Esta casita aún guarda un pequeño secreto. ✨` en lugar de ejecutar la experiencia. La suite V74 había comprobado los módulos y el router, pero no ese recorrido completo del `openHouse` de la casa 16.

## Correcciones limitadas al Día 16

1. `public/app.js`: se añade exclusivamente la excepción privada `privateDay16`, autorizada **solo cuando el documento contiene `mistera-test-drafts`** y el registro editorial corresponde al `secret-day16-v74`. Conserva el bloqueo de fecha y publicación en PRD y en TEST público.
2. `public/surprises-store.js`: recuperación limitada a Día 16 si el navegador conserva el rompecabezas antiguo o un registro incompleto, incluso si ya tiene la marca de migración V74. No se sobrescriben ediciones locales válidas de V74 ni se toca el progreso de ningún día.
3. `public/index.html`: nuevos cache-busters `day16=75` **solo** en `app.js` y `surprises-store.js`. El JS/CSS V74 del Día 16 y todas las referencias anteriores quedan intactos.
4. `scripts/build_worker_release.mjs`: elimina la excepción privada de `app.js` del paquete público para que PRD y TEST saneado no contengan datos del Día 16 pendiente de publicación.
5. QA: prueba V75 del guardado/montaje real de `openHouse`, URL normal y simulada, caso de navegador con registro antiguo y migración previamente marcada, bloqueo de fecha, no filtrado de información en PRD y preservación de los Días 01–15; actualizada expectativa de cache-busters en QA V74 y ejecutado automáticamente por las CI de TEST y PRD.

## Pruebas locales

- Reproducción previa del fallo V74 en VM con `openHouse(16)`: `Esta casita aún guarda un pequeño secreto. ✨`.
- Después de la corrección `node scripts/qa_v74_day16.mjs`: 318 PASS; `node scripts/qa_v75_day16_gate.mjs`: 27 PASS.
- `bash scripts/ci_build_test.sh`: PASS, 382 comprobaciones V74 + 33 comprobaciones V75 de compilación pública saneada.
- `bash scripts/ci_build_prd.sh`: PASS, 384 comprobaciones V74 + 33 comprobaciones V75; se comprobó sin despliegue a PRD.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts` y ambos QA con `--verify-private-test-build`: PASS, 333 comprobaciones V74 + 33 comprobaciones V75.
- Días 01–15 y 17–25, ilustraciones, código específico del Día 16, PRD remoto, bases D1 y el historial publicado permanecen intactos.
- No se pudo ejecutar Chromium de página completa en el contenedor: la política del navegador bloqueó la navegación. Las pruebas del código real en VM y de ambos paquetes compilados sí pasaron.

**Estado:** pendiente de desplegar **exclusivamente TEST** mediante Wrangler autenticado del usuario, y revisar de nuevo la casa 16. No publicar PRD hasta aprobación explícita.
