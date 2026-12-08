# MISTERA V61 - Dia 10: promocion autorizada a PRD

## Alcance aprobado

- Promover exclusivamente el Dia 10, `secret-day10-v60`, de `BORRADOR` a `PUBLICADO`.
- Mantener `unlockAt = 2026-12-10T00:00:00-05:00` (America/Lima).
- Conservar los textos, rimas, tres pistas opcionales, botones, estrellas, animaciones y persistencia de V60.
- Conservar los Dias 01-09 y 11-25 sin alterar. El calendario de PRD debe publicar 01-10 y dejar 11-25 privados.
- No tocar D1, claves, progreso, Worker, ajustes de Cloudflare, recursos ni modulos JS/CSS existentes.

## Cambios guardables en OneDrive

Archivos editoriales modificados: `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`. Exactamente dos campos del registro del Dia 10 cambian: `publicationStatus` y `editorNotes` (nota privada).

Proceso de build actualizado: `scripts/ci_build_prd.sh`, con validaciones de la funcionalidad V60 y la aprobacion V61.

Pruebas historicas adaptadas unicamente para reconocer el Dia 10 aprobado, recalculando las huellas criptograficas que incluian este registro y manteniendo las verificaciones originales: `qa_v47_day04.mjs`, `qa_v48_prd_day04.mjs`, `qa_v49_day05.mjs`, `qa_v51_prd_day05.mjs`, `qa_v52_day06.mjs`, `qa_v53_prd_day06.mjs`, `qa_v54_day07.mjs`, `qa_v55_prd_day07.mjs`, `qa_v56_day08.mjs`, `qa_v57_prd_day08.mjs`, `qa_v58_day09.mjs`, `qa_v59_prd_day09.mjs`, `qa_v60_day10.mjs`.

Nuevo: `scripts/qa_v61_prd_day10.mjs`. Sin modificaciones a `scripts/ci_build_test.sh`, `scripts/deploy_worker.sh`, `scripts/record_publication.mjs`, `scripts/build_worker_release.mjs`, `public/app.js`, `public/index.html`, `public/surprises-experience.js`, `public/surprises-store.js`, ni archivos de los dias anteriores o Dia 10.

## Validaciones ejecutadas (copia local)

- Comparacion semantica de los 25 registros del calendario: solo dos campos de Dia 10 modificados. PASS.
- SHA-256 de JS/CSS anteriores y del Dia 10, archivos de configuracion, Worker y progreso: preservados. PASS.
- `node scripts/qa_v61_prd_day10.mjs --preflight`: 66 comprobaciones PASS.
- `bash scripts/ci_build_prd.sh`: PASS, incluidos 132 controles V60, 125 controles V61, regresiones 01-09, D1 y privacidad.
- `bash scripts/ci_build_test.sh`: PASS, sin desplegar ni tocar D1.
- Paquete local PRD: 66 archivos; dias 01-10 publicados; 11-25 privados, sin contenido ni recursos de futuros regalos. TEST/editor excluidos, PIN requerido y simulacion de fechas deshabilitada.
- La prueba V61 simula la actualizacion de un calendario anterior con progreso real y confirma que el progreso de los dias 01-10 permanece intacto.
- Las pruebas visuales originales del Dia 10 se aprobaron en V60; V61 no altera codigo de interfaz.

## Publicacion remota

SharePoint / OneDrive: guardar los archivos listados y verificar sus nuevas versiones. Esta operacion no despliega el Worker.

Cloudflare PRD: requiere el Git Bash autenticado del propietario. No se ha ejecutado Wrangler desde este entorno. El archivo `scripts/published-history.json` debe conservar 01-09 hasta el deploy real; el script de deploy lo actualiza a 01-10 solo tras la confirmacion de Wrangler.

## Comandos del propietario

```bash
cd "$HOME/OneDrive - NTT DATA EMEAL/Mistera_App/MISTERA_Codigo"
export NODE_USE_SYSTEM_CA=1
git branch --show-current
bash scripts/deploy_prd.sh
# Confirmar con PUBLICAR-PRD
node scripts/qa_prd_private_gate_v38.mjs
cat scripts/published-history.json
```

Resultado esperado: 11/11 PASS, historial 01-10; luego sincronizar a GitHub rama `test` y fusionar `test` a `main` con CI/CD exitoso. No hacer deploy directo sin comprobar la rama `test` y la sincronizacion de OneDrive.
