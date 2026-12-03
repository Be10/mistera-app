# MISTERA V43 - Dia 03, combo Bembos (BORRADOR TEST)

Fecha editorial: 2026-12-03.
Estado: IMPLEMENTADO EN CODIGO, NO PUBLICADO EN WORKERS, PENDIENTE DE PRUEBA Y APROBACION.

## Contenido confirmado

- Sustituye la notita/foto anterior del dia 03 por un combo Bembos para la pollita.
- Hamburger elegible: Clasica, Royal o Parrillera; siempre con papitas y bebida.
- Vale personal del emisor; NO es un cupon emitido por Bembos.
- No se establece sucursal, precio, vencimiento, horario ni condiciones comerciales.
- El dia 03 permanece `publicationStatus=BORRADOR` en ambos archivos de datos.

## Experiencia de cinco escenas

1. Entrada: una mision de antojito.
2. Tres tarjetas tactiles para elegir hamburguesa.
3. Agregar papitas.
4. Agregar bebida y revisar la seleccion, con opcion de cambiarla.
5. Revelar el vale; se guarda en `Mis vales y cupones`.

La eleccion se registra al revelar el vale (`d03-combo`) y se muestra al reabrir.
El canje requiere confirmacion explicita; nunca se marca canjeado automaticamente.

## Cambios tecnicos

- `public/mistera-day03.js` y `.css`: minijuego responsive, accesible y con reduced motion.
- `public/data/sorpresas-2026.js` y `public/content/sorpresas-2026.json`: solo cambia el dia 03.
- `public/surprises-experience.js`: habilita exclusivamente el borrador D03 en TEST con `?mistera-pruebas=1`.
- `public/surprises-store.js`: en la simulacion TEST usa el borrador D03 de la version actual, no la nota antigua del navegador.
- `public/app.js`: vales independientes en simulacion TEST, detalle dinamico con seleccion real, refresco tras fusion de progreso remoto.
- `public/index.html`: incluye modulo y estilos de D03.
- `scripts/build_worker_release.mjs`: excluye el JS, CSS y contenido del D03 de PRD y TEST sanitizado mientras no este publicado.
- `scripts/qa_v43_day03.mjs`: pruebas funcionales sin red ni D1.

## Seguridad y publicacion

- Dia 01, dia 02, dia 04-25, bienvenida, PIN y bases D1 no fueron cambiados.
- Los builds normales solo publican dias 01 y 02. El modulo del D03 no se entrega en PRD sin autorizacion editorial.
- Para ver la experiencia completa en TEST usar `bash scripts/deploy_test.sh --drafts` SOLO despues de 13/13 PASS en la barrera PIN de TEST.
- `--drafts` publica otros borradores en el Worker TEST protegido por PIN. Nunca usar este flag en PRD.
- No subir V43 a la rama `main`, desplegar PRD ni cambiar `publicationStatus` hasta aprobar la experiencia.
- El merge de V40-V42 se debe hacer como PR separado ANTES del futuro commit de V43.
