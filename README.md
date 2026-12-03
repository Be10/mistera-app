# MISTERA — código activo de TEST y PRD

Esta es la **carpeta fuente estable** de MISTERA. Ya no es necesario crear un ZIP ni copiar versiones para publicar. No uses `Escena_Villa_Interactiva_VXX` como raíz de despliegue.

- Rama `test` → Cloudflare Worker `mistera-staging` + D1 `mistera-test-progress`.
- Rama `main` → Cloudflare Worker `mistera-prd` + D1 `mistera-prd`.
- `shy-recipe-28ed` queda como archivo histórico, sin despliegues nuevos.

En ambos Workers se utilizan **Static Assets + Worker API + D1**. Nunca se suben Pages Functions mediante la interfaz de carga estática.

## Despliegue sin Python: Node.js + Wrangler

No instales Python en tu equipo corporativo. Los scripts de compilación de TEST y PRD usan Node.js integrado y las publicaciones se realizan con Wrangler. Para publicar TEST desde Git Bash:

```bash
export NODE_USE_SYSTEM_CA=1
bash scripts/deploy_test.sh
```

Los archivos publicados se preparan con `node scripts/build_worker_release.mjs test|prd`. Los `.py` históricos no intervienen en esta ruta.

## Despliegue automático nativo de Cloudflare Workers Builds

| Worker | Rama GitHub | Build command | Deploy command |
|---|---|---|---|
| `mistera-staging` | `test` | `bash scripts/ci_build_test.sh` | `npx --yes wrangler@4.168.0 deploy --config wrangler.test.jsonc` |
| `mistera-prd` | `main` | `bash scripts/ci_build_prd.sh` | `npx --yes wrangler@4.168.0 deploy --config wrangler.prd.jsonc` |

Los archivos de ambos entornos se generan en `.deploy/test` y `.deploy/prd` respectivamente. `.deploy` se ignora en Git y nunca se publica directamente.

**Nunca** conectes los dos Workers a la misma rama. Desactiva las compilaciones de vista previa de otras ramas en ambos Workers si no las necesitas. PRD y TEST usan la misma interfaz de acceso por PIN del Worker, con Secrets y D1 independientes. TEST ya no debe conservar Cloudflare Access despues de verificar la barrera del Worker. La rama `main` solo recibirá cambios aprobados desde TEST. La proteccion del Worker PRD debe comprobarse despues de cada despliegue con `node scripts/qa_prd_private_gate_v38.mjs`.

## Qué hacer una sola vez

Lee `GUIA_GIT_CLOUDFLARE.md` para crear un repositorio privado GitHub, conectar las ramas en Cloudflare Workers Builds y habilitar las dos bases D1. Estas operaciones requieren tu acceso de propietario; el `wrangler login` local no autoriza a ChatGPT a usar tu cuenta directamente.

## Después de la instalación

1. Edita y prueba en la rama `test`.
2. `git add . && git commit -m "Actualización de MISTERA" && git push origin test` para publicar TEST automáticamente.
3. Revisa TEST. Cuando lo apruebes, crea un Pull Request de `test` hacia `main`, revisa y haz *merge*. Cloudflare publica PRD automaticamente **solo si** el Worker `mistera-prd` ya esta conectado a la rama `main` con Builds; hasta conectar ese Worker, PRD conserva su ultimo despliegue manual.

La D1 de PRD no se recrea, se borra ni se migra automáticamente por cada `push`; el progreso queda separado de los despliegues. Si en el futuro cambia el esquema, se revisará una migración no destructiva por separado.

## Privacidad y contenido

- El repositorio GitHub **debe ser privado** porque contiene borradores y el editor.
- TEST sin modo de borradores publica una version saneada con solo dias aprobados. El PIN es obligatorio incluso en este modo.
- Despues de verificar la barrera PIN sin Cloudflare Access (13/13 PASS), configura en las variables de compilacion de TEST `MISTERA_TEST_DRAFTS=1` y `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO` para incluir borradores privados. El build comprueba en vivo que el Worker niega recursos anonimos.
- Los borradores privados nunca se publican en PRD.
- Antes de habilitar borradores en TEST, configura los tres Secret, publica el PIN obligatorio, comprueba el bloqueo de recursos sin cookie, y retira Access solo de `mistera-staging`.
- PRD no contiene el editor ni permite habilitar el modo Pruebas por URL.
- No compartas tokens de GitHub, Cloudflare, códigos de progreso o claves de vinculación.

## Inicializacion D1 sin archivo SQL

En Git Bash (NTT DATA/Zscaler puede bloquear uploads de `.sql`):

```bash
bash scripts/init_d1_progress.sh test
bash scripts/init_d1_progress.sh prd
```

Los comandos usan la API oficial `wrangler d1 execute --command` con SQL no destructivo (`IF NOT EXISTS`), en vez de subir un archivo `.sql`. TEST y PRD mantienen UUID de D1 independientes. Verifica `/api/status` despues de publicar la configuracion. Nunca ejecutes estas operaciones contra la antigua `mistera-dev`.

## Verificacion de progreso remoto (TEST, sin alterar PRD)

Tras confirmar `https://mistera-staging.mistera-app.workers.dev/api/status` con `{"sync":true}`, ejecuta desde Git Bash:

```bash
export NODE_USE_SYSTEM_CA=1
node scripts/qa_pairing_isolation.mjs
node scripts/verify_test_sync.mjs
```

AVISO V41: `verify_test_sync.mjs` es una prueba heredada sin cookie y no se debe ejecutar contra TEST con PIN. La primera prueba se ejecuta de forma local. La segunda llama exclusivamente al Worker `mistera-staging`, genera un codigo temporal aleatorio distinto del de la receptora y comprueba el guardado remoto de dos dispositivos simulados, merge monotono y aislamiento. Registra unicamente filas de diagnostico en `mistera-test-progress`; nunca accede a `mistera-prd`. Si Zscaler bloquea las consultas HTTPS desde Node, detenerse y revisar el error; no se debe deshabilitar TLS.

Al vincular un segundo dispositivo real, MISTERA primero obtiene el historial remoto y respalda localmente cualquier historial anterior antes de enlazar el codigo. Esto impide subir avances locales ajenos al progreso de la receptora. No compartir el codigo privado de vinculacion en capturas ni repositorios.


## Acceso romántico privado y bienvenida (V37)

- La autenticación **sin correo** utiliza el Worker con Static Assets y `run_worker_first:true` para proteger imágenes, audio, HTML y `/api/progress`.
- La clave de seis números se guarda **solo en los secretos de Cloudflare**, nunca en GitHub, JS, CSS ni JSON. El servidor aplica límite de intentos y entrega una cookie `HttpOnly`, `Secure`, `SameSite=Lax` de hasta 365 días. Si se borran las cookies o caduca la sesión, deberá volver a introducirla.
- **PRD exige tres secretos:** `MISTERA_ACCESS_CODE`, `MISTERA_SESSION_KEY` y `MISTERA_PROGRESS_KEY` (los dos últimos deben tener al menos 32 caracteres). **Conservar siempre `MISTERA_PROGRESS_KEY`: cambiarla cambia la identidad del historial y lo haría inaccesible sin una migración.** Cambiar el código o la clave de sesión no afecta al progreso.
- TEST V41: `MISTERA_AUTH_REQUIRED=1`, tres Secret propios, PIN del Worker y D1 independiente; no desactivar Access hasta verificar el PIN y las rutas privadas detras de Access.
- Primero se presenta una pantalla visual idéntica en estilo a la carga para escribir el código; solo después de verificarlo se descargan los recursos privados. Esta separación técnica impide entregar la villa a usuarios sin acceso. Luego el botón «Vamos allá» abre una dedicatoria de una sola lectura y, al pulsar «Cerrar», la villa.
- Desde V38, el mensaje **definitivo aprobado por el autor** ya se encuentra íntegro y habilitado en `public/content/mensaje-bienvenida.json` (`enabled:true`), sin necesidad de rellenar plantillas. Solo se muestra en el primer ingreso; se registra exclusivamente al pulsar «Cerrar». Nunca modificar ese contenido sin nueva aprobación editorial.
- El recibo `mistera-intro-seen` se guarda mediante el sistema existente `gift_progress`, de forma monótona y sincronizada entre dispositivos bajo el identificador privado de PRD.
- Las mejoras cosméticas incluyen reverso animado de la notita 01, aparición breve del título al finalizar la raspadita, separación generosa de «Día NN», icono Lucide de regalo en Ajustes y eliminación de la frase que anticipaba la villa.
- Aplicar una vez `bash scripts/init_d1_progress.sh test` y `bash scripts/init_d1_progress.sh prd` para crear **solo si no existen** los contadores del acceso (sin borrar progreso). La inicialización usa `--command` para ser compatible con Zscaler.
- Probar el backend aislado sin Cloudflare ni Python: `node scripts/qa_v37_auth.mjs`.
- No desplegar PRD hasta que se hayan configurado sus tres secretos, completado y aprobado el mensaje personal y validado la experiencia en TEST.


## V38 — bienvenida romántica aprobada y verificada (25/11/2026)

La nueva escena usa los elementos y estilo de carga originales de MISTERA. Presenta los nueve párrafos de la dedicatoria aprobada en secuencia suave con sus dos negritas; el botón Lucide «X Cerrar» aparece al finalizar, con resplandor tenue constante. El contenido se desplaza en pantallas bajas, el botón permanece accesible y se respeta `prefers-reduced-motion`. El resto de la villa, audio, dock, día 01 y desbloqueos sigue intacto.

El recibo se conserva en la tabla compartida de progreso D1 existente y mediante `localStorage` con claves específicas de TEST y PRD; no depende del número de versión. No se restablecen los descubrimientos ni se modifica el esquema D1 para la bienvenida.

Para comprobar V38 desde la raíz estable del proyecto:

```bash
node scripts/qa_v37_auth.mjs
node scripts/qa_v37_welcome.mjs
node scripts/qa_v38_welcome.mjs
node scripts/build_worker_release.mjs test
node scripts/build_worker_release.mjs prd
```

Ambas compilaciones deben conservar solo los días 01 y 02 publicados; TEST retiene sus herramientas privadas cuando están autorizadas. **Compilar no despliega.** Probar en TEST antes de aprobar una publicación a PRD. Ver `CAMBIOS_MISTERA_V38.md` para seguimiento y política de seguridad.


## Estado de seguridad PRD confirmado - 25/11/2026 (V39)

- PRD fue desplegada desde Git Bash, version de Worker `577ea929-e9e0-4a5f-9e30-bfee29784ce0`; fuente promovible en la rama `test` con commit `fb0111d`. **No significa que `main` ya contenga V39**.
- Se retiro exclusivamente la regla Cloudflare Access obsoleta de PRD. El Worker mantiene `MISTERA_AUTH_REQUIRED=1`, Static Assets `run_worker_first=true`, secretos de runtime y D1 exclusiva. No se debe restaurar una regla general que bloquee tambien a la destinataria.
- Prueba real anonima y sin cookie: `node scripts/qa_prd_private_gate_v38.mjs` = **11/11 PASS, 0 redirecciones, 0 fallos**. La portada `/`, `/index.html` y `/api/auth` responden HTTP 200; las ocho rutas de recursos/API privados responden HTTP 401. Esta prueba **no** verifica que TEST mantenga Access ni la experiencia completa del PIN.
- En D1 PRD se elimino **solo** el recibo de la dedicatoria `day=25, field=mistera-intro-seen`. Consulta posterior: `recibos_restantes=0`. Conservar cerrados o limpiar los navegadores de prueba que tengan una marca local `true`; la sincronizacion podria reinsertarla.
- D1 PRD, los secretos y regalos no se modifican al promocionar codigo. `MISTERA_PROGRESS_KEY` es permanente y no debe rotarse sin migracion. El PIN aparecio antes en una captura: considerar cambiarlo antes de compartir el enlace.
- **Pendiente:** confirmar Access de TEST desde incognito; comprobar la experiencia de PIN PRD sin pulsar `Cerrar` ni abrir regalos; revisar `git diff origin/main..origin/test`; aprobar PR `test` -> `main`; solo despues conectar `mistera-prd` a Builds con rama `main` y Preview Builds desactivados. Despues de cualquier build repetir la prueba 11/11.

Detalles y orden de operaciones: `GUIA_PREPARACION_PRD_V38.md`.


## V41 - TEST con acceso exclusivo por PIN (pendiente de activacion en Cloudflare)

- Codigo fuente preparado en OneDrive; NO equivale a haber cambiado secretos o politicas Cloudflare.
- `wrangler.test.jsonc` requiere PIN y los mismos tres nombres de Secret que PRD, pero claves de sesion y progreso distintas. No se copia ninguna credencial a Git/OneDrive.
- TEST mantiene la D1 `mistera-test-progress`; PRD y su progreso son intocables.
- Por seguridad, primero configurar Secret de TEST, ejecutar `bash scripts/init_d1_progress.sh test`, publicar TEST con `bash scripts/deploy_test.sh` (SIN `--drafts`) y validar el PIN aun detras de Access.
- Solo despues desactivar/bypassear Cloudflare Access para `mistera-staging` y ejecutar `node scripts/qa_test_private_gate_v41.mjs` (13/13 PASS). Si falla, restablecer Access en TEST inmediatamente.
- Para publicar editor/borradores en TEST ya protegido exclusivamente por PIN, usar `export MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO` y `bash scripts/deploy_test.sh --drafts`; el build exige una prueba anonima real del Worker.
- En Cloudflare Workers Builds, configurar `MISTERA_TEST_DRAFTS=1` y `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO` solo tras la verificacion 13/13.
- Las sesiones/test de acceso se limitan a TEST. No se cambia PRD, ni main, ni su D1. Procedimiento paso a paso: `GUIA_TEST_PIN_V41.md`.
