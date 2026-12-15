# MISTERA V77 — Publicación aprobada del Día 16 en PRD

**Estado de preparación:** contenido aprobado por el usuario, probado en compilaciones locales TEST y PRD; despliegue real de Cloudflare pendiente de ejecutar en el equipo autenticado del usuario. No se modificó PRD ni D1 desde esta preparación.

## Único cambio editorial

- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: Día 16 cambia exclusivamente a `publicationStatus: "PUBLICADO"` y se actualiza `editorNotes` de ese día. El texto exacto del acertijo, ambas pistas, la carta final, los botones y la fecha de apertura `2026-12-16T00:00:00-05:00` no cambian.
- Los registros de los Días 01–15 y 17–25 permanecen idénticos; no se modifican las ilustraciones, música, módulos ni estilos de ningún día. Los borradores 17–25 siguen privados.

## Protección contra el fallo anterior

- `public/app.js`: el Día 16 publicado también se reconoce por el catálogo de publicación de la versión instalada, aun cuando el navegador conserve un Día 16 borrador obsoleto. Sigue respetando la fecha de apertura.
- `public/surprises-experience.js`: la experiencia Día 16 publicada se representa con el catálogo aprobado de esa versión, no con datos antiguos del navegador ni con un refresco de catálogo asíncrono. Las demás experiencias conservan la ruta original.
- `public/surprises-store.js`: migración editorial estrictamente limitada al Día 16 de destinatarios, sin alterar progreso, D1 ni otros regalos; los borradores de TEST mantienen su aislamiento.
- `public/index.html`: solo los seis enlaces de la publicación Día 16 reciben claves de caché V77 (JS, CSS y cuatro módulos compartidos); claves de días anteriores intactas.
- Los scripts de CI TEST y PRD ejecutan los nuevos QA de publicación; las pruebas históricas de V74–V76 se conservan en SharePoint para auditoría, pero no bloquean una publicación expresamente aprobada.

## Validaciones realizadas antes del guardado

- `bash scripts/ci_build_prd.sh`: PASS, 363 comprobaciones de regresión con textos exactos + 54 comprobaciones de integración real y datos antiguos del navegador.
- `bash scripts/ci_build_test.sh` pública: PASS, 361 + 52 comprobaciones de empaquetado (además de las suites antiguas de privacidad y días publicados).
- Build `test --drafts` con PIN verificado: PASS, 334 + 45 comprobaciones (según prueba de migración vigente).
- Se simuló `node scripts/record_publication.mjs`: historial 01–16 y repetición de CI PRD PASS; después se restauró el historial previo de 01–15. El historial definitivo solo se registra **después de Wrangler PRD**.
- Comparación binaria de builds PRD V76 frente a V77: solo 6 archivos modificados (`app.js`, `surprises-experience.js`, `surprises-store.js`, `index.html`, `content/sorpresas-2026.json`, `data/sorpresas-2026.js`) y 2 módulos nuevos del Día 16. Cero eliminaciones y todos los assets de los Días 01–15 byte a byte idénticos.
- Configuración PRD y UUID D1 exclusivo, bloqueo de pruebas, secretos y assets privados: protegidos por CI existente y sin cambios.

## Publicación segura desde Git Bash autenticado

1. Confirmar rama `test` y OneDrive sincronizado; ejecutar `node scripts/qa_v77_sync.mjs` (comprueba SHA256 de los archivos exactos del release), `node scripts/qa_v77_prd_day16.mjs`, `node scripts/qa_v77_day16_live_path.mjs`.
2. Ejecutar `bash scripts/deploy_prd.sh`. El script ejecuta `ci_build_prd.sh`, pide la frase exacta `PUBLICAR-PRD`, hace `wrangler deploy` al Worker **mistera-prd** y solo tras éxito actualiza `scripts/published-history.json` a 01–16.
3. Comprobar que el historial es 01–16 y que `node scripts/qa_prd_private_gate_v38.mjs` sigue validando la puerta de PIN sin escribir progreso.
4. Tras confirmar publicación, guardar estos cambios y el historial en GitHub `test` y promover el commit a `main` usando el flujo habitual. El merge debe incluir ambos QA y las dependencias exigidas por CI.
5. La sorpresa del Día 16 solo se desbloqueará el **16 de diciembre de 2026, 00:00 (America/Lima)**. No activar simulación en PRD ni alterar D1.
