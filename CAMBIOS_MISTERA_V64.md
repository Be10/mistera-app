# MISTERA V64 - Dia 12 (exclusivamente TEST)

## Alcance aprobado
- Dia 12, **Un secretito para descubrir juntitos** (12 de diciembre de 2026, America/Lima).
- Tres etapas con textos y negritas exactos: carta inicial; busqueda con dos pistas optativas; carta final al confirmar el hallazgo.
- Etiquetas exactas de botones y saltos de linea de las rimas preservados.
- Reapertura con progreso independiente por dia: bienvenida, busqueda, pistas 0/1/2, encontrado y final desbloqueado.
- Sin fotos, audio, video, minijuegos, pistas adicionales ni informacion sobre la identidad del regalo.

## Archivos nuevos
- `public/mistera-day12.js`: modulo independiente; replica de manera aislada el patron de dos pistas del Dia 08 sin cambiarlo.
- `public/mistera-day12.css`: estilos del dialogo limitados por `.m12-root`, fade-in, pistas y movimiento reducido.
- `scripts/qa_v64_day12.mjs`: auditoria reproducible de contenido, flujo, privacidad y preservacion.
- `CAMBIOS_MISTERA_V64.md`: este registro.

## Incorporaciones minimas
- `public/app.js`, `public/surprises-experience.js`: enrutamiento, montaje/desmontaje para Dia 12 exclusivamente en TEST protegido.
- `public/surprises-store.js`: migracion solo de la entrada editorial local del Dia 12 en TEST protegido, sin alterar progreso ni otros dias.
- `public/index.html`: enlaces JS/CSS del Dia 12 y claves de cache.
- `public/content/sorpresas-2026.json`, `public/data/sorpresas-2026.js`: solo Dia 12 reemplazado; estado `BORRADOR`.
- `scripts/build_worker_release.mjs`: elimina JS, CSS y textos del Dia 12 de PRD y TEST publico mientras no este aprobado.
- `scripts/ci_build_test.sh`: ejecuta la nueva bateria V64.
- Pruebas historicas V47 a V63: unicamente huellas de integridad y compatibilidad de la incorporacion V64, sin eliminar verificaciones de los dias previos.

## Verificaciones ejecutadas
- V64: **139 checks PASS**, incluyendo las dos pistas en orden, acumulacion, hallazgo sin pistas, cierre/reapertura, recibos incompletos, previsualizacion y aislamiento de estados.
- PRD (compilacion local): `bash scripts/ci_build_prd.sh` PASS. Publicados 01-11; Dia 12 y otros 13 dias privados. JS/CSS y textos del Dia 12 no incluidos; sin editor ni acceso de pruebas.
- TEST estandar (compilacion local): `bash scripts/ci_build_test.sh` PASS, incluidas regresiones.
- TEST privado: `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts` PASS. Contiene Dia 12 como borrador protegido.
- Revision visual local en Chromium: **18 verificaciones PASS** en 320x568, 390x844 y 1280x800, etapas, pistas y reapertura final.
- Comparacion local: los 24 registros restantes y los modulos originales 01-11 se conservaron intactos.
- No se accedio a bases de datos, progreso real, secretos, Cloudflare ni GitHub durante la implementacion.

## Despliegue
- Archivos sincronizables con OneDrive/SharePoint.
- **TEST Cloudflare: pendiente de desplegar desde Git Bash autenticado** usando `bash scripts/deploy_test.sh --drafts`.
- **PRD Cloudflare: no modificar ni desplegar.** Historial de publicados: 01-11; Dia 12 mantiene estado `BORRADOR`.
