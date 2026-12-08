# MISTERA V57 - Promocion aprobada del Dia 08 a PRD

## Alcance

- Solicitud expresa del usuario: promover el Dia 08 de MISTERA, version V56, a PRD.
- Unica alteracion editorial en el Dia 08: `publicationStatus` pasa de `BORRADOR` a `PUBLICADO` y se actualiza su nota editorial interna de aprobacion. La fecha `2026-12-08T00:00:00-05:00` sigue intacta.
- Conservados exactamente el modulo JS y CSS del Dia 08, sus textos, 2 pistas opcionales, botones, animaciones, persistencia y ausencia de spoilers.
- Sin cambios de contenido en los otros 24 dias. Dias 01-08 aprobados; Dias 09-25 privados.
- Sin cambios en archivos `wrangler.*`, secretos, D1, progreso del usuario, scripts de despliegue, Worker ni entorno TEST.

## Archivos de origen preparados para sincronizacion

- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: autorizacion de publicacion exclusivamente del Dia 08.
- `scripts/ci_build_prd.sh`: ejecuta tambien las pruebas de comportamiento V56 en modo release y la nueva prueba V57.
- `scripts/qa_v47_day04.mjs`, `scripts/qa_v48_prd_day04.mjs`, `scripts/qa_v49_day05.mjs`, `scripts/qa_v51_prd_day05.mjs`, `scripts/qa_v52_day06.mjs`, `scripts/qa_v53_prd_day06.mjs`, `scripts/qa_v54_day07.mjs`, `scripts/qa_v55_prd_day07.mjs`, `scripts/qa_v56_day08.mjs`: actualizaciones exclusivamente de expectativas de publicacion e indices de los dias aun ocultos, sin desactivar comprobaciones de sus experiencias.
- `scripts/qa_v57_prd_day08.mjs`: comprobacion nueva de autorizacion, integridad de codigo, calendario, privacidad, PIN, D1, paquete final y progreso previo.
- `CAMBIOS_MISTERA_V57.md`: este registro.

Los archivos `public/mistera-day08.js` y `.css`, asi como todos los modulos de los Dias 01-07, son identicos a V56.

## Validaciones locales ejecutadas

- `node scripts/qa_v57_prd_day08.mjs --preflight`: **44 verificaciones PASS**.
- `bash scripts/ci_build_prd.sh`: **PASS** completo en la copia local parcial, incluye 167 comprobaciones V56 y 106 comprobaciones V57.
- `node scripts/build_worker_release.mjs test`: **PASS** de aislamiento estandar (sin borradores).
- Paquete PRD de prueba: exactamente Dias 01-08 `PUBLICADO`; Dias 09-25 sin contenido ni medios.
- PRD muestra Dia 08 con el codigo, textos, pistas y estilos originales, sin incluir editor ni controles de prueba.
- PRD mantiene la barrera PIN, los tres secretos requeridos y la identificacion D1 original.
- Progreso anterior simulado de Dias 01, 02, 04, 06, 07 y 08 conservado tras actualizar el calendario en un dispositivo con datos locales antiguos.
- **Limitacion**: la copia de validacion utiliza un subconjunto de los archivos multimedia completos del repositorio. Los builds fueron locales, no de Cloudflare y no equivalen a un despliegue real ni a QA visual en PRD.

## Publicacion real pendiente

- Los cambios se guardan en OneDrive/SharePoint para sincronizar a la rama local `test`.
- La operacion de `wrangler deploy` requiere la terminal Git Bash con la sesion autorizada del propietario.
- Ejecutar `bash scripts/deploy_prd.sh` solo desde el repositorio canonico sincronizado; al confirmar `PUBLICAR-PRD` se compila, se valida, se despliega y solo tras exito se ejecuta `scripts/record_publication.mjs`.
- **El archivo `scripts/published-history.json` debe permanecer en `[1,2,3,4,5,6,7]` hasta que Wrangler confirme el despliegue PRD**; solo entonces debe registrar `[1,2,3,4,5,6,7,8]`.
- Tras desplegar: verificar `node scripts/qa_prd_private_gate_v38.mjs` (11/11 esperado), historial y acceso autenticado a la casa 08 tras el 8 de diciembre a las 00:00 hora de Peru.
- Sincronizar cambios aprobados desde `test` a `main` mediante commit, push y PR revisado, confirmando CI/CD.

**Estado actual de este reporte:** implementacion PRD preparada, validada localmente. No afirmar que Cloudflare PRD se ha actualizado hasta recibir confirmacion del despliegue.
