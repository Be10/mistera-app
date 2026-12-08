# MISTERA V59 — Promoción autorizada del Día 09 a PRD

## Alcance

- Autorización expresa del usuario: promover a PRD la experiencia V58 del Día 09, **«Un detallito pensado en ti»**, aprobada en TEST.
- **Cambios editoriales exclusivos del Día 09:** `publicationStatus` de `BORRADOR` a `PUBLICADO` y nota interna `editorNotes` de aprobación fechada el 07/12/2026 (hora de Perú).
- Se conserva `unlockAt = 2026-12-09T00:00:00-05:00`. La casa no debe abrir antes del 9 de diciembre en hora de Perú, salvo controles exclusivos de TEST.
- Los textos, emojis, negritas, estrellitas, tarjetas, botones, animaciones, lógica del hallazgo y persistencia individual del Día 09 son **idénticos a V58**.
- Los Días 01–08 mantienen sus registros y módulos aprobados, sin cambios. Los Días 10–25 continúan como `BORRADOR`, sin datos ni medios expuestos en PRD.
- No se modifican el Worker original, configuración `wrangler.prd.jsonc`, D1, secretos, progreso de la destinataria, archivos de aplicación ni módulos JS/CSS de los días anteriores.

## Archivos modificados y creados

**Cambios de autorización:**
- `public/content/sorpresas-2026.json`
- `public/data/sorpresas-2026.js`

**Solo controles de calidad y referencias de publicación, sin cambiar la experiencia:**
- `scripts/ci_build_prd.sh`: agrega pruebas V58 en `--release` y prueba nueva V59.
- `scripts/qa_v47_day04.mjs`, `qa_v48_prd_day04.mjs`, `qa_v49_day05.mjs`, `qa_v51_prd_day05.mjs`, `qa_v52_day06.mjs`, `qa_v53_prd_day06.mjs`, `qa_v54_day07.mjs`, `qa_v55_prd_day07.mjs`, `qa_v56_day08.mjs`, `qa_v57_prd_day08.mjs`: actualizan solo el rango de días aprobados, el umbral de futuros borradores o las huellas del cambio editorial aprobado.
- `scripts/qa_v58_day09.mjs`: ahora comprueba la experiencia V58 íntegra y publicada también en el paquete PRD, en lugar de exigir que esté excluida.
- **Nuevo** `scripts/qa_v59_prd_day09.mjs`: auditoría independiente del cambio editorial exacto, integridad de archivos/otros días, seguridad, autorización y conservación de progreso en navegadores existentes.
- **Nuevo** `CAMBIOS_MISTERA_V59.md`: este informe.

**Sin modificaciones:**
- `public/mistera-day09.js`, `public/mistera-day09.css`, `public/index.html`, `public/app.js`, `public/surprises-experience.js`, `public/surprises-store.js`, `scripts/build_worker_release.mjs`, `scripts/ci_build_test.sh`, `scripts/deploy_worker.sh`, `scripts/record_publication.mjs`, `wrangler.prd.jsonc`, y `scripts/published-history.json`.

## Validaciones ejecutadas en una copia local sincronizada del origen V58

- `node scripts/qa_v59_prd_day09.mjs --preflight`: **55 verificaciones PASS**.
- `bash scripts/ci_build_prd.sh`: **PASS**; construcción local de PRD con días 01–09, 16 borradores privados, prueba V58 `--release` **114 PASS**, prueba V59 **115 PASS** y todas las regresiones incluidas en CI.
- `bash scripts/ci_build_test.sh`: **PASS** en modo TEST estándar.
- Archivo PRD generado: `mistera-day09.js` y `.css` presentes, idénticos a V58; textos originales exactos, sin media que revele el regalo.
- Paquete PRD: editor/funciones de TEST excluidos, control de PIN, secreto requerido, D1 exclusiva y simulación de fechas desactivada.
- Persistencia simulada: calendarios antiguos con Día 09 en borrador reciben la publicación sin borrar progreso de Días 01–09.
- Comparación semántica y textual de calendarios: **solo dos campos del Día 09** cambiaron.
- Los conjuntos multimedia usados para pruebas corresponden a una copia parcial de archivos existentes; el build local no sustituye a las pruebas de un despliegue real de Cloudflare.

## Estado de publicación

**Archivos canónicos de OneDrive/SharePoint:** preparados y guardados en la ruta `Mistera_App/MISTERA_Codigo`.

**Cloudflare PRD:** pendiente de despliegue desde Git Bash autenticado del usuario. Este entorno no tiene conexión de despliegue a Cloudflare ni GitHub. No afirmar publicación remota sin registrar ejecución exitosa de Wrangler.

**Historial:** `scripts/published-history.json` conserva `[1,2,3,4,5,6,7,8]` hasta que `scripts/deploy_prd.sh` finalice Wrangler y `record_publication.mjs` escriba el Día 09; después debe registrar `[1,2,3,4,5,6,7,8,9]`.

### Ejecución final (Git Bash del propietario)

```bash
cd "$HOME/OneDrive - NTT DATA EMEAL/Mistera_App/MISTERA_Codigo"
export NODE_USE_SYSTEM_CA=1
git branch --show-current
bash scripts/deploy_prd.sh
# Confirmar con PUBLICAR-PRD cuando lo solicite
node scripts/qa_prd_private_gate_v38.mjs
cat scripts/published-history.json
```

Resultado esperado: 11/11 controles de PIN/privacidad y días del 1 al 9 en el historial. Revisar el acceso autenticado real a la casa 09 **tras la hora de desbloqueo en Perú**.

Sincronizar posteriormente los cambios revisados en `test` y fusionar `test → main` tras pasar los controles de CI/CD, sin introducir otros cambios ajenos a V59.
