# MISTERA V44 - correccion acotada de casas 01, 02 y sorpresa 03

Fecha: 2026-12-03. Entorno previsto para validacion: **TEST privado con borradores**.
**NO se ha desplegado en Cloudflare ni modificado D1. PRD permanece sin el dia 03.**

## Causas encontradas

1. El `public/index.html` guardado en SharePoint no enlazaba `mistera-day03.js` ni `mistera-day03.css`, aunque los recursos existian. El minijuego no podia montarse.
2. `openHouse(3)` bloqueaba `publicationStatus=BORRADOR` en el TEST normal, aun cuando el paquete se habia construido explicitamente con borradores privados. La experiencia solo aceptaba el parametro de pruebas.
3. Los registros de casas abiertas de TEST normal y TEST simulado usan claves locales diferentes. Los dias 01 y 02 podian verse apagados al cambiar de URL. La carga de capas SVG tampoco reintentaba si una peticion fallaba.
4. Un `localStorage` editorial antiguo podia prevalecer sobre el nuevo dia 03 cuando se usaba la URL simulada, porque el refresco de contenido se omite en esa modalidad.

## Cambios realizados en el codigo fuente

- `public/index.html`: restaura las referencias al juego (JS y CSS); versiona el JS actualizado (`?v=44`) para evitar una copia anterior del navegador.
- `scripts/build_worker_release.mjs`: marca de forma explicita SOLO el build `TEST --drafts` como `mistera-test-drafts`; PRD sigue descartando archivos y datos del dia 03 si el contenido permanece como borrador.
- `public/app.js`: reconoce la marca privada para abrir el dia 03 **sin query**, reconcilia exclusivamente luces de las casas 01 y 02 entre modalidades TEST, y comprueba/reintenta de forma limitada la descarga de capas iluminadas, sin tocar los PNG o la geometria.
- `public/surprises-experience.js`: permite mostrar el minijuego solo en `TEST --drafts`, o en contenido publicado. El resto de borradores sigue protegido.
- `public/surprises-store.js`: migra una sola vez el registro local antiguo del dia 03 al juego nuevo solo en TEST privado, sin sobrescribir ediciones posteriores ni modificar otros dias.
- `scripts/qa_v43_day03.mjs`: valida la experiencia del dia 03 usando la URL TEST normal.
- `scripts/qa_v44_regression.mjs`: prueba regresiones de aperturas, puertas, capas, migracion, privacidad y bloqueo de PRD sin red ni D1.
- `scripts/ci_build_test.sh`: detiene la construccion de TEST cuando falla la prueba V44.

## Pruebas locales

- `node scripts/qa_v43_day03.mjs`: PASS.
- `node scripts/qa_v44_regression.mjs`: PASS.
- `node scripts/build_worker_release.mjs test --drafts` en un proyecto aislado con D1 ficticia: PASS, incluye el juego.
- `node scripts/build_worker_release.mjs prd` en ese mismo proyecto: PASS, excluye el juego y los recursos del dia 03.
- Imagenes originales: dimensiones comprobadas; base 941x1671, recortes de casas 01/02 coinciden con sus rectangulos. Representacion de SVG lit/unlit comprobada en navegador local mediante contenido en memoria.

## Para publicar SOLO en TEST

Primero esperar a que OneDrive termine de sincronizar. Desde `Mistera_App/MISTERA_Codigo`:

```bash
export NODE_USE_SYSTEM_CA=1
node scripts/qa_v43_day03.mjs
node scripts/qa_v44_regression.mjs
node scripts/qa_test_private_gate_v41.mjs
export MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO
bash scripts/deploy_test.sh --drafts
```

Confirmar `TEST`. Verificar TEST **sin `?mistera-pruebas=1`**: volver a abrir casas 01/02 y comprobar luces; abrir casa 03 y terminar el minijuego, registrar vale, recargar y confirmar persistencia. Repetir `node scripts/qa_test_private_gate_v41.mjs` y `node scripts/qa_prd_private_gate_v38.mjs` (11/11 PRD).

**Avisos:** una ventana de incognito nueva no hereda aperturas del navegador normal; TEST y PRD no comparten progreso. No ejecutar `git push`, `git merge`, `deploy_prd.sh` ni cambios D1 como parte de esta correccion. El dia 03 permanece `BORRADOR` en PRD hasta aprobarlo por separado.
