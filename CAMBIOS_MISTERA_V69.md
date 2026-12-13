# MISTERA V69 - Dia 14, exclusivamente TEST

Fecha: 2026-12-11.

## Alcance

- Dia 14: «Un secretito entre la magia navideña», programado para 2026-12-14T00:00:00-05:00 (Peru).
- Tres etapas: carta inicial, dos estrofas de acertijo con dos pistas opcionales acumulativas y mensaje final.
- Textos, emojis, signos, negritas y botones exactamente como el documento aprobado.
- Almacena solo las claves del Dia 14 (`d14-welcome-seen`, `d14-search-started`, `d14-hint-1`, `d14-hint-2`, `d14-found`, `d14-final-unlocked`).
- Dia 14 en estado BORRADOR; sin spoiler, imagen, video, musica ni sonido propio.
- Los Dias 01-13 no se modifican. Los Dias 15-25 conservan sus estados y contenido editorial.
- No se modifica `scripts/published-history.json` (dias 01-13), `wrangler.prd.jsonc`, `scripts/ci_build_prd.sh`, D1, secretos ni configuraciones de PRD.

## Archivos nuevos

- `public/mistera-day14.js`: modulo exclusivo, adaptado del patron de pistas y cartas ya aprobado.
- `public/mistera-day14.css`: estilos solo de `.m14-*`, responsive, fade de 500 ms, pistas suaves y `prefers-reduced-motion`.
- `scripts/qa_v69_day14.mjs`: prueba de regresion inmutable de dias 01-13, estados, textos, pistas, integracion, modo privado y sanitizacion.
- `CAMBIOS_MISTERA_V69.md`: este reporte.

## Integracion minima

- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: exclusivamente registro del Dia 14.
- `public/index.html`: referencias nuevas de JS/CSS y actualizacion de cache de las cuatro fuentes que integran el Dia 14.
- `public/app.js`: habilitacion aislada de apertura en TEST privado.
- `public/surprises-experience.js`: enrutamiento y limpieza exclusivamente del Dia 14.
- `public/surprises-store.js`: migracion una sola vez del registro del Dia 14 en TEST protegido, sin sobrescribir otros dias ni su progreso.
- `scripts/build_worker_release.mjs`: elimina JS/CSS y datos privados del Dia 14 en todas las compilaciones publicas o PRD, a menos que la sorpresa sea publicada con nueva autorizacion.
- `scripts/ci_build_test.sh`: ejecuta la prueba V69; suites antiguas intactas.

## QA realizado en copia aislada

- Test estatico, funcional, enrutamiento real y migracion del progreso: PASS, 148 verificaciones.
- `bash scripts/ci_build_test.sh`: PASS, incluidos los QA TEST V41, V39, V44, V45, V49 y V50; 176 verificaciones V69 con paquete publico saneado.
- Compilacion privada TEST con `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: PASS; 151 verificaciones V69, contiene el Dia 14.
- Compilacion PRD **solo local**, SIN despliegue, `node scripts/build_worker_release.mjs prd` y `node scripts/qa_v69_day14.mjs --verify-prd-build`: PASS, 176 verificaciones; Dia 14 completamente ausente del paquete publico.
- Captura visual automatizada: no completada por limitacion del navegador de pruebas. La revision visual final queda pendiente en TEST real, movil y escritorio.

## Publicacion TEST remota

- Al guardar esta V69 en SharePoint/OneDrive **no se publica automaticamente**.
- En el Git Bash autorizado y tras sincronizar OneDrive, ejecutar **solo** `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO bash scripts/deploy_test.sh --drafts`, tras confirmar que el PIN real sigue protegido (el script verifica la puerta de acceso anonima).
- Escribir `TEST` cuando lo solicite y comprobar que Cloudflare devuelve `Uploaded mistera-staging`, `Deployed mistera-staging triggers` y un nuevo Version ID.
- NO ejecutar despliegue PRD ni crear Pull Request a `main` hasta aprobacion expresa.
- Estado al generar este reporte: codigo validado localmente, publicacion remota TEST pendiente, PRD no modificada.
