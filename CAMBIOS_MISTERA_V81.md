# MISTERA V81 - Promocion aprobada del Dia 18 a PRD

**Aprobacion:** el usuario confirmo que el Dia 18 funciona correctamente en TEST y autorizo pasarlo a PRD el 15/12/2026.

## Alcance exacto

- Se marca como `PUBLICADO` **solo** el Dia 18 en `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`. Su contenido y el modulo `public/mistera-day18.js` permanecen byte por byte identicos a V80.
- La fecha `2026-12-18T00:00:00-05:00` (America/Lima) no cambia. PRD no permite simular fechas.
- La casa 18, el enrutador y el store reconocen el registro `PUBLICADO` desde la semilla aprobada, incluso en navegadores con catalogos locales o sincronizacion de nube antiguos. Solo se actualizan **datos editoriales del Dia 18**; nunca se reinicia progreso ni se modifica el resto del calendario.
- Los cuatro parametros de cache `day18=81` y el script `mistera-day18.js?v=81` activan exclusivamente la nueva version; no se cambian versiones de los dias 01-17.
- No se ha modificado ningun texto, JS, CSS, imagen, audio o progreso de los Dias 01-17. Los Dias 19-25 continuan siendo borradores inaccesibles en el paquete PRD. No se incluye el contenido ni la identidad del regalo fisico.
- `build_worker_release.mjs` conserva una proteccion fail-closed: si 18 no esta aprobado, elimina modulo, referencias y rutas privadas del paquete publico, sin modificar los fuentes.

## QA local sobre copia aislada de OneDrive

- `bash scripts/ci_build_prd.sh`: **PASS** con 18 publicados, 7 borradores saneados, sin cambios de D1.
- `node scripts/qa_v81_prd_day18.mjs --verify-prd-build`: **267 PASS**. Prueba recorrido real casa -> bienvenida -> acertijo -> 0/1/2 pistas -> carta final, 5 recuperaciones, catalogos locales desactualizados, fechas, cache, y proteccion de 19-25.
- `node scripts/qa_v79_prd_day17.mjs --verify-prd-build`: **328 PASS**.
- `node scripts/qa_v77_prd_day16.mjs --verify-prd-build`: **359 PASS**, verificando los nueve WebP originales del Dia 15.
- `node scripts/qa_v77_day16_live_path.mjs --verify-prd-build`: **54 PASS**.
- `node scripts/qa_v49_interactions.mjs` y `node scripts/qa_v50_day05_layout.mjs`: PASS.
- `node scripts/qa_v81_sync.mjs`: **17 hashes SHA-256** de codigo y seguridad verificados.
- Compilaciones locales TEST publico y TEST privado: PASS con su suite V81.
- Prueba negativa independiente: al cambiar temporalmente Dia 18 a `BORRADOR` **solo en un clon aislado**, el paquete PRD omitio correctamente modulo, acertijo, pistas y toda la experiencia del Dia 18.
- Estas pruebas son de construccion local, no verifican por si solas el Cloudflare remoto ni la UI de un movil real. Ningun archivo de medias del Dia 15 fue modificado en SharePoint.

## Reglas de publicacion (pendiente en el equipo autenticado)

1. Desde la rama `test` y con OneDrive sincronizado, ejecutar `node scripts/qa_v81_sync.mjs` y `bash scripts/ci_build_prd.sh`. El historial `scripts/published-history.json` debe contener 01-17 **antes** de la publicacion.
2. Ejecutar `bash scripts/deploy_prd.sh` y confirmar `PUBLICAR-PRD`. El script llama al Worker `mistera-prd`, D1 existente (sin limpiar ni migrar) y anade el Dia 18 al historial **solo si Wrangler confirma el despliegue**.
3. Volver a ejecutar `node scripts/qa_prd_private_gate_v38.mjs` (11/11), anotar el despliegue de Wrangler y comprobar `scripts/published-history.json` 01-18.
4. Revisar el `git diff`, crear un commit **solo** con los archivos aprobados en `test`, hacer `git push origin test`, abrir el Pull Request `main <- test` en https://github.com/Be10/mistera-app/compare/main...test?expand=1, verificar GitHub Actions y hacer merge solo si el diff no contiene material ajeno. Revisar el despliegue automatico de Cloudflare y repetir las 11 pruebas.
5. **No declarar PRD cerrado** hasta comprobar la ejecucion Wrangler, la barrera privada 11/11 y la rama `main` actualizada. No introducir nuevos secretos en GitHub, no modificar D1 ni la identidad del historial.

**Estado del trabajo aqui:** fuentes de promocion V81 preparados y QA local satisfactorio. No se ha ejecutado Wrangler remoto ni push/merge GitHub desde esta sesion.
