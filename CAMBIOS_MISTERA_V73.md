# MISTERA V73 - Dia 15 aprobado para PRD

## Alcance exclusivo
- Cambio de `publicationStatus` Dia15: BORRADOR a PUBLICADO en los 2 catalogos.
- Textos exactos, orden de 9 imagenes originales, carta y accesibilidad de V71/V72 intactos.
- Dia15 mantiene desbloqueo el 2026-12-15 00:00 America/Lima.
- Migracion acotada V73 de catalogo local de Day15 en dispositivos PRD antiguos; nunca modifica otros dias ni borra progreso.
- Se actualizan CI TEST/PRD para validar V73 y no usar pruebas historicas que asumian Dia15 privado.
- Nueva suite V73 valida bytes exactos V72, 9 pinturas, no titulos ni contadores, sobre cerrado, PRD/TEST, D1, historial y ausencia de futuros dias 16-25.
- V71 y V70 historicas conservadas sin modificarlas; no ejecutarlas como verificadores de estado actual.

## Archivos modificados (todos de fuente, no base de datos)
- public/content/sorpresas-2026.json
- public/data/sorpresas-2026.js
- public/surprises-store.js
- scripts/ci_build_test.sh
- scripts/ci_build_prd.sh

## Archivos nuevos
- scripts/qa_v73_prd_day15.mjs
- CAMBIOS_MISTERA_V73.md

## Seguridad
- PRD nunca incluye borradores ni assets dia 16-25.
- D1 no se modifica, el guard PIN y el certificado corporativo no cambian.
- `scripts/published-history.json` se actualiza SOLO tras deploy PRD exitoso por `record_publication.mjs`.
- La transferencia remota y GitHub PR deben ejecutarse desde Git Bash del usuario y verificarse con su salida.

## Evitar V71 antigua en OneDrive
- No confiar en timestamps ni en que OneDrive diga OK: V73 QA compara referencias de index, JSON+JS, texto y SHA-256 de archivos V72.
- Si un archivo remoto no ha llegado a local, el despliegue aborta antes de publicar sin hacer cambios; recuperar archivo con OneDrive Liberar espacio y revalidar.
