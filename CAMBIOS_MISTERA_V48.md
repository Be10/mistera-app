# MISTERA V48 — Día 04 aprobado para PRD

**Autorización:** el propietario confirmó visualmente el Día 04 en TEST y autorizó expresamente su publicación en PRD el 04/12/2026.

## Alcance exacto

- Únicamente el Día 04 cambia `publicationStatus` de `BORRADOR` a `PUBLICADO` en `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`. Se actualiza su nota editorial interna para dejar constancia de la autorización. **No cambian otros campos del Día 04 ni ningún otro día.**
- Se mantienen sin cambio `public/mistera-day04.js`, `public/mistera-day04.css`, `public/index.html`, `public/app.js`, `public/surprises-store.js`, `public/surprises-experience.js`, los módulos de los días 01–03, toda la villa, sonidos y la interfaz.
- Se adapta el resultado esperado de las pruebas `scripts/qa_v44_regression.mjs` y `scripts/qa_v47_day04.mjs` de acuerdo con la nueva autorización editorial.
- Se crea `scripts/qa_v48_prd_day04.mjs` y se añade a la barrera de `scripts/ci_build_prd.sh` junto a la prueba V47. `scripts/ci_build_test.sh` ahora ejecuta también la regresión V47 para TEST.
- **No se tocan configuraciones Wrangler, PIN, secretos, Worker ni D1. No se reinicia progreso.**
- Se conserva el historial publicado `[1,2,3]` hasta el despliegue correcto; `scripts/record_publication.mjs` lo actualizará a `[1,2,3,4]` cuando `bash scripts/deploy_prd.sh` termine satisfactoriamente.

## QA local completada

- `node scripts/qa_v44_regression.mjs` — PASS.
- `node scripts/qa_v45_day03.mjs` — PASS.
- `node scripts/qa_v47_day04.mjs` — PASS: 3 segundos, pistas en orden, persistencia, hallazgo inmediato, nota final y aislamiento del Día 02.
- `bash scripts/ci_build_prd.sh` — PASS, incluyendo `qa_v48_prd_day04.mjs`.
- `bash scripts/ci_build_test.sh` — PASS en entorno de prueba aislado, sin borrar ni escribir en D1.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts` — PASS.
- PRD contiene exactamente días **01–04 PUBLICADO** y **05–25 privados**, incorpora `mistera-day04.js/css` originales y excluye `editor`, `surprise-drafts.js`, `functions` y `db`.
- No se realizó una prueba visual real de PRD ni un despliegue en Cloudflare desde el entorno de desarrollo.

## Pase a PRD y cierre obligatorio en GitHub

Desde Git Bash autenticado y la rama `test`, después de sincronizar OneDrive:

```bash
export NODE_USE_SYSTEM_CA=1
node scripts/qa_v44_regression.mjs && \
node scripts/qa_v45_day03.mjs && \
node scripts/qa_v47_day04.mjs && \
bash scripts/ci_build_prd.sh && \
bash scripts/deploy_prd.sh && \
node scripts/qa_prd_private_gate_v38.mjs
```

Confirmar con `PUBLICAR-PRD` solo tras los PASS. Verificar la sorpresa 04 en PRD **sin marcar «Ya lo encontré» desde una sesión de prueba vinculada a la receptora**. Antes de cerrar el pase, confirmar que `scripts/published-history.json` contiene `[1,2,3,4]`, hacer commit y push a la rama `test`, fusionar por Pull Request `test` → `main`, revisar cualquier build PRD automático y repetir `node scripts/qa_prd_private_gate_v38.mjs`. No se considera cerrado el pase hasta que PRD y GitHub estén sincronizados.
