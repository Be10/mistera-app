# 🎄 MISTERA V71 — Día 15: el primer cumpleaños de Nessita (TEST)

**Alcance**: únicamente Día 15 y su integración mínima. Fecha original `2026-12-15T00:00:00-05:00` (Perú). Estado `BORRADOR`, exclusivo de TEST protegido por PIN.

## Experiencia aprobada

- Inicio con tarjeta de bienvenida exacta y botón «Ver nuestra historia 🐾💝».
- Nueve escenas en el orden autorizado (archivos `escena-01.webp` a `escena-09.webp`), cada una con título, frase y controles manuales de navegación. Imágenes originales intactas, `object-fit: contain`, proporción cercana a 9:16.
- Escena 09 → «Continuar» → tarjeta de transición → sobre CSS animado → «Abrir mi cartita 💌» → carta completa de 14 párrafos con negritas → «Una última sorpresita 🐾💝» → mensaje final literal, sin revelar el regalo físico.
- Persistencia de la pantalla y escena actual mediante `window.MisteraSurprises.complete(15,'d15-current-view',...)`. Sin nuevas tablas, endpoints, almacenamiento externo ni cambios en D1.
- Botones con clase existente `m33-btn`, tamaños compactos y tarjetas `m33-riddle-letter`. La única animación con temporizador es la transición del sobre (< 1 s); sin tiempos de lectura ni avance automático. Respeta `prefers-reduced-motion`.

## Nuevos archivos

- `public/mistera-day15.js`
- `public/mistera-day15.css`
- `public/assets/sorpresas/dia-15/escena-01.webp` ... `escena-09.webp` (9 archivos **sin alteraciones**, hashes SHA-256 verificados).
- `scripts/qa_v71_day15.mjs` (referencias exactas integradas, sin JSON auxiliar requerido por GitHub Actions).
- `CAMBIOS_MISTERA_V71.md`

## Integraciones específicas

- `public/content/sorpresas-2026.json`, `public/data/sorpresas-2026.js`: **únicamente registro editorial del Día 15**.
- `public/index.html`: CSS/JS V71 del día y cuatro claves de caché de la integración.
- `public/app.js`: apertura privada de casa 15; `public/surprises-experience.js`: enrutamiento, stop y montaje exclusivo del día.
- `public/surprises-store.js`: migración local de **solo Día 15**, sin alterar días ni progreso preexistentes.
- `scripts/build_worker_release.mjs`: exclusión de JS/CSS y de las referencias privadas Día 15 en `app.js`, `surprises-experience.js` y `surprises-store.js` de los builds públicos; assets `dia-15` se eliminan por el saneamiento existente.
- `scripts/ci_build_test.sh`: ejecutar QA V71 en lugar del QA V70 previo, que fijaba el registro original del Día 15 como inmutable.

## Pruebas locales (sin red / D1 / PRD)

- QA V71: **209 PASS** (textos, imágenes y hashes, privacidad, los Días 01–14 inmutables, flujo completo, navegación, carta y persistencia).
- `bash scripts/ci_build_test.sh`: **PASS**, incluye V41, V39, V44, V45, V49 y V50. Paquete TEST público saneado: **232 PASS** al verificar privacidad.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: **PASS**, 221 comprobaciones V71 de TEST privado.
- `node scripts/build_worker_release.mjs prd` y `node scripts/qa_v71_day15.mjs --verify-prd-build`: **PASS**, 233 comprobaciones V71, cero contenido o imágenes del Día 15 en PRD (solo build local sin despliegue).
- Prueba Chromium de frontend aislado con fuentes reales, en 393×852 (Galaxy A53), 360×760 y 1366×900: **PASS** para 9 imágenes completas, 14 párrafos, navegación manual, botón de carta, scroll y ausencia de desbordamiento horizontal. Se usó una maqueta local de dialogo para QA, no la aplicación completa de Cloudflare.

## Estado y seguridad

- `scripts/published-history.json` permanece en **Días 01–14**.
- Días 01–14 y 16–25 no modificados, y sus registros editoriales comprobados por hash; JS/CSS de los días anteriores sin cambios.
- `wrangler.test.jsonc`, `wrangler.prd.jsonc`, `scripts/ci_build_prd.sh`, la base D1 PRD y el despliegue PRD **intactos**.
- No se hizo `git push`, merge ni despliegue remoto desde el entorno de creación. TEST remoto **pendiente** de ejecutar `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO bash scripts/deploy_test.sh --drafts` en Git Bash autorizado y revisar el PIN y la experiencia final.
- No fusionar en `main` antes de aprobación del usuario y preparación de la versión de publicación; el QA PRD anterior V70 se mantiene deliberadamente intacto.
