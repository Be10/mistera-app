# MISTERA V78 — Día 17, solo TEST privado

## Aprobación y alcance

- Textos y flujo exactos según la instrucción del usuario (15/12/2026).
- Solo el Día 17 del catálogo cambia: bienvenida de 4 párrafos, acertijo de 2 estrofas, 2 pistas acumulativas opcionales y carta final. No se representa ni revela la identidad de la sorpresa física.
- El día 17 sigue `BORRADOR` y se desbloquea el `2026-12-17T00:00:00-05:00` (America/Lima). Días 01–16 ya publicados; 18–25 permanecen borradores. `scripts/published-history.json` conserva 01–16.
- `public/mistera-day17.js` monta un componente exclusivo, reutiliza visualmente las clases/estilos del Día 16 (`mistera-day16.css`, SIN editarlo) y usa `MisteraSurprises.complete/getProgress` con claves `d17-*`. No hay imágenes, sonidos ni pantallas nuevas.
- Integración nueva de Día 17 en `app.js` y `surprises-experience.js`: exclusivamente `mistera-test-drafts` con módulo y `getSeed(17)` válido. NO depende de un registro antiguo del navegador ni de un refresco asíncrono del catálogo. `surprises-store.js` migra únicamente el registro editorial 17 en TEST privado sin tocar progresos.
- `public/index.html` añade el script del Día 17 (`v=78`) y claves `day17=78` a los cuatro JS compartidos, conservando todas las versiones de los días 01–16.
- `scripts/build_worker_release.mjs` retira por completo la lógica, textos y módulo del Día 17 de la compilación PRD y de TEST público, y elimina las claves `day17=78`.
- Las suites de CI incluyen la verificación end-to-end V78. El único ajuste a una prueba histórica es excluir el Día 17 del hash de borrador V77, ya que esa entrada se ha redefinido legítimamente. Las demás comprobaciones se preservan.

## Validaciones en entorno aislado

- Prueba real `openHouse(17)` → motor `MisteraExperience.show(17)` → módulo → progreso: 172 PASS en fuente; **209 PASS** en paquete privado.
- Reproducción con catálogo local desactualizado y actualización tardía de nube: PASS.
- Flujo directo sin pistas; con primera pista; con dos pistas; cierre; cinco estados persistidos; acceso bloqueado antes del 17/12; ausencia de acceso a borradores desde TEST público: PASS.
- Pruebas V77 del Día 16: 333 PASS en paquete privado, 363 PASS PRD; integración real V77: 45 PASS en privado, 54 PASS PRD.
- `bash scripts/ci_build_prd.sh`: PASS (con nuevo test V78).
- `bash scripts/ci_build_test.sh` público: PASS (con nuevo test V78).
- Compilación `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: PASS, pruebas V78 + V77.
- Comparación binaria de compilaciones V77 y V78, usando la misma base aislada: archivos del paquete **PRD idénticos** y archivos del paquete **TEST público idénticos**. En privado solo 6 recursos cambian y se incorpora el módulo del Día 17.
- Una prueba visual de Chromium headless no pudo completarse en el entorno aislado por un bloqueo del navegador; no se declara QA visual completado. La presentación reutiliza CSS responsive existente del Día 16.

## Archivos nuevos

- `public/mistera-day17.js` — módulo aislado con persistencia y componentes visuales reutilizados.
- `scripts/qa_v78_day17.mjs` — integración real y privacidad.
- `scripts/qa_v78_sync.mjs` — SHA-256 previo a despliegue para detectar OneDrive desactualizado.
- `CAMBIOS_MISTERA_V78.md` — este documento.

## Archivos modificados (únicamente integración 17)

- `public/content/sorpresas-2026.json`, `public/data/sorpresas-2026.js`.
- `public/index.html`, `public/app.js`, `public/surprises-experience.js`, `public/surprises-store.js`.
- `scripts/build_worker_release.mjs`, `scripts/ci_build_test.sh`, `scripts/ci_build_prd.sh`.
- `scripts/qa_v77_prd_day16.mjs` (hash de borrador futuro 17; ningún cambio al QA de Día 16).

## Despliegue y límites

1. Confirmar que `qa_v78_sync.mjs` valida los 12 archivos y la rama es `test`.
2. Ejecutar `node scripts/qa_v78_day17.mjs` y `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO bash scripts/deploy_test.sh --drafts` desde el Git Bash autenticado del usuario. Responder `TEST`.
3. Probar en `https://mistera-staging.mistera-app.workers.dev/?mistera-pruebas=1`, con el PIN, simulando el **24 de diciembre** y seleccionando la casa 17.
4. Nunca desplegar PRD ni alterar D1, progreso, el Worker de PRD o GitHub `main` durante esta revisión. La compilación aislada no equivale a una publicación remota.
