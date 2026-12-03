# MISTERA V42 — Corrección del bloqueo «Reintentar carga»

**26 de noviembre de 2026.** Fuente: `Documentos/Mistera_App/MISTERA_Codigo`.

## Incidencia y diagnóstico

En PRD, la destinataria pudo entrar un día, pero en el siguiente ingreso la pantalla de carga mostró «Reintentar carga». El código anterior activaba ese botón si FALLABA o agotaba el tiempo de **cualquiera** de los sonidos marcados como obligatorios, incluyendo el MP3 musical (~15 MB), el audio de chimenea de cinco minutos y otros efectos. Además, la carga completa esperaba a todas las imágenes y sonidos secundarios, incluso si solo la villa y el motor de interacción eran necesarios para mostrar el mundo.

La causa concreta del intento fallido **no se ha identificado mediante un log de ese dispositivo**, pero estas dependencias obligatorias son una vulnerabilidad reproducible del flujo de inicio; la corrección elimina la clase de bloqueo por audio lento/no disponible.

## Cambios

- `public/mistera-loader.js`: la barrera inicial ahora exige solo **villa base, árbol base y motor de escena**. El resto (música, audio de chimenea, efectos, imágenes secundarias y medios del día) queda como carga oportunista posterior, sin bloquear la entrada ni la carta. Se elimina, además, la lectura duplicada del archivo completo de chimenea desde el cargador: el reproductor ya solicita sus datos.
- `public/mistera-loader.js`: las ilustraciones críticas obtienen **un** reintento automático con límite; una falla verdaderamente esencial conserva un botón «Volver a intentar», en lugar de un bucle silencioso. No se activa ninguna apertura de regalo por sí sola.
- `public/index.html`: la URL `mistera-loader.js?v=42` evita reutilizar la versión obsoleta del JS almacenada en el navegador tras la actualización de PRD.
- `public/bootstrap-diagnostics.js`: los errores de arranque en línea dejan de sugerir extraer ZIP o ejecutar archivos `.bat` obsoletos.
- `scripts/qa_v42_loader.mjs`: pruebas aisladas sin red y sin credenciales que simulan audio que nunca responde, imágenes opcionales fallidas, fallo transitorio recuperable de villa y fallo persistente de villa.

## Pruebas ejecutadas en un proyecto aislado

- `node scripts/qa_v42_loader.mjs` → PASS.
- `node scripts/qa_v38_welcome.mjs` → PASS.
- `node scripts/qa_v37_welcome.mjs` → PASS.
- `node --check public/mistera-loader.js` → PASS.
- `node --check public/bootstrap-diagnostics.js` → PASS.

La compilación integral y la comprobación contra el Worker Cloudflare real se realizan desde el repositorio local del propietario, que contiene los recursos completos y la sesión Wrangler.

## Controles y alcance

- No se editan `worker/index.js`, `worker/private-access.js`, los secretos, ningún archivo `wrangler.*`, la base D1, las cookies, la sincronización de progreso ni el texto de bienvenida.
- PRD sigue usando PIN y `run_worker_first:true`; solo se publican los días 01 y 02 hasta nueva decisión editorial.
- TEST y PRD continúan independientes. Ningún cambio se publica en Cloudflare por actualizar OneDrive.
- Un fallo total de red, de scripts del núcleo o de las dos imágenes esenciales todavía puede requerir recuperar la conexión. No es posible garantizar funcionamiento cuando fallan los recursos indispensables.

Ver `GUIA_FIX_CARGA_PRD_V42.md` antes de publicar.
