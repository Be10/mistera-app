# MISTERA - DIA 03 | Mision: el combo de mi pollita

Fecha editorial: 2026-12-03. Estado: **contenido y experiencia V45 aprobados por el propietario para PRD el 03/12/2026**.
Publicacion: **APROBADO PARA PRD V46**; el despliegue en Cloudflare requiere ejecutar `deploy_prd.sh` desde el terminal autenticado (ver CAMBIOS_MISTERA_V46.md).

## Decision confirmada por el usuario

- Reemplazar el contenido anterior del dia 03 (notita y foto de Navidad) por **un combo personal de Bembos**.
- Hamburguesa a elegir: **Clasica, Royal o Parrillera**.
- Acompanamiento: **papitas y bebida**.
- El vale es **personal, obsequiado por el pollito**, no un cupon emitido por Bembos ni un descuento para ingresar en caja.
- No inventar precios, volumen de bebida, condiciones de canje, fecha de caducidad ni sucursal. Preguntar/definir solo si es relevante al publicar.

## Propuesta recomendada: minijuego 'Arma tu combo'

1. Entrada en casa 03. Texto: 'Alerta: ¡una pollita preciosa tiene un antojito! ¿Me ayudas a preparar su sorpresa? ♥'. Accion: 'Preparar mi sorpresa'.
2. Aparece una bolsita ilustrada y tres espacios vacios: hamburguesa, papitas y bebida. Animaciones discretas, sonido opcional.
3. Ella elige una de tres tarjetas: Clasica / Royal / Parrillera. La escogida entra animadamente en la bolsa. No hay respuestas incorrectas.
4. Las papitas y la bebida se agregan al combo al pulsar sus iconos (dos interacciones divertidas y breves). La bolsa se ilumina, sin fuegos artificiales excesivos.
5. Se revela el vale privado: 'Vale por un combo Bembos para mi pollita', incluyendo la hamburguesa elegida, papitas y bebida. Remate: 'Hoy te consiento yo. Te amo mucho. ♥'.
6. Guardar el vale en 'Mis vales y cupones'. Permitir reabrirlo sin repetir el minijuego. Marcar canjeado solo tras confirmacion explicita; no registrar canje automaticamente.

## Condiciones tecnicas para implementar en TEST

- No repetir el raspar del dia 01 ni el acertijo del dia 02. Duracion objetivo: 45-75 segundos.
- Persistir seleccion de hamburguesa y desbloqueo en progreso del dia 03; no alterar los dias 01/02 ni el registro de bienvenida.
- Diseño movil vertical, tactil, botones grandes, accesibilidad y movimiento reducido. Si faltan fotos de producto, usar ilustraciones originales neutras sin hacer pasar el vale por promocion oficial.
- El menu publico de Bembos confirma combos Clasica, Royal y Parrillera con papas y bebida, pero la disponibilidad de sucursal y sus variantes se verifican al comprar.
- Aprobada la publicacion en V46: cambiar unicamente `publicationStatus` del dia 03 a `PUBLICADO`, con QA de PRD y despliegue independiente.
- No comprometer claves, tokens ni secretos Cloudflare en SharePoint/Git.

## Revision actual V45

Aprobado para probar en TEST: carrusel infinito con fotos reales Clásica / Royal / Parrillera, papitas e Inca Kola, presentacion final del trio y dedicatoria romantica exacta. No mostrar textos tecnicos ni la marca de la aplicacion en la sorpresa. Las cinco fotos originales se conservan sin alterar.

## Aprobacion completada y paso de despliegue pendiente

- El usuario aprobo V45 y solicito publicar ahora la sorpresa 03 en PRD.
- Definir si el vale es para canjear hoy o en otra fecha; por defecto no inventar fecha de vencimiento.
- Las pruebas locales de V45 verifican guardado, galeria y aislamiento; el despliegue real en TEST requiere aprobacion de uso del terminal por el propietario.


## Publicacion aprobada (03/12/2026)

El usuario aprobo expresamente pasar la experiencia V45 a PRD: Clásica/Royal/Parrillera, papitas e Inca Kola con el mensaje romántico establecido. El día 03 pasa a PUBLICADO. Los días 04–25 permanecen BORRADOR; los días 01–02 y D1 no cambian. Despliegue real de Cloudflare pendiente de ejecución autorizada desde Git Bash y QA 11/11.
