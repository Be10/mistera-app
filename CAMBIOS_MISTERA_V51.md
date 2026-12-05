# MISTERA V51 - Publicacion aprobada de Dia 05 en PRD

## Alcance estricto

- Se publica solamente la experiencia aprobada del Dia 05 (video, tarjeta reversible, foto de boda, carta con gatito y almuerzo V50).
- Los dias 01-04 mantienen integramente su contenido, modulos, estilos, recursos, animaciones, estados y datos.
- Los dias 06-25 permanecen cerrados, sin sus medios ni contenido editorial en PRD.
- No hay cambios en las aplicaciones JS/CSS del Dia 05 ni de otros dias, ni en la villa, D1, PIN, secretos, audio, Worker o configuracion Cloudflare.
- El progreso de la destinataria no se reinicia ni se escribe durante las pruebas; `deploy_prd.sh` conserva D1.

## Archivos modificados para la autorizacion

1. `public/content/sorpresas-2026.json`: solo status y nota editorial del Dia 05.
2. `public/data/sorpresas-2026.js`: misma modificacion, solo Dia 05.
3. `scripts/qa_v47_day04.mjs`: adapta la expectativa de publicacion sin cambiar las pruebas del Dia 04.
4. `scripts/qa_v48_prd_day04.mjs`: mantiene las comprobaciones del Dia 04, confirma los dias 01-05 y bloquea 06-25.
5. `scripts/qa_v49_day05.mjs`: integridad de contenido y recursos originales, ahora compatible con publicacion.
6. `scripts/qa_v44_regression.mjs`: mensaje final de estado, sin cambiar su logica.
7. `scripts/ci_build_prd.sh`: incorpora pruebas funcionales V49/V50 y barrera V51.
8. `scripts/ci_build_test.sh`: incorpora el control de diseno V50.
9. Nuevo `scripts/qa_v51_prd_day05.mjs`: verifica contenido exacto del Dia 05, seis medios sin alterar, JS/CSS V50 identicos, 01-05 publicados, 06-25 privados, secretos, PIN, D1 y continuidad de progreso tras refresh del calendario.

`public/index.html`, `app.js`, `surprises-store.js`, `surprises-experience.js`, JS/CSS de los dias 01-05, y todos los archivos multimedia no cambian.

## Procedimiento de despliegue

Los scripts `bash scripts/ci_build_prd.sh` y `bash scripts/deploy_prd.sh` deben terminar con PASS antes de registrar el despliegue. `deploy_prd.sh` pide la confirmacion `PUBLICAR-PRD` y, solo tras exito de Wrangler, agrega el Dia 05 a `scripts/published-history.json` sin tocar D1.

Ejecutar despues `node scripts/qa_prd_private_gate_v38.mjs` (11/11 solo lectura). Sincronizar los cambios y `published-history.json` mediante commit en `test`, push, PR `test -> main`, comprobar Checks y merge, y comprobar de nuevo PRD y `origin/main`. Los builds automaticos que se disparen deben terminar bien.

No hacer un reinicio de progreso, purga D1, rotacion de secretos ni pruebas que abran la casita en la sesion real de la destinataria.
