# MISTERA V41 - Acceso TEST solo por PIN

## Solicitud aprobada

Usar en TEST la misma experiencia visual y el mismo PIN de acceso de seis digitos que PRD, sin Cloudflare Access como segunda autenticacion. Mantener los Secret, las sesiones y la D1 totalmente independientes de PRD. No publicar en PRD.

## Codigo modificado en OneDrive

1. `wrangler.test.jsonc`: `MISTERA_AUTH_REQUIRED=1`, tres Secret obligatorios y `preview_urls=false`, conservando D1 TEST y `run_worker_first=true`.
2. `worker/private-access.js`: comentario aclaratorio de proteccion independiente. No cambia el algoritmo de PIN ni las cookies.
3. `scripts/ci_build_test.sh`: exige el PIN en todo build; para borradores requiere attestation y verificacion anonima real en TEST.
4. `scripts/build_worker_release.mjs`: reemplaza la dependencia del antiguo marcador Access para borradores por el PIN obligatorio, tres Secret y attestation `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO`.
5. `scripts/qa_test_auth_v41.mjs`: prueba local con secretos ficticios de bloqueo, cookies, intentos y D1 independiente.
6. `scripts/qa_test_private_gate_v41.mjs`: 13 GET anonimos, sin PIN ni cookie; detecta 302 Access, recursos expuestos y fallos.
7. `README.md` y `GUIA_TEST_PIN_V41.md`: procedimiento de activacion y retirada controlada de Access en TEST.

## Validaciones locales

- `node scripts/qa_test_auth_v41.mjs`: aprobado (harness aislado, sin Cloudflare real).
- `node scripts/qa_v39_pin.mjs`: aprobado.
- `node --check` en scripts modificados: aprobado.
- Se necesita validar `bash scripts/ci_build_test.sh` en el proyecto real y realizar el despliegue desde Git Bash en el equipo del propietario.

## Estado operacional

NO se ha configurado el PIN ni los Secret en Cloudflare desde ChatGPT. NO se ha quitado la politica Access todavia. NO se ha publicado ningun Worker en esta sesion. Los tres Secret deben introducirse directamente en el Dashboard; el PIN no figura en los archivos. PRD V40 y su D1 quedan intactos.

## Bloqueante antes de quitar Access

Con Access todavia activo, comprobar la pantalla PIN, `GET /api/auth` con `required:true`, `authenticated:false`, y `GET /assets/aldea-base.png` denegado con 401 sin cookie MISTERA. Despues quitar Access SOLO de TEST, ejecutar el probe anonimo 13/13, y RESTABLECER Access si el probe falla.
