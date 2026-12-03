# MISTERA V45 - Dia 03: carrusel y combo fotografico

Estado: fuente preparada para TEST. **No desplegada en Cloudflare por ChatGPT.**
Publicacion editorial: `day=3` continua `BORRADOR`; los dias 01 y 02 siguen `PUBLICADO`.

## Experiencia aprobada para TEST

1. Se conserva la entrada romantica `Alerta de antojito` y el boton `Preparar mi sorpresa`.
2. Un carrusel circular de tres fotografias originales muestra solamente los nombres `Clasica`, `Royal` y `Parrillera` (acentos en la aplicacion), con botones anterior/siguiente, teclado y deslizamiento tactil a izquierda/derecha. La foto principal usa siempre el mismo contenedor, sin estirar ni deformar.
3. Segunda pantalla: fotografia real de las papitas y boton `Agregar papitas`.
4. Tercera pantalla: fotografia real de la Inca Kola y boton `Agregar gaseosa`.
5. Al completar la gaseosa se guarda la eleccion y aparece inmediatamente la composicion final: papitas a la izquierda, hamburguesa escogida al centro, Inca Kola a la derecha. El texto identifica `Hamburguesa [NOMBRE] + Papas + Inca Kola` y dice:

> Hoy toca cita de hamburguesitas con sus papitas y su Inca Kolita, ponte muy linda para nuestra salida de hoy 💖🐣🐥💝
> Te amo mucho ✨🥰

6. La composicion ya no muestra el nombre de la aplicacion ni descargos o mensajes tecnicos. El vale queda accesible desde `Mis vales y cupones`.
7. En TEST privado puede volver a elegir sin restablecer las casas anteriores. La seleccion de la primera ejecucion se registra en el progreso existente de dia 03.

## Recursos originales aportados por el propietario

- `public/assets/sorpresas/dia-03/clasica.webp`
- `public/assets/sorpresas/dia-03/royal.webp`
- `public/assets/sorpresas/dia-03/parrillera.webp`
- `public/assets/sorpresas/dia-03/papitas.webp`
- `public/assets/sorpresas/dia-03/inca-kola.webp`

Archivos originales preservados sin retoques de pixeles. Presentacion dimensionada por CSS, `object-fit: contain`.

## Compatibilidad y seguridad

- No cambia PIN, secretos de Worker, D1, calendario ni imagenes de las casas.
- Se mantiene el mismo identificador de progreso `d03-combo`; no se borra la seleccion previa.
- La migracion V45 actualiza solo el texto del regalo 03 en los borradores privados anteriores; no restablece recompensas.
- `scripts/build_worker_release.mjs` reconoce referencias versionadas `?v=45` y retira el JS/CSS/fotos del dia 03 en PRD mientras siga en borrador.
- La compilacion y el QA de TEST deben verificar las tres pantallas, gestos, guardado, carga de fotos, no filtracion a PRD y funcionamiento sin el parametro de pruebas.

## Validacion local realizada

- `node scripts/qa_v45_day03.mjs`: PASS.
- `node scripts/qa_v44_regression.mjs`: PASS.
- Builds aislados TEST borradores / PRD: PASS; PRD sin contenido ni archivos del dia 03.
- No se han realizado publicaciones remotas ni operaciones D1.
