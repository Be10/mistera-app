# MISTERA V56 - Dia 08: Una pequena sorpresa para compartir

## Alcance autorizado

- Exclusivamente el 08/12/2026. La experiencia tiene tres etapas: carta de bienvenida, busqueda con dos pistas opcionales y carta final.
- Conserva literalmente las frases, la puntuacion, los emojis y las negritas aprobadas en la especificacion del usuario.
- El boton **Ayuda** revela una pista por pulsacion, mantiene las anteriores y se oculta despues de la segunda. **Ya lo encontre** aparece desde el principio de la busqueda y no depende de las pistas.
- La etapa actual, las pistas y la nota final se guardan mediante `MisteraSurprises.complete(8, ...)`, con claves `d08-*` y reapertura automatica de la etapa correspondiente.
- Sin recursos nuevos del regalo, multimedia, pistas adicionales, sonido propio o texto editorial visible.

## Nuevos archivos

- `public/mistera-day08.js`: experiencia independiente, variantes locales del patron de las pistas del Dia 04, tres etapas y persistencia.
- `public/mistera-day08.css`: tarjetas, botones, apariciones y layout responsive; estilos limitados a `.m08-*` y `:has(.m08-root)`.
- `scripts/qa_v56_day08.mjs`: pruebas aisladas del flujo, integridad de dias anteriores, aislamiento TEST/PRD y borradores antiguos.
- `CAMBIOS_MISTERA_V56.md`: este reporte.

## Actualizaciones minimas de integracion

- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: solo se reemplaza el contenido editorial del Dia 08. Sigue en `BORRADOR`.
- `public/index.html`: registra el CSS/JS del Dia 08 y renueva cache solo en cuatro puntos existentes.
- `public/app.js`: permite abrir el borrador del Dia 08 solo en TEST protegido.
- `public/surprises-experience.js`: monta y desmonta el modulo del Dia 08 sin editar los modulos anteriores.
- `public/surprises-store.js`: migra solo el borrador local del Dia 08 para TEST; no borra progreso.
- `scripts/build_worker_release.mjs`: elimina los archivos del Dia 08 de cualquier paquete publico mientras no haya autorizacion PRD.
- `scripts/ci_build_test.sh`: incorpora la regresion V56.
- Tests historicos `qa_v47_day04.mjs`, `qa_v49_day05.mjs`, `qa_v51_prd_day05.mjs`, `qa_v52_day06.mjs`, `qa_v53_prd_day06.mjs`, `qa_v54_day07.mjs` y `qa_v55_prd_day07.mjs`: ajustan exclusivamente las comparaciones historicas de checksums para exceptuar el nuevo Dia 08; las verificaciones de contenido ya aprobado se mantienen.

## Pruebas ejecutadas (copia local)

- `node scripts/qa_v56_day08.mjs`: **140 comprobaciones PASS**.
- `node scripts/qa_v56_day08.mjs --release`: **146 comprobaciones PASS**.
- Regresiones funcionales anteriores V44, V45, V47, V49, V49 interactions, V50, V52, V54: PASS.
- Controles de publicacion PRD anteriores V48, V51, V53, V55 en construccion local parcial: PASS.
- Build local `test --drafts`: PASS. El paquete TEST conserva el Dia 08 en BORRADOR bajo la marca `mistera-test-drafts`.
- Build local `prd`: PASS. Contiene solo Dias 01-07, omite los JS/CSS del Dia 08 y no contiene el borrador. **No es un despliegue real ni una compilacion completa de todo el repositorio**: el sandbox de validacion tiene solo la seleccion de recursos sincronizados.
- Prueba visual aislada con Chromium/Playwright: **18 verificaciones PASS**, resoluciones 320x568, 390x844 y 1280x800, con los textos visibles y sin desbordamiento horizontal.
- Verificacion por SHA de los 24 registros de calendario que no son Dia 08 y reversion exacta de todos los cambios de integracion al codigo V55: PASS.
- Ninguna prueba hizo escrituras en D1, GitHub o Cloudflare.

## Publicacion

- Source: `Mistera_App/MISTERA_Codigo` en OneDrive.
- TEST Worker: `mistera-staging`; D1: `mistera-test-progress`. Para desplegar con contenido de borradores: `export NODE_USE_SYSTEM_CA=1; export MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO; bash scripts/deploy_test.sh --drafts` desde Git Bash autenticado y rama `test`. El script solicita `TEST` y exige barrera PIN activa.
- PRD: `mistera-prd` y su D1 estan fuera del alcance de V56. `main` y `scripts/published-history.json` permanecen sin modificaciones.
- La prueba de seguridad postdeploy, la compilacion del proyecto completo sincronizado y la inspeccion en TEST real deben realizarse desde el equipo del propietario. No afirmar la publicacion hasta que Wrangler la confirme.
