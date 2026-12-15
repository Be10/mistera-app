# MISTERA V76 — Reparación definitiva del renderizado privado del Día 16 en TEST

## Fallo real que V74 y V75 no cubrieron

La casa 16 podía superar `openHouse(16)` (tras la corrección V75) pero el motor `surprises-experience.js` seguía utilizando `MisteraSurprises.get(16)`: una copia editorial del navegador que podía estar desactualizada o ser reemplazada después por `mistera-cloud-sync` a través de `applyPublished`. Al ver un `BORRADOR` con identificador distinto de `secret-day16-v74`, el motor emitía literalmente «Esta casita todavía guarda su secreto. ✨». Los QA anteriores verificaban por separado la puerta y el módulo, pero **no verificaban el motor real con un catálogo desactualizado**.

Esta incidencia fue reproducida en una máquina virtual con V75 y una prueba que falla explícitamente: `FAIL V76 Day16 live path: Real app opens dialog with stale Day16 local data`.

## Corrección V76

- `public/app.js`: autoriza el Día 16 exclusivamente en el TEST con borradores privados mediante la **semilla compilada aprobada**, un módulo `MisteraDay16.mount` presente y `mistera-test-drafts`, sin depender del `record` local.
- `public/surprises-experience.js`: tanto el guardado editorial como el contenido mostrado para el Día 16 en TEST privado se resuelven desde `MisteraSurprises.getSeed(16)`, independientemente de que el navegador conserve un rompecabezas o un catálogo local antiguo, o se produzca una actualización asíncrona de catálogo. El resto de días continúan utilizando `MisteraSurprises.get(day)`.
- `public/index.html`: nuevas claves de caché `day16=76` de catálogo, store, router y app, además del módulo de Día 16 `v=76`. No se editó el código ni el CSS del módulo de Día 16, ni las referencias de otros días.
- `scripts/build_worker_release.mjs`: **retira completamente** estas excepciones privadas del código compilado para PRD o TEST público. El módulo Día 16 también se elimina, sus textos son redactados y los archivos de TEST privado nunca se exponen sin PIN.
- `scripts/qa_v76_day16_live_path.mjs`: prueba real de ejecución de `openHouse` → `MisteraExperience.show` → `MisteraDay16.mount` mediante VM DOM, con un registro local anticuado, dos pistas, carta final, persistencia, simulación de fecha, desbloqueo por fecha y exclusión PRD. Prueba con el contenido empaquetado de TEST protegido.
- CI de TEST y PRD obliga a ejecutar la nueva prueba; se ajustan los controles de claves de caché de V74/V75 sin reducir sus otras verificaciones.

## Validaciones

- `node scripts/qa_v76_day16_live_path.mjs` — 30 PASS en fuentes, con datos obsoletos; V75 falla por este mismo caso.
- `node scripts/qa_v74_day16.mjs` — 318 PASS; `node scripts/qa_v75_day16_gate.mjs` — 27 PASS.
- `bash scripts/ci_build_test.sh` — PASS; paquete TEST público saneado, V74 382, V75 33, V76 34 comprobaciones.
- `bash scripts/ci_build_prd.sh` — PASS; paquete PRD saneado, V74 384, V75 33, V76 34 comprobaciones.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts` — PASS; paquete TEST privado V74 333, V75 33, V76 35 comprobaciones.
- Días 01–15, sus JS/CSS, textos, ilustraciones, progreso, D1, claves, PIN y PRD remoto: sin modificaciones.

**Pendiente:** sincronizar los cambios de SharePoint a la carpeta local y ejecutar `bash scripts/deploy_test.sh --drafts` desde el Git Bash del usuario. La compilación y las pruebas son locales; no implican que el Worker remoto ya se haya actualizado. Confirmar la nueva versión de Wrangler y el recorrido real tras el despliegue. No publicar PRD ni hacer merge hasta aprobación del usuario.
