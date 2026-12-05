# MISTERA V50 — Día 05: correcciones visuales aisladas (TEST)

## Cambios solicitados

1. **Fotografía de boda:** `object-fit: cover` para llenar toda la cara frontal, sin franjas oscuras. `object-position: 86% center` desplaza el encuadre ligeramente hacia la izquierda y protege la cabeza de la esposa situada en el lado derecho. Imagen original intacta.
2. **Gatito:** ahora comparte una fila adaptable con **el primer párrafo exacto** de la carta, a su derecha, sin una franja vacía superior y sin solaparse con las letras. Animación flotante original conservada.
3. **Almuerzo:** composición más baja y unificada, centrada y proporcional. Súper Trío Marino delante a la izquierda (47 %), Causa de Pulpo delante a la derecha (47 %), Inca Kola en la capa posterior centrada (29 %); platos con una separación natural y ligera superposición con la bebida. Todos los archivos originales intactos y sin spoilers antes de pulsar «Descubrir sorpresa».

## Alcance real de archivos

- `public/mistera-day05.css`: solo reglas de presentación del Día 05.
- `public/mistera-day05.js`: solo estructura del encabezado de la carta del Día 05; ninguna lógica de giro, video, guardado o revelación alterada.
- `public/index.html`: solo actualizar `?v=49` a `?v=50` en **las dos referencias exclusivas** del JS/CSS del Día 05, para evitar CSS/JS antiguos en la caché del navegador.
- `scripts/qa_v49_day05.mjs`: solo adaptar las dos expectativas de caché a la versión 50.
- Nuevo `scripts/qa_v50_day05_layout.mjs`: prueba específica de encuadre, gatito y capas de la comida.

**Ningún cambio:** archivos multimedia, contenido JSON, fechas, Día 01–04, componentes compartidos, villa, sonidos, progreso, Cloudflare, autenticación, PIN, Workers, D1 o PRD. Día 05 continúa como BORRADOR exclusivamente visible en TEST protegido.

## Verificación

- QA V49 editorial y QA V49 interacciones: PASS.
- QA V50 presentación: PASS.
- Capturas de revisión visual aislada en Chromium con contenido y CSS reales: 320, 375, 430 y 1024 px. La foto cubre sin franjas; el gatito está junto al saludo; bebida centrada detrás de platos; sin desbordamiento horizontal observado en el prototipo aislado.
- QA V44, V45 y V47: PASS. Construcción local TEST con borrador privado: PASS (incluye JS, CSS y los seis medios del Día 05). Construcción local PRD: PASS (excluye por completo JS, CSS y los seis medios del Día 05). QA V48 PRD: PASS. **No se ejecutó despliegue Cloudflare remoto ni verificación en sitio en este turno.**

## Publicación

Cambios persistidos en SharePoint/OneDrive; para publicar TEST el usuario debe sincronizar y registrar/pulsar a la rama `test` en Git Bash. NO desplegar PRD ni fusionar `test` en `main` sin autorización explícita.
