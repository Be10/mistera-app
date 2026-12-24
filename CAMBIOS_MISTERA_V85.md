# MISTERA V85 — Promocion aprobada Dia 24 a PRD

## Alcance
- El propietario aprobo expresamente la experiencia V84 del Dia 24 tras verla en TEST.
- Solo el Dia 24 cambia a `publicationStatus: PUBLICADO` y el historial acumula 01–24.
- Se mantienen literalmente el modulo JS/CSS, cinco escenas narrativas y textos del Dia 24 aprobados; conservan su SHA-256 de V84.
- Los registros de 01–23 y del Dia 25 se comparan contra la linea base V84; no se permite alterar otros dias.
- Se habilita el router PRD Day24 y la reparacion editorial de navegadores antiguos exclusivamente para el Dia 24, sin modificar recibos ni D1.
- Se actualizan las claves de cache Day24 a V85 sin cambiar las versiones de otras experiencias.
- El empaquetador incluye el Dia 24 cuando esta aprobado; si vuelve a borrador, lo elimina por completo en el escenario de construccion preventiva correspondiente (manteniendo siempre la proteccion del historial de dias publicados).
- El Dia 25 permanece BORRADOR, sin contenidos personales en el paquete de destinatario.

## Validaciones y seguridad
- Ejecutar `node scripts/qa_v85_sync.mjs` para validar hashes, catalogo, textos y separacion TEST/PRD.
- Ejecutar `bash scripts/ci_build_prd.sh` para compilar PRD y correr todas las regresiones de 16–24, incluyendo V85.
- Ejecutar `bash scripts/ci_build_test.sh` para comprobar que la rama de TEST sigue compilando. En TEST privado, usar las variables oficiales de proteccion PIN.
- Inspeccionar `.deploy/prd`: Dia 24 presente, editor ausente, Dia 25 oculto, sin nuevos secretos.
- Ni el compilador ni el procedimiento V85 ejecutan migraciones o escrituras en bases D1.

## Publicacion remota — requiere sesion autenticada
1. Dentro de `MISTERA_Codigo` en rama `test`, ejecutar las validaciones anteriores. Conservar otros cambios sin incluirlos accidentalmente en el commit.
2. Ejecutar `bash scripts/deploy_prd.sh` y confirmar literalmente `PUBLICAR-PRD` cuando las pruebas vuelvan a pasar. Verificar que el Worker de destino sea `mistera-prd` y no `mistera-staging`.
3. Ejecutar `node scripts/qa_prd_private_gate_v38.mjs` (11 rutas protegidas), verificar la casa 24 tras PIN y el progreso anterior desde el mismo dispositivo autorizado. No simular ni reiniciar PRD.
4. Preparar un commit de archivos aprobados en `test`; revisar el diff y ejecutar las pruebas de dependencias de Git. Hacer `git push origin test`.
5. Crear Pull Request `test` → `main` en `https://github.com/Be10/mistera-app/compare/main...test?expand=1`; revisar y completar merge. Verificar el posible segundo despliegue automatico de Cloudflare y repetir el test 11/11.

No borrar cookies/progreso, no resetear D1, no subir `.deploy`, no alterar secretos ni modificar el Dia 25.
La version NO se considera desplegada solo por la compilacion local o la sincronizacion de OneDrive.
