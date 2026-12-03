# MISTERA V40 — Ajustes finos de bienvenida (solo TEST inicialmente)

**Fuente canónica:** `Documentos/Mistera_App/MISTERA_Codigo` (sin ZIPs ni carpetas antiguas).

## Solicitud editorial aprobada para TEST

- Título: `**Para mi pollita hermosa**`, sin emojis; se conserva su negrita.
- Despedida: `Te amo muchísimo mi pollita. 💝🐣` (puntuación y emojis exactos).
- Separación vertical entre los 9 párrafos: de `clamp(13px,2.4dvh,23px)` a `clamp(12px,1.8dvh,18px)`; en pantallas de altura <=550px se usa `9px` (antes `10px`).
- Se conserva el interlineado original `1.65`, el diseño, las animaciones, el desplazamiento y el botón `Cerrar`. Los demás párrafos se mantienen intactos.

## Archivos modificados

1. `public/content/mensaje-bienvenida.json` — título y última línea.
2. `public/mistera-v37.css` — espacio entre párrafos.
3. `scripts/qa_v38_welcome.mjs` — hash editorial y aserciones de contenido/espaciado.

## Publicación controlada

- Estos cambios se depositaron en la carpeta sincronizada de OneDrive. **Esto no equivale a desplegar a TEST, subir Git ni actualizar PRD.**
- En tu PC, esperar la sincronización, comprobar `git status -sb`, ejecutar `node scripts/qa_v38_welcome.mjs`, y publicar solo TEST con `bash scripts/deploy_test.sh` si deseas publicación manual.
- Si TEST tiene Builds en rama `test`, un commit + push a `test` podrá disparar su compilación automática, según configuración. Evitar publicación manual duplicada.
- No ejecutar `deploy_prd.sh`, hacer merge a `main` ni tocar D1 PRD hasta aprobación explícita después de revisar TEST.
- La bienvenida es una sola vez por identidad de progreso; probar en ventana privada TEST nueva. **No borrar ni reiniciar datos de PRD.**
