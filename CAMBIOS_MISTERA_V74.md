# MISTERA V74 — Día 16, solo TEST

## Alcance y control de cambios

- Reemplaza exclusivamente la entrada editorial del Día 16, originalmente un rompecabezas de cine, por el **acertijo de búsqueda física** aprobado. Se conserva `BORRADOR` hasta aprobación expresa para PRD.
- Textos, puntuación, emojis, saltos de línea, botones, pista 1, pista 2 y carta final: **exactamente los aprobados por el usuario**. Nunca se identifica el objeto del regalo.
- Los registros de los Días **01–15 y 17–25 permanecen idénticos**. No se modificaron sus módulos JS/CSS, la villa, sus assets ni el progreso existente.
- Se reutiliza y aísla el diseño del Día 14: tarjetas, botones, transiciones y pistas progresivas con dos revelaciones opcionales.
- Persistencia: claves `d16-*` en `MisteraSurprises` y migración única exclusivamente en TEST con PIN, conservando las claves y el progreso de los demás días.
- El Día 16 se desbloqueará en su fecha habitual (`2026-12-16T00:00:00-05:00` America/Lima), con simulación permitida solamente en TEST.
- PRD no se despliega ni se modifica por este cambio; el builder de paquetes públicos elimina del paquete el módulo y toda referencia al Día 16 no aprobado, incluyendo el contenido de sus pistas.

## Archivos editados (integraciones puntuales, sin refactorizaciones)

1. `public/content/sorpresas-2026.json` — solo registro del Día 16.
2. `public/data/sorpresas-2026.js` — reflejo exacto del catálogo actualizado.
3. `public/index.html` — carga Day16 CSS/JS y tres cache-busters exclusivos `day16=74`.
4. `public/surprises-store.js` — migración Day16 exclusiva del TEST protegido.
5. `public/surprises-experience.js` — ruta Day16 y limpieza del módulo al cerrar.
6. `scripts/build_worker_release.mjs` — exclusión del módulo y datos Day16 en los paquetes públicos.
7. `scripts/ci_build_test.sh` y `scripts/ci_build_prd.sh` — actualización del verificador de regresión V74; sin tocar la configuración de PRD.

## Archivos nuevos

- `public/mistera-day16.js` — flujo y progreso del Día 16.
- `public/mistera-day16.css` — estilos únicamente del Día 16.
- `scripts/qa_v74_day16.mjs` — regresión de V73 preservada más pruebas del Día 16.
- `CAMBIOS_MISTERA_V74.md`.

## Pruebas realizadas antes de sincronizar

- `node scripts/qa_v74_day16.mjs` — **318 PASS**.
- `bash scripts/ci_build_test.sh` — **PASS**, paquete TEST público saneado; **382 verificaciones V74 PASS**.
- `bash scripts/ci_build_prd.sh` — **PASS**, paquete PRD saneado; **384 verificaciones V74 PASS** (solo compilación local; sin despliegue remoto).
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts` + QA — **333 verificaciones V74 PASS**; Día 16 presente exclusivamente en TEST protegido.
- Cuatro medidas de pantalla en Chromium (393x852, 360x760, 412x915, 1366x900) — bienvenida, acertijo, una pista, dos pistas y final **PASS**, sin desplazamiento horizontal ni recortes.
- Protección: no hay archivos ni referencias al Día 16 en la compilación pública (ni textos, pistas, ni claves del módulo); los Días 01–15 siguen publicados.

## Pendiente para finalizar TEST

Debe ejecutarse `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO bash scripts/deploy_test.sh --drafts` desde el Git Bash del usuario, que dispone del acceso autorizado a Wrangler y Cloudflare. El script exige la confirmación `TEST`, las pruebas privadas de seguridad del Worker y nunca toca PRD. Verificar visualmente el Día 16 en MISTERA TEST tras el despliegue.

**No realizar push a `main` ni publicar PRD.**
