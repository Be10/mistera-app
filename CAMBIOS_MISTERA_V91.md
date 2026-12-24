# MISTERA V91 — Promoción autorizada del verdadero final (Día 25) a PRD

**Aprobación:** propietario, 24/12/2026. **Estado:** archivos preparados y sincronizados en OneDrive; el despliegue Cloudflare/GitHub requiere la sesión del propietario. **No atribuir un despliegue hasta comprobar Wrangler/GitHub y el PIN real.**

## Comportamiento aprobado

- El **árbol central (Día 25)** se desbloquea exactamente el **24/12/2026 a las 23:30:00 America/Lima**, sujeto a las 24 casas previas abiertas. A las 23:29:59 sigue bloqueado. No se habilita acceso de prueba en PRD.
- **Primera visita:** bienvenida → video personal H.264 completo → búsqueda → 0–3 pistas solo si se solicitan → confirmación «¡Lo encontré! 💝» → carta final. **Visitas posteriores:** muestran **primero el video**, incluso después del hallazgo, y permiten continuar si ya había terminado antes.
- **Fuegos artificiales:** comienzan **solo después de cerrar la carta final**, si el regalo físico fue marcado como encontrado; 60 segundos y una única celebración. Cerrar antes no dispara fuegos. Los sonidos respetan las preferencias del navegador.
- El encabezado **FELIZ NAVIDAD**, todos los textos, módulos, recursos y experiencias **01–24** se conservan. Sin cambiar D1, secretos, PIN, progreso ni TEST.

## Dependencia obligatoria: R2 PRIVADO DE PRD

- **TEST** ya usa `mistera-test-private-media`; **no se debe compartir ni reutilizar** para PRD.
- **PRD** debe tener un bucket independiente **`mistera-prd-private-media`**, sin dominio público ni r2.dev, enlazado con el binding `MISTERA_PRIVATE_MEDIA` de `wrangler.prd.jsonc`.
- El MP4 real **no está en GitHub ni `public/`**. Se toma de la carpeta privada de OneDrive **`../MISTERA_Media_Privada/video-reproduccion-h264.mp4`**.
- Se sube al objeto interno `day25/personal-finale.mp4` y se descarga de nuevo para verificar SHA-256 exacto: `9217e8cccf3084232e16a12ef14f2cf6293994e926891c0aca45d3d876691790`.
- El endpoint `/api/private/day25-video` exige sesión con PIN, horario real y **24 casas registradas en PRD D1**; responde a rangos para móviles. Cualquier requisito ausente deniega la entrega.
- **Nunca** subir el MP4 original o compatible a GitHub, a `public/`, a TEST de nuevo, a una URL pública ni a `.deploy`.

## Publicación segura — en este orden

1. En Git Bash, rama `test`, esperar sincronización OneDrive y ejecutar `node scripts/qa_v91_sync.mjs`, `node scripts/qa_v91_prd_day25.mjs`, `bash scripts/ci_build_prd.sh`. Todos deben pasar.
2. **Antes de actualizar `main` o desplegar PRD**, con la sesión Wrangler, ejecutar `export NODE_USE_SYSTEM_CA=1`, `export MISTERA_MEDIA_PRD_VERIFIED=MEDIA_PRD_APROBADA` y `bash scripts/prepare_day25_video_prd.sh`. Confirmar `VIDEO-PRD`. Si Wrangler pide cambiar el config al crear el bucket, responder **`n`** (ya está configurado). Revisar que **r2.dev esté desactivado y no haya dominios**, confirmar `R2-PRIVADO`. El script lee de vuelta el objeto y verifica SHA exacto. **Abortar si falla**.
3. Preparar `git add` **solo** de la versión aprobada V91 y de las dependencias necesarias, ejecutar `node scripts/qa_git_release_dependencies.mjs --staged`, `git diff --cached --check`, revisar lista de cambios, `git commit`, `git push origin test`. Revisar PR `test → main`, suites GitHub Actions y hacer merge. Si Cloudflare se despliega automáticamente desde `main`, el video privado ya debe estar preparado desde el paso 2.
4. `git switch main`, `git pull --ff-only origin main`; ejecutar `bash scripts/deploy_prd.sh`. Este proceso **exige main sincronizada y sin cambios rastreados**, ejecuta PRD CI, **verifica otra vez los 69 MB de R2 mediante SHA**, pide `PUBLICAR-PRD` y despliega `mistera-prd`. No toca D1. Si Cloudflare ya desplegó automáticamente, igualmente verificar el estado del Worker y no duplicar cambios innecesarios.
5. Después del despliegue: `node scripts/qa_prd_private_gate_v38.mjs` debe dar **11/11 PASS**; comprobar historial 01–25, Cloudflare Worker `mistera-prd` y el acceso por PIN. Al llegar la hora real 23:30 de Perú y con 24 casas abiertas y sincronizadas en D1, abrir el árbol, reproducir el MP4 completo, encontrar el regalo, cerrar la carta y verificar los fuegos de 60 s. **No simular tiempo en PRD**.

## Validación efectuada en el entorno de autoría

- PRD **103 archivos**, compilación PASS, todas las suites históricas de los días 01–24 PASS, V91 Día25 (video, reaperturas, fecha, final, audio y privacidad) PASS.
- Los 24 registros canónicos anteriores se comparan contra sus hashes de aprobación. Los módulos/estilos originales permanecen idénticos. D1 y secretos NO modificados.
- TEST público y privado compilados correctamente; no se alteraron Worker ni base de TEST.
- PRD R2 está **pendiente de creación/subida/validación remota** por el propietario. Un test local no garantiza ni conexión móvil ni servicio Cloudflare en el momento exacto; la comprobación real final es indispensable.

**Ante un fallo de verificación, detener el proceso; nunca forzar merge, publicación ni reiniciar progreso.**
