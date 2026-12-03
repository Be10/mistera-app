# MISTERA - DIA 03 | Mision: el combo de mi pollita

Fecha editorial: 2026-12-03. Estado: **contenido del regalo definido por el propietario; mecanica propuesta para aprobacion**.
Publicacion: **BORRADOR - NO PUBLICAR EN PRD**. La experiencia del dia 03 no esta implementada aun.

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
- Mantener publicationStatus=BORRADOR y prohibir mostrar el dia 03 en PRD hasta aprobacion editorial, QA y despliegue independiente.
- No comprometer claves, tokens ni secretos Cloudflare en SharePoint/Git.

## Pendiente de aprobacion

- Confirmar la propuesta de minijuego 'Arma tu combo' y texto definitivo del vale antes de implementarlo.
- Definir si el vale es para canjear hoy o en otra fecha; por defecto no inventar fecha de vencimiento.
- Cuando se apruebe, desarrollar en TEST, verificar persistencia de la eleccion, guardar el vale en el dock, y validar PRD antes de publicar.
