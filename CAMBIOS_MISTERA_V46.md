# MISTERA V46 — publicación exclusiva de la sorpresa 03

**Aprobación:** 3 de diciembre de 2026, solicitud explícita del propietario para pasar el día 03 de TEST a PRD.
**Estado:** fuente de producción preparada en SharePoint/OneDrive; Cloudflare requiere el despliegue desde Git Bash autenticado del propietario.

## Cambio editorial mínimo

- En `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`, únicamente el día 03 pasa de `BORRADOR` a `PUBLICADO`; su nota editorial queda actualizada.
- Día 03 muestra la experiencia V45 ya validada: «Alerta de antojito» → carrusel infinito Clásica/Royal/Parrillera → agregar papitas → Inca Kola → vale fotográfico con dedicatoria romántica.
- Se preservan todas las fotos originales en `public/assets/sorpresas/dia-03/`.
- Días 01/02 permanecen publicados. Días 04–25 permanecen borradores privados.
- Los controles de PRD, el PIN, los secretos, las cookies, la D1 y el progreso de tu esposa no se alteran.

## Protección de publicación

- `scripts/qa_v44_regression.mjs` y `scripts/qa_v45_day03.mjs` actualizados para el nuevo estado explícitamente aprobado; PRD no incluye la opción de repetir el juego.
- `scripts/qa_v46_prd_day03.mjs` comprueba exclusivamente días 01–03, las cinco imágenes sin cambios, el carrusel, la ausencia de borradores/editor, el PIN y la D1 de PRD.
- `scripts/ci_build_prd.sh` exige este QA antes de permitir un despliegue.
- `scripts/published-history.json` **no se modifica antes de desplegar**; `scripts/record_publication.mjs` añadirá el día 03 solo tras el despliegue correcto.

## Publicación desde la carpeta correcta

```bash
cd "$HOME/OneDrive - NTT DATA EMEAL/Mistera_App/MISTERA_Codigo"
export NODE_USE_SYSTEM_CA=1
node scripts/qa_v44_regression.mjs && \
node scripts/qa_v45_day03.mjs && \
bash scripts/ci_build_prd.sh && \
bash scripts/deploy_prd.sh && \
node scripts/qa_prd_private_gate_v38.mjs
```

Confirmar con `PUBLICAR-PRD` solo tras todos los PASS de predespliegue. Validar en un navegador normal la casa 03 después del despliegue, sin cerrar o reiniciar la bienvenida de tu esposa, sin tocar D1, y verificar que 04–25 continúan bloqueadas.
