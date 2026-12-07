# MISTERA V54 — Día 07, implementación exclusiva en TEST

**Fecha de preparación:** 06/12/2026  
**Objetivo:** Casa del 07/12/2026, «Mi pollita 💝🐣» → buscar en la mesita → confirmar hallazgo → nota final.  
**Estado:** archivos preparados para TEST; **sin despliegue remoto por parte de ChatGPT**. PRD no se modifica.

## Alcance autorizado

- `public/mistera-day07.js` (nuevo): módulo independiente de tres etapas, reutiliza el guardado de `window.MisteraSurprises`, las tarjetas y los botones ya existentes; sin temporizadores, audio, imágenes, acertijos ni nuevos sistemas.
- `public/mistera-day07.css` (nuevo): tarjetas crema, fade-in, tamaños táctiles, responsive y movimiento reducido; selectores específicos del Día 07.
- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: **solo día 07** actualizado; `BORRADOR` conservado; día 07 aún no aprobado para PRD. Los días 01–06 y 08–25 permanecen idénticos.
- `public/index.html`: referencias de los nuevos archivos con `v=54` y sufijo de caché en los cuatro scripts dependientes.
- `public/app.js`, `public/surprises-experience.js`, `public/surprises-store.js`: únicamente las integraciones mínimas para Día 07 en TEST con PIN, su montaje y su migración local; no se alteran módulos de días anteriores ni datos D1.
- `scripts/build_worker_release.mjs`: excluye JS/CSS del Día 07 y sus metadatos privados de PRD y TEST sin borradores. Solo TEST con PIN y borradores lo incluye.
- `scripts/ci_build_test.sh`: añade la prueba V54 a las validaciones existentes.
- `scripts/qa_v47_day04.mjs`, `scripts/qa_v49_day05.mjs`, `scripts/qa_v51_prd_day05.mjs`, `scripts/qa_v52_day06.mjs`, `scripts/qa_v53_prd_day06.mjs`: ajustan únicamente las huellas históricas del Día 07, dejando protegidos todos los demás días; las pruebas V54 cubren la nueva definición editorial.
- `scripts/qa_v54_day07.mjs` (nuevo): validación independiente de flujo, textos, seguridad y persistencia.

## Verificaciones ejecutadas (copia de validación local, sin cambios externos)

- `node scripts/qa_v54_day07.mjs`: **72 verificaciones PASS**.
- `node scripts/qa_v54_day07.mjs --release`: **82 verificaciones PASS**, con compilaciones locales PRD y TEST-borradores.
- `node scripts/qa_v44_regression.mjs`: PASS (villa y días 01–03).
- `node scripts/qa_v45_day03.mjs`: PASS (carrusel, persistencia y vale).
- `node scripts/qa_v47_day04.mjs`: PASS.
- `node scripts/qa_v49_day05.mjs`: PASS.
- `node scripts/qa_v52_day06.mjs`: PASS (88 comprobaciones).
- `bash scripts/ci_build_prd.sh`: PASS en espejo local parcial; contenido publicado 01–06, Día 07 privado, controles V48/V49/V50/V51/V52/V53 aprobados. **La prueba no desplegó PRD.**
- `node scripts/build_worker_release.mjs test --drafts` con variable de verificación de PIN **en simulación local**: PASS, incluye Día 07 en copia de TEST protegido.
- Compilación normal de TEST sin borradores: PASS; Día 07 ausente del artefacto.
- Intento de captura visual con Chromium local: **no completado** debido a fallo/timeout del navegador. Queda pendiente validación visual en TEST y navegador real del usuario.
- No se han realizado cambios en D1, secretos, Workers, GitHub o PRD.

## Publicación real pendiente

La carpeta canónica es `Mistera_App/MISTERA_Codigo`, sincronizada mediante OneDrive. Desde Git Bash autenticado, después de confirmar `git status` y rama `test`:

```bash
cd "$HOME/OneDrive - NTT DATA EMEAL/Mistera_App/MISTERA_Codigo"
export NODE_USE_SYSTEM_CA=1
export MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO
node scripts/qa_v54_day07.mjs
bash scripts/deploy_test.sh --drafts
node scripts/qa_test_private_gate_v41.mjs
```

Esperar resultado real del despliegue antes de afirmar que la casa está disponible en TEST. Comprobar las tres etapas en el móvil y escritorio. Día 07 es **BORRADOR** y no se debe promocionar a PRD sin autorización explícita.

**GitHub:** no hay commit ni push ejecutado por ChatGPT. Cuando se apruebe TEST, registrar solo los archivos de V54 en `test`; no crear PR hacia `main` para este borrador.
