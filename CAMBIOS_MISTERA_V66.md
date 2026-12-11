# MISTERA V66 — Día 13 (exclusivamente TEST)

## Alcance autorizado

- Fecha: **13/12/2026 a las 00:00 (America/Lima)**; se mantiene el desbloqueo por fecha.
- Experiencia: **«Un detallito escogido para ti»**; tres etapas sin ayudas ni recursos del regalo.
- La primera carta tiene cuatro párrafos y negritas exclusivamente en el primero y el último; botón **«Buscar mi sorpresita 🔍💕»**.
- La segunda tarjeta contiene los dos versos exactos y separados visualmente; botón inmediato **«Ya lo encontré ❤️»**.
- La carta final tiene tres párrafos y negritas exclusivamente en el primero y el último; se muestra únicamente después del hallazgo y es recuperable al reabrir.
- Persistencia independiente: `d13-welcome-seen`, `d13-search-started`, `d13-found` y `d13-final-unlocked`. La previsualización no modifica el progreso real.
- **`publicationStatus: BORRADOR`**. Solo puede visualizarse en TEST protegido, compilado con `--drafts`, previa verificación del PIN. No autorizar PRD ni actualizar el historial de publicaciones.

## Archivos de la experiencia (nuevos)

- `public/mistera-day13.js`: módulo exclusivo, flujo local derivado del patrón aprobado del Día 11, sin modificarlo.
- `public/mistera-day13.css`: estilos `.m13-*`, responsive, transición de 500 ms y `prefers-reduced-motion`.
- `scripts/qa_v66_day13.mjs`: pruebas independientes de contenido, acciones, aislamiento, progreso y compilaciones.
- `scripts/qa_v66_day13_baseline.json`: huellas de integridad V65 y parches mínimos autorizados del Día 13.

## Integraciones mínimas

- `public/content/sorpresas-2026.json` y `public/data/sorpresas-2026.js`: **solo** cambia el registro del Día 13. Los otros 24 registros son idénticos a V65.
- `public/index.html`: enlaza JS/CSS del Día 13 y añade un marcador de caché `day13=66` a cuatro fuentes existentes.
- `public/app.js`: habilita el Día 13 exclusivamente en TEST protegido, con la misma política de fecha previa.
- `public/surprises-experience.js`: incorpora la ruta y el desmontaje del módulo exclusivo.
- `public/surprises-store.js`: refresco de catálogo local exclusivamente para el Día 13 en TEST con borradores; ningún estado anterior se reemplaza.
- `scripts/build_worker_release.mjs`: elimina JS y CSS del Día 13 de cualquier compilación no privada mientras siga sin publicarse; el calendario de una compilación pública oculta también sus textos.
- `scripts/ci_build_test.sh`: añade QA V66 antes de compilar y revisa la privacidad del resultado después.
- Actualizaciones **solo de compatibilidad de pruebas**, sin cambios en código funcional antiguo, en QA V47, V49, V51, V52, V53, V54, V55, V56, V57, V58, V59, V60, V61, V62, V63, V64 y V65. Se ajustan los hashes afectados por el registro del Día 13; V56/V64 revierten exclusivamente las nuevas inserciones antes de comprobar sus invariantes originales. No se eliminan pruebas existentes.

## Auditoría local ejecutada

- `node scripts/qa_v66_day13.mjs`: **PASS, 76 checks** en fuente/estado/aislamiento.
- `bash scripts/ci_build_test.sh`: **PASS**, incluidas todas las regresiones de TEST históricas y validación del artefacto saneado; **76 checks V66**, más **78 checks** al verificar el paquete generado mediante `--verify-public-test-build`.
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO node scripts/build_worker_release.mjs test --drafts`: **PASS**, paquete local TEST con el Día 13 incluido.
- `node scripts/qa_v66_day13.mjs --verify-test-build`: **PASS, 78 checks**, paquete privado incluye textos y JS/CSS del Día 13.
- `node scripts/qa_v66_day13.mjs --verify-public-test-build`: **PASS, 78 checks**, TEST sin `--drafts` excluye completamente los textos y JS/CSS del Día 13.
- Visual: Chromium sin acceso a red, usando los estilos y módulo reales en una maqueta aislada; **320×568, 390×844 y 1280×800**. Tres etapas, botones, ausencia de desbordamiento horizontal y carta final recuperable, **PASS**. No se ha hecho una prueba E2E del Worker remoto.
- Todos los registros de los Días **01–12 y 14–25**, los JS/CSS originales de los días existentes, `wrangler.prd.jsonc`, D1, secretos y `scripts/published-history.json` permanecen intactos.

## Publicación remota TEST

La actualización de archivos en OneDrive **no despliega Cloudflare**. Tras sincronizar y autenticar tu Git Bash, **solo TEST**:

```bash
cd "$HOME/OneDrive - NTT DATA EMEAL/Mistera_App/MISTERA_Codigo"
export NODE_USE_SYSTEM_CA=1
bash scripts/deploy_test.sh --drafts
```

Escribir `TEST` en el indicador de confirmación; el script ejecuta la auditoría de PIN/rutas privadas y despliega solamente `mistera-staging` usando `wrangler.test.jsonc` y la D1 TEST existente. No ejecutar `deploy_prd.sh`, no fusionar esta versión a `main` ni marcar el Día 13 como publicado. Si la auditoría de seguridad de TEST no supera sus verificaciones, el script debe detener la publicación.

**Estado al generar este registro:** implementación y pruebas locales realizadas; publicación remota TEST pendiente de sesión autenticada. PRD y datos reales no modificados.
