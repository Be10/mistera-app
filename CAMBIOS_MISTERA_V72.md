# MISTERA V72 - Ajustes visuales del Dia 15 (solo TEST)

## Cambios autorizados

- Al mostrar el sobre cerrado, la hoja interior empieza oculta (opacidad cero) y se revela solo al pulsar `Abrir mi cartita 💌`; conserva la animacion de apertura.
- Todas las nueve escenas muestran exclusivamente la ilustracion y el texto narrativo aprobado. Se eliminan los elementos visuales de contador `nn / 09` y titulo de escena.
- Los titulos permanecen unicamente como metadato de escena y texto alternativo de accesibilidad de cada ilustracion; no aparecen en pantalla.
- Cache buster del JS/CSS exclusivos del Dia 15 actualizado a `?v=72` en `public/index.html`, sin modificar las referencias de otros dias.
- Actualizado QA funcional `scripts/qa_v71_day15.mjs` para exigir las nuevas condiciones visuales.

## Archivos modificados

1. `public/mistera-day15.js`
2. `public/mistera-day15.css`
3. `public/index.html` (solo dos enlaces del Dia 15)
4. `scripts/qa_v71_day15.mjs`

## Validacion

- `node scripts/qa_v71_day15.mjs`: 229 comprobaciones PASS en copia aislada; textos, imagenes, persistencia, privacidad y dias 01-14 preservados.
- Test Chromium de la experiencia aislada en 393x852, 360x760 y 1366x900: PASS. Sobre cerrado: hoja invisible; al abrir: animacion y 14 parrafos de carta visibles. Sin contador/titulo ni desbordamiento horizontal.
- No se modificaron ilustraciones, bases de datos, fecha de desbloqueo, historial publicado o PRD.
- Cambios sincronizados a SharePoint/OneDrive; despliegue de TEST requiere comando desde Git Bash del usuario. No desplegar en PRD.
