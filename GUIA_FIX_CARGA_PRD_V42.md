# MISTERA — Publicación del arreglo de carga PRD V42

**Incidente:** el botón de entrada pasó de «Vamos allá» a «Reintentar carga» durante una visita repetida a PRD. Se ha corregido la dependencia obligatoria de recursos secundarios.

## 1. Sincronizar y validar localmente

En Git Bash, dentro de `Mistera_App/MISTERA_Codigo` (raíz canónica):

```bash
export NODE_USE_SYSTEM_CA=1
git status -sb
git diff --check
node scripts/qa_v42_loader.mjs
node scripts/qa_v37_auth.mjs
node scripts/qa_v39_pin.mjs
node scripts/qa_v37_welcome.mjs
node scripts/qa_v38_welcome.mjs
```

Verifica que `public/index.html` contiene `mistera-loader.js?v=42`, y revisa el diff si hay otros cambios ajenos a V42. No subir `main` automáticamente: el repositorio local podría tener cambios anteriores de V40/V41 todavía sin confirmar.

## 2. Probar antes en TEST

```bash
bash scripts/deploy_test.sh
```

Confirma `TEST`. En TEST, con sesión autorizada por PIN (y Access si aún estuviera activo), revisa la carga y que aparece «Vamos allá». Puedes ralentizar la red del navegador para comprobar que los efectos de audio no impiden entrar, sin tocar la D1 de PRD. Si no puedes completar la prueba, **no publicar PRD todavía**.

## 3. Publicar manualmente SOLO PRD tras comprobar TEST

```bash
bash scripts/ci_build_prd.sh
bash scripts/deploy_prd.sh
```

Confirma `PUBLICAR-PRD`. El script publica `mistera-prd`, mantiene los días 01 y 02 y D1 `mistera-prd` sin reinicialización ni borrado. No ejecutar `init_d1_progress.sh prd`, `d1 delete`, `time-travel restore`, ni operaciones de limpieza de bienvenida.

## 4. Verificar protección PRD sin marcar la dedicatoria como vista

```bash
node scripts/qa_prd_private_gate_v38.mjs
```

Exigir **11/11 verificadas, 0 redirecciones, 0 fallos**. Comprobar en modo anónimo que la URL principal muestra la portada de PIN y que JS/imágenes privadas siguen bloqueados sin sesión. No pulsar `Cerrar` ni abrir casitas en PRD: el progreso compartido es definitivo.

## 5. Notas de seguridad y caché

- El HTML `index.html` no se almacena en caché privada persistente y ahora apunta a `mistera-loader.js?v=42`; así se evita que el navegador de la destinataria reutilice el módulo antiguo durante el periodo normal de caché.
- La música y efectos seguirán intentándose cargar oportunistamente; si fallan, la villa no se bloquea. La reproducción automática sigue sujeta a la autorización del navegador tras una interacción real.
- El acceso privado del Worker, los tres Secret de PRD y `MISTERA_PROGRESS_KEY` deben conservarse exactamente. No enviar sus valores.
- La protección de recursos detrás del PIN no depende de que el JS del cargador termine.
- Solo después de verificar la publicación y revisar `git diff origin/main..origin/test` se deben registrar/promover los cambios a `main`, para no revertir accidentalmente la corrección en un Build posterior.

## Qué informar al asistente

Comparte únicamente el `Current Version ID` de `mistera-prd`, el resultado de QA V42 y el resultado anónimo `11/11`. No compartir PIN, secretos, cookies ni códigos de emparejamiento.
