# MISTERA V58 - Dia 09 (9 de diciembre de 2026)

## Alcance aprobado

Solo se implementa la sorpresa del Dia 09: carta de bienvenida con cinco estrellitas doradas sutiles, indicacion del arbolito, confirmacion manual del hallazgo y carta final. No se agregan pistas, minijuegos, fotos, audio, videos ni nombres del objeto fisico. Todos los textos, sus emojis, puntuacion y negritas son los indicados por el usuario.

**Estado editorial:** Dia 09 = `BORRADOR`, disponible para probar exclusivamente en TEST protegido. Dias 01-08 = `PUBLICADO`. Dias 10-25 = `BORRADOR`.

## Nuevos archivos

- `public/mistera-day09.js` - modulo independiente, tres etapas y recibos de progreso `d09-*`.
- `public/mistera-day09.css` - estilos exclusivos, estrellitas delicadas solo en la primera tarjeta, responsive y movimiento reducido.
- `scripts/qa_v58_day09.mjs` - tests del contenido, interaccion, persistencia, preservacion y aislamiento de PRD.
- `CAMBIOS_MISTERA_V58.md` - este documento.

## Integracion minima en archivos existentes

- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: reemplazado solamente el borrador anterior del Dia 09, eliminando cualquier referencia al objeto anterior.
- `public/index.html`: registro de JS/CSS y cache busting exclusivo del Dia 09.
- `public/app.js` y `public/surprises-experience.js`: habilitacion y montaje privado de TEST, sin alterar la implementacion de los otros dias.
- `public/surprises-store.js`: migracion una sola vez del borrador local del Dia 09, sin borrar progreso de otros dias.
- `scripts/build_worker_release.mjs`: exclusion estricta del modulo y CSS del Dia 09 en PRD mientras siga `BORRADOR`.
- `scripts/ci_build_test.sh`: agrega la prueba V58 sin desactivar ningun control previo.
- `scripts/qa_v47_day04.mjs`, `qa_v49_day05.mjs`, `qa_v51_prd_day05.mjs`, `qa_v52_day06.mjs`, `qa_v53_prd_day06.mjs`, `qa_v54_day07.mjs`, `qa_v55_prd_day07.mjs`, `qa_v56_day08.mjs`, `qa_v57_prd_day08.mjs`: actualizadas solo las huellas de integridad para reconocer el nuevo Dia 09 sin perder la comprobacion estricta de los otros dias.

## Pruebas reales ejecutadas en la copia local

- `bash scripts/ci_build_prd.sh`: PASS. La compilacion de PRD incluye exclusivamente los dias 01-08 y conserva el PIN, Worker-first y D1 original. No hubo escrituras externas.
- `bash scripts/ci_build_test.sh`: PASS en modo publico, con pruebas de PIN en entorno simulado, regresiones y prueba V58.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: PASS. Construye el paquete de borradores protegido, sin desplegarlo.
- `node scripts/qa_v58_day09.mjs --release`: 105 comprobaciones PASS (incluida privacidad de PRD).
- `node scripts/qa_v58_day09.mjs --test-drafts`: 91 comprobaciones PASS.
- Chromium/Playwright: 13 comprobaciones PASS en 320x568, 390x844, 1280x800 y movimiento reducido. Capturas disponibles en la copia local, no forman parte del proyecto publicado.
- Hashes SHA-256: los 24 registros editoriales ajenos al Dia 09 permanecen iguales; los JS/CSS originales de los dias anteriores no se alteraron.

## Despliegue

**Cloudflare TEST:** NO desplegado desde esta sesion; requiere Git Bash con credenciales del propietario. Comprobar que OneDrive sincronizo, rama `test` y luego ejecutar:

```bash
export NODE_USE_SYSTEM_CA=1
export MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO
node scripts/qa_v58_day09.mjs
bash scripts/deploy_test.sh --drafts
node scripts/qa_test_private_gate_v41.mjs
```

Confirmar `TEST` cuando lo solicite el script. Despues revisar la experiencia de la casa 09 en movil y escritorio.

**Cloudflare PRD / main / D1 / secretos / progreso:** no modificados, no desplegados, no probados sobre datos personales reales.
