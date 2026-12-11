# MISTERA V65 — Promocion del Dia 12 a PRD

Fecha de preparacion: 10/12/2026 (America/Lima). Estado: codigo preparado y validado localmente; el despliegue remoto de Cloudflare requiere ejecucion autenticada desde Git Bash.

## Alcance autorizado

- Dia 12, **Un secretito para descubrir juntitos**: `publicationStatus` de `BORRADOR` a `PUBLICADO` y actualizacion de la nota editorial interna.
- Se mantiene `specialExperience: secret-day12-v64`, todos los textos, la introduccion, las dos pistas opcionales y acumulativas con saltos de linea, la confirmacion del regalo y la carta final.
- Modulos `public/mistera-day12.js` y `public/mistera-day12.css`: sin modificaciones byte a byte.
- Los otros 24 dias, todos sus modulos y el codigo compartido de la villa permanecen identicos a V64. Dias 13 a 25 permanecen privados.
- Configuraciones de Cloudflare, Worker, PIN, D1, secretos, comportamiento global y estado real de progreso: sin modificaciones.

## Archivos

Editados:
- `public/content/sorpresas-2026.json`: autorizacion editorial exclusivamente del Dia 12.
- `public/data/sorpresas-2026.js`: catalogo identico al JSON.
- `scripts/ci_build_prd.sh`: incorpora QA V64 con comprobacion explicita de la compilacion y auditoria PRD V65.
- Pruebas historicas `scripts/qa_v47_day04.mjs`, `qa_v48_prd_day04.mjs`, `qa_v49_day05.mjs`, `qa_v51_prd_day05.mjs`, `qa_v52_day06.mjs`, `qa_v53_prd_day06.mjs`, `qa_v54_day07.mjs`, `qa_v55_prd_day07.mjs`, `qa_v56_day08.mjs`, `qa_v57_prd_day08.mjs`, `qa_v58_day09.mjs`, `qa_v59_prd_day09.mjs`, `qa_v60_day10.mjs`, `qa_v61_prd_day10.mjs`, `qa_v62_day11.mjs`, `qa_v63_prd_day11.mjs`: expectativas del calendario publicado e integridad actualizadas, sin retirar controles originales.
- `scripts/qa_v64_day12.mjs`: reconoce el Dia 12 publicado y preserva la correccion V64 para **no leer compilaciones viejas** si no se activa explicitamente `--verify-prd-build` / `--verify-test-build`.

Nuevo:
- `scripts/qa_v65_prd_day12.mjs`: auditoria independiente de publicacion, recursos, confidencialidad, no regresion y persistencia de destinataria con datos simulados.

**No actualizar** `scripts/published-history.json` manualmente antes de la confirmacion real del despliegue: de momento registra 01-11.

## QA ejecutado localmente

- `bash scripts/ci_build_prd.sh`: **PASS**, PRD empaqueta los dias 01-12, mantiene 13-25 sanitizados y supera todas las regresiones historicas. V64: **141 PASS**. V65: **102 PASS**.
- `bash scripts/ci_build_test.sh`: **PASS** (TEST estandar). V64: **132 PASS**.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: **PASS**, compilacion privada TEST. `node scripts/qa_v64_day12.mjs --verify-test-build`: **135 PASS**.
- Simulacion LOCAL del historial posterior al despliegue (`01-12`), seguida de restauracion de `01-11`: V64, V59, V61, V63, V65 **PASS**.
- Comparacion de archivos y registros: solo el Dia 12 cambia en metadatos editoriales; JS/CSS V64 y configuraciones compartidas sin modificaciones.
- Cero llamadas de escritura externas y cero escrituras a D1.

## Publicacion efectiva en Cloudflare

Tras sincronizar OneDrive en Windows y verificar rama `test` y `git status --short`, ejecutar en Git Bash:

```bash
cd "$HOME/OneDrive - NTT DATA EMEAL/Mistera_App/MISTERA_Codigo"
export NODE_USE_SYSTEM_CA=1
bash scripts/deploy_prd.sh
```

Introducir `PUBLICAR-PRD` cuando se solicite. Despues:

```bash
node scripts/qa_prd_private_gate_v38.mjs
cat scripts/published-history.json
```

El resultado esperado es `11/11 PASS` y historial `1..12`. La publicacion Cloudflare y el estado del historial deben confirmarse mediante la salida real del comando; **esta preparacion por si sola no despliega PRD**.

Solo despues de confirmar la publicacion y auditar el diff, sincronizar en GitHub `test` y `main` mediante el procedimiento habitual, sin incluir archivos ajenos a V65.
