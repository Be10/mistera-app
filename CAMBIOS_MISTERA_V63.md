# MISTERA V63 — Día 11: promoción autorizada a PRD

## Alcance aprobado

- Promover exclusivamente el Día 11, experiencia `secret-day11-v62`, de `BORRADOR` a `PUBLICADO`.
- Fecha de desbloqueo invariable: **11/12/2026 a las 00:00 (America/Lima)**.
- Mantener exactamente las tres etapas: bienvenida, búsqueda junto a la mesita y carta final tras la confirmación; textos, emojis, negritas, botones, transiciones y progreso de V62 intactos.
- Conservar los días **01–10** exactamente como estaban, y los días **12–25** privados.
- No modificar ningún recurso de medios, módulo funcional JS/CSS, componente compartido, API, Worker, D1, secretos, PIN, cuenta ni progreso.

## Cambios previstos en OneDrive

En **`public/content/sorpresas-2026.json`** y **`public/data/sorpresas-2026.js`**, únicamente cambian dos valores en el registro del Día 11:

- `publicationStatus`: `BORRADOR` → `PUBLICADO`.
- `editorNotes`: solo nota editorial interna que registra la aprobación para PRD.

Nuevo archivo de QA: `scripts/qa_v63_prd_day11.mjs`.

Actualización mínima de `scripts/ci_build_prd.sh`: añadir la validación de V62 en la compilación PRD (`--release`) y la nueva auditoría V63.

Actualizadas únicamente las expectativas de publicación, huellas de registros y mensajes de las pruebas históricas existentes que incluyen el Día 11 en su cobertura: `qa_v47_day04.mjs`, `qa_v48_prd_day04.mjs`, `qa_v49_day05.mjs`, `qa_v51_prd_day05.mjs`, `qa_v52_day06.mjs`, `qa_v53_prd_day06.mjs`, `qa_v54_day07.mjs`, `qa_v55_prd_day07.mjs`, `qa_v56_day08.mjs`, `qa_v57_prd_day08.mjs`, `qa_v58_day09.mjs`, `qa_v59_prd_day09.mjs`, `qa_v60_day10.mjs`, `qa_v61_prd_day10.mjs`, `qa_v62_day11.mjs`. No se quitan pruebas funcionales ni de seguridad.

**Sin cambios** a `scripts/build_worker_release.mjs`, `scripts/ci_build_test.sh`, `scripts/deploy_worker.sh`, `scripts/record_publication.mjs`, `public/app.js`, `public/index.html`, `public/surprises-store.js`, `public/surprises-experience.js`, `public/mistera-day11.js`, `public/mistera-day11.css` ni otros módulos originales.

El archivo `scripts/published-history.json` debe permanecer en **01–10** hasta que Wrangler confirme el despliegue remoto. El script de publicación, que ya existe, añade entonces el Día 11.

## Auditoría y pruebas locales

- Comparación campo por campo: los otros 24 registros del calendario no cambian. El Día 11 cambia únicamente `publicationStatus` y `editorNotes`; su SHA-256 al revertir ambos valores coincide con la huella original de V62.
- Auditoría de los scripts y CSS de V62: hashes idénticos. No hay pistas, minijuegos, sonidos ni spoilers añadidos.
- Compilación `bash scripts/ci_build_prd.sh`: **PASS**, incluidos controles históricos V47–V61, **V62 (131 comprobaciones)** y **V63 (99 verificaciones)**.
- Compilación `bash scripts/ci_build_test.sh` estándar: **PASS**, sin cambios en D1 ni PRD.
- Simulación adicional del historial después de un despliegue correcto (01–11): **PASS** con la batería PRD completa; historial local original 01–10 restaurado.
- Paquete PRD local: solo días 01–11 autorizados, días 12–25 sanitizados, sin editor ni simulación de fechas, PIN Worker-first y D1 original conservados. Copia de pruebas reconstruida con los recursos necesarios para CI; no es el despliegue real.
- La revisión visual del Día 11 ya se completó en V62; la promoción V63 no modifica HTML, CSS o JS del comportamiento visual.
- Todas las pruebas anteriores fueron **locales, sin desplegar Cloudflare ni escribir en D1**.

## Despliegue remoto en PRD — Git Bash del propietario

La escritura de archivos en OneDrive **no publica el Worker**. Desde la carpeta sincronizada, con sesión autorizada de Cloudflare:

```bash
cd "$HOME/OneDrive - NTT DATA EMEAL/Mistera_App/MISTERA_Codigo"
export NODE_USE_SYSTEM_CA=1
git branch --show-current
bash scripts/deploy_prd.sh
# Cuando se solicite, escribir PUBLICAR-PRD
node scripts/qa_prd_private_gate_v38.mjs
cat scripts/published-history.json
```

Resultados esperados: **11/11 PASS**, días `[1,2,3,4,5,6,7,8,9,10,11]` y `wrangler` informando nuevo Worker `mistera-prd` con D1 exclusiva `mistera-prd`.

Luego revisar y registrar en Git la V62/V63 **sin añadir archivos ajenos**, `git push origin test`, fusionar `test → main` y verificar CI/despliegue automático PRD. Evitar un segundo despliegue no necesario y nunca reiniciar ni purgar D1.
