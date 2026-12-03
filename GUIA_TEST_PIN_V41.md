# MISTERA V41 - TEST solo con PIN de MISTERA

Estado: codigo fuente listo en OneDrive; SIN despliegue ni cambio de Access realizado desde ChatGPT.
La aprobacion de V40 PRD queda intacta (Worker `mistera-prd`, D1 `mistera-prd`).

## Objetivo y seguridad

- El visitante de TEST ve la misma pantalla minimalista de PIN que PRD, sin desafio de correo de Cloudflare Access.
- El mismo PIN puede usarse en ambos Workers, pero se introduce de manera independiente como Secret `MISTERA_ACCESS_CODE` en el panel de Cloudflare. NUNCA se escribe en el repositorio, OneDrive, registros ni chats.
- TEST debe tener sus propios Secret `MISTERA_SESSION_KEY` y `MISTERA_PROGRESS_KEY`, cada uno distinto de PRD y entre si. La D1 de TEST sigue siendo `mistera-test-progress`.
- Los recursos privados se deniegan en el Worker (401) sin cookie; si falta cualquier Secret, el Worker falla cerrado (503). La portada de PIN es la unica parte expuesta de forma anonima.
- No se borra ni migra progreso, no se modifica PRD, no se publica ningun borrador ni editor mientras no se haya verificado el bloqueo mediante PIN.
- El PIN elegido ya se compartio en una conversacion: antes de distribuir el enlace a terceras personas, se recomienda rotar el PIN en ambos entornos a un nuevo valor compartido.

## Paso 1 - Configurar tres secretos en el Worker TEST mientras Access sigue ACTIVO

Cloudflare Dashboard > Workers & Pages > `mistera-staging` > Settings > Variables and Secrets > Add:

| Nombre | Tipo obligatorio | Valor |
| --- | --- | --- |
| `MISTERA_ACCESS_CODE` | **Secret** | El mismo PIN de seis digitos ya configurado para PRD; escribirlo directamente en Cloudflare. |
| `MISTERA_SESSION_KEY` | **Secret** | Clave aleatoria NUEVA, de 32 bytes minimo, diferente de PRD. |
| `MISTERA_PROGRESS_KEY` | **Secret** | Otra clave aleatoria NUEVA, distinta de las demas; conservarla para el futuro de TEST. |

Generar cada clave aleatoria en Git Bash por separado, sin copiarla al chat ni al repositorio:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Las dos claves generadas deben ser diferentes. NO copies `MISTERA_SESSION_KEY` ni `MISTERA_PROGRESS_KEY` desde PRD. Selecciona explicitamente tipo **Secret**; despues pulsa **Deploy** en el Dashboard. Si alguna de estas entradas existe como texto plano tipo Variable, conviertela primero a Secret sin dejar dos valores con el mismo nombre.

## Paso 2 - Publicar TEST V41 con Access todavia activo

Tras la sincronizacion de OneDrive y con Git Bash en la carpeta `MISTERA_Codigo`:

```bash
export NODE_USE_SYSTEM_CA=1
git status -sb
node scripts/qa_v37_auth.mjs
node scripts/qa_test_auth_v41.mjs
node scripts/qa_v39_pin.mjs
bash scripts/init_d1_progress.sh test
bash scripts/deploy_test.sh
```

Confirmar escribiendo `TEST`. Se construye la version saneada sin borradores (solo dias 01 y 02); ahora el Worker requiere los tres Secret de TEST para desplegar. La inicializacion de D1 ejecuta solo `CREATE ... IF NOT EXISTS`; no borra filas. **No ejecutar** `deploy_prd.sh`, `git push origin main` ni `--drafts` en este punto.

## Paso 3 - Comprobar que el PIN del Worker realmente funciona DETRAS de Access

Abrir `https://mistera-staging.mistera-app.workers.dev/` en una nueva sesion privada y completar SOLO la autenticacion Access existente. Antes de introducir el PIN MISTERA:

1. La portada MISTERA debe mostrar el campo de seis numeros y el boton `Descubrir`.
2. Abrir `/api/auth` en otra pestana autorizada por Access: la respuesta debe contener `"required":true,"authenticated":false`.
3. Abrir directamente `/assets/aldea-base.png` (sin cookie MISTERA): debe responder 401 JSON, NO mostrar la imagen. Si el navegador antiguo conserva la cookie MISTERA, usar nueva ventana privada.
4. Introducir el PIN de MISTERA y comprobar que abre el sitio en TEST. Esto no altera PRD.

Si cualquiera de estas condiciones falla, conservar Access. Corregir los Secret o el Worker antes de continuar.

## Paso 4 - Retirar Cloudflare Access SOLO de `mistera-staging`

Cloudflare Dashboard > Workers & Pages > `mistera-staging` > Access. Comprobar cual es la politica efectiva:

- Si es una politica de Worker, retirar SOLO la proteccion de `mistera-staging`.
- Si hay `Protect all Workers` a nivel cuenta, usar `Make this Worker public` / Worker-level bypass SOLO para `mistera-staging`. NO desactivar la politica global.
- Si existe una aplicacion por hostname o ruta que protege `mistera-staging.mistera-app.workers.dev`, revisar SOLO esa regla en Zero Trust > Access > Applications. Las reglas por hostname preceden a las del Worker y de la cuenta.
- No tocar el Worker `mistera-prd`, su hostname, sus variables ni D1.

Referencia oficial (noviembre 2026): https://developers.cloudflare.com/workers/configuration/cloudflare-access/

## Paso 5 - Verificacion anonima inmediata tras retirar Access

Desde Git Bash, ejecutar:

```bash
export NODE_USE_SYSTEM_CA=1
node scripts/qa_test_private_gate_v41.mjs
node scripts/qa_prd_private_gate_v38.mjs
```

Resultado exigido en TEST: **13/13 verificadas; 0 redirecciones; 0 fallos**. Las rutas `/`, `/index.html` y `/api/auth` deben devolver 200 con portada/estado sin autenticar; los recursos de la villa, API, contenido, editor y borradores, 401. La prueba es GET anonima, no incluye PIN, cookies ni escritura en D1.

Resultado esperado PRD: **11/11 verificadas; 0 redirecciones; 0 fallos**. Si TEST falla, RESTABLECER INMEDIATAMENTE Cloudflare Access SOLO en TEST y no publicar borradores. Un redirect 302 a Access significa que la capa anterior sigue presente, NO que la barrera PIN del Worker haya sido verificada externamente.

## Paso 6 - Trabajar con los borradores privados del calendario en TEST

Solo DESPUES de obtener el resultado 13/13, para publicar editor y borradores detras del PIN:

```bash
export NODE_USE_SYSTEM_CA=1
export MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO
bash scripts/deploy_test.sh --drafts
```

El build comprueba nuevamente el Worker TEST remoto con el probe anonimo antes de incluir material editorial. Para Builds de GitHub en `test`, configurar como Build Variables **solo tras la verificacion**:

- `MISTERA_TEST_DRAFTS=1`
- `MISTERA_TEST_PIN_VERIFIED=PIN_TEST_VERIFICADO`

No son Secret ni contienen el PIN: son attestaciones de seguridad. Si no se configuran, el modo TEST continua seguro y saneado, sin editor ni borradores. No usar el marcador antiguo `MISTERA_ACCESS_VERIFIED`; ya no aplica.

No utilizar `node scripts/verify_test_sync.mjs` sin adaptacion: era una prueba de progreso remoto anterior al PIN y no envia cookie. Para el flujo de autenticacion usar `qa_test_auth_v41.mjs` y `qa_test_private_gate_v41.mjs`.

## Control de cambios y ramas

- Cambios V41 solo en `wrangler.test.jsonc`, `worker/private-access.js` (comentario), `scripts/ci_build_test.sh`, `scripts/build_worker_release.mjs`, README y dos QA nuevos; sin modificaciones en configuracion PRD, PIN real o D1.
- Hay cambios locales V40 que fueron desplegados manualmente pero no necesariamente confirmados en Git. Revisar `git status -sb`, commitear V40/V41 a `test` y verificar el Build solo cuando TEST este protegido; nunca hacer `git push origin main` directo.
- PRD V40 sigue publicado por Wrangler manual. Promocionar despues mediante PR revisado `test` -> `main`, cuidando que no se publiquen borradores ni se sobrescriba el Worker existente.
