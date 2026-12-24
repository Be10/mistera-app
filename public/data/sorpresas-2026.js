window.MISTERA_SURPRISES_SEED = {
  "schemaVersion": 1,
  "revision": "V33",
  "calendarYear": 2026,
  "timezone": "America/Lima",
  "environment": "BORRADOR_LOCAL",
  "privacy": "NO_PUBLICAR",
  "updatedBy": "plan inicial del usuario",
  "days": [
    {
      "day": 1,
      "date": "2026-12-01",
      "unlockAt": "2026-12-01T00:00:00-05:00",
      "title": "Raspa y descubre: una tarde de cine",
      "description": "Raspadita que revela la película Los juegos del hambre: Amanecer en la cosecha; después, las entradas para ir juntos al cine el 1 de diciembre.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "SCRATCH_CINE",
      "minigameType": "scratch",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "",
      "mediaPending": [],
      "blocks": [
        {
          "type": "scratch",
          "title": "Una película nos espera",
          "body": "Raspa para descubrir qué veremos juntos.",
          "image": "",
          "audio": "",
          "video": "",
          "requires": "",
          "transition": "fade",
          "effect": "soft",
          "audioBehavior": "inherit",
          "message": "Los juegos del hambre: Amanecer en la cosecha",
          "threshold": 0.42,
          "coverText": "Raspa para descubrir",
          "mediaLabel": "Portada de la película pendiente (recurso autorizado)",
          "id": "d01-01"
        },
        {
          "type": "reveal",
          "title": "La película sorpresa",
          "body": "Los juegos del hambre: Amanecer en la cosecha",
          "image": "",
          "audio": "",
          "video": "",
          "requires": "d01-01",
          "transition": "fade",
          "effect": "soft",
          "audioBehavior": "inherit",
          "mediaLabel": "Portada oficial pendiente",
          "id": "d01-02"
        },
        {
          "type": "tickets",
          "title": "Nuestras entradas al cine",
          "body": "Dos entradas para ir juntos al cine el 1 de diciembre.",
          "image": "",
          "audio": "",
          "video": "",
          "requires": "d01-01",
          "transition": "fade",
          "effect": "soft",
          "audioBehavior": "inherit",
          "date": "2026-12-01",
          "status": "PENDIENTE_RECURSO",
          "mediaLabel": "Entradas reales pendientes de adjuntar",
          "id": "d01-03"
        }
      ],
      "specialExperience": "cinema-v33",
      "cinema": {
        "cover": "assets/sorpresas/dia-01/Cover.jpg",
        "overlay": "assets/sorpresas/dia-01/Title.png",
        "poster": "assets/sorpresas/dia-01/Movie_Cover.jpg",
        "scratchInstruction": "Raspa con tu dedito para descubrir lo que nos espera…",
        "scratchCoverText": "RASPA AQUÍ ✨",
        "scratchThreshold": 0.68,
        "flipPrompt": "Toca la tarjeta para descubrir un mensaje ❤️",
        "letter": "Quiero empezar el primer día de Diciembre contigo, así que hoy nos toca una tarde de cine, vayamos a ver juntos esta película que tanto deseábamos ver.",
        "movie": "LOS JUEGOS DEL HAMBRE: AMANECER EN LA COSECHA",
        "date": "2026-12-01",
        "time": "06:30 PM",
        "room": "03",
        "seats": "H09 💝 H10",
        "ticketNote": "Una película, dos asientos y una tarde juntos. ❤️"
      }
    },
    {
      "day": 2,
      "date": "2026-12-02",
      "unlockAt": "2026-12-02T00:00:00-05:00",
      "title": "Una búsqueda muy dulce",
      "description": "Acertijo para encontrar Blancaflor Picoteo; marcar Encontrado desbloquea una notita romántica.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "ACERTIJO_REGALO",
      "minigameType": "riddle",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "",
      "mediaPending": [],
      "blocks": [
        {
          "type": "riddle",
          "title": "¿Dónde está tu regalo?",
          "body": "El acertijo será escrito por el emisor. No se ha configurado la respuesta.",
          "image": "",
          "audio": "",
          "video": "",
          "requires": "",
          "transition": "fade",
          "effect": "soft",
          "audioBehavior": "inherit",
          "question": "",
          "answer": "",
          "hint": "",
          "id": "d02-01"
        },
        {
          "type": "physical",
          "title": "Encuentra Blancaflor Picoteo",
          "body": "Trocitos de panetón cubiertos de chocolate.",
          "image": "",
          "audio": "",
          "video": "",
          "requires": "d02-01",
          "transition": "fade",
          "effect": "soft",
          "audioBehavior": "inherit",
          "item": "Blancaflor Picoteo",
          "foundLabel": "Ya lo encontré",
          "id": "d02-02"
        },
        {
          "type": "letter",
          "title": "Una notita para mi pollita",
          "body": "",
          "image": "",
          "audio": "",
          "video": "",
          "requires": "d02-02",
          "transition": "fade",
          "effect": "soft",
          "audioBehavior": "inherit",
          "mediaLabel": "Carta romántica pendiente",
          "id": "d02-03"
        }
      ],
      "specialExperience": "secret-v33",
      "secret": {
        "openPrompt": "Toca esta cartita para descubrir tu acertijo",
        "riddle": "No todo tesoro brilla,\nni todo secreto tiene llave.\nA veces, para encontrar algo,\nbasta mirar donde nadie sabe.\n\nA un costado de nuestra mesa,\ndonde hay mucho por guardar,\nun pequeño secreto, desde lo alto,\naguarda a que lo vengas a encontrar. ❤️",
        "hints": [
          "No necesitas entrar a la cocina, pero estás muy cerquita.",
          "Mira a la izquierda de nuestra mesa del comedor, donde descansan los platos, tazas y vasos.",
          "Tu sorpresa está un poquito más arriba. 💗"
        ],
        "foundNote": "¡Lo encontraste, mi pollita! 🥰\n\nQuería sorprenderte con este dulcecito peculiar, porque sé que te llamó la atención. Aunque hoy el regalo sea de chocolate, lo más dulce de mis días sigue siendo compartirlos contigo, mi vida. 🤗💗\n\nEspero haberte sacado una sonrisita, mi esposita hermosa. ✨\n\nTe amo muchísimo, mi pollita. 💝"
      }
    },
    {
      "day": 3,
      "date": "2026-12-03",
      "unlockAt": "2026-12-03T00:00:00-05:00",
      "title": "Misión: el combo de mi pollita",
      "description": "Una hamburguesita Bembos a elegir, con papitas e Inca Kola para nuestra cita.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "COMBO_BEMBOS",
      "minigameType": "choice",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Aprobado para PRD por el usuario el 03/12/2026; carrusel y vale V45.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d03-combo",
          "type": "combo",
          "title": "Arma tu combo",
          "body": "",
          "requires": ""
        },
        {
          "id": "d03-vale",
          "type": "voucher",
          "title": "Una hamburguesita para mi pollita 🍔❤️",
          "body": "Hamburguesa a elección + Papas + Inca Kola",
          "requires": "d03-combo"
        }
      ],
      "specialExperience": "combo-bembos-v43",
      "combo": {
        "intro": "Una pollita preciosa tiene un antojito. ¿Me ayudas a preparar su sorpresa? ❤️",
        "burgers": [
          "Clásica",
          "Royal",
          "Parrillera"
        ],
        "extras": [
          "Papas",
          "Inca Kola"
        ],
        "voucherTitle": "Una hamburguesita para mi pollita 🍔❤️",
        "voucherMessage": "Hoy toca cita de hamburguesitas con sus papitas y su Inca Kolita, ponte muy linda para nuestra salida de hoy 💖🐣🐥💝\nTe amo mucho ✨🥰",
        "issuer": "Tu pollito"
      }
    },
    {
      "day": 4,
      "date": "2026-12-04",
      "unlockAt": "2026-12-04T00:00:00-05:00",
      "title": "Un secreto para mi pollita",
      "description": "Carta misteriosa, busqueda de un regalo fisico, tres pistas opcionales y nota final sin revelar su identidad.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "hints",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 04 aprobado para PRD el 04/12/2026. Cancion anterior reservada para otra sorpresa sin asignar.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d04-intro",
          "type": "letter",
          "body": "Hoy preparé un pequeño secreto pensando en ti. No te diré qué es… pero me hace muchísima ilusión que lo descubras. 🥹❤️\n\n¿Lista para una pequeña sorpresa? ✨",
          "requires": ""
        },
        {
          "id": "d04-search",
          "type": "letter",
          "body": "Ve a nuestra habitación y busca tu regalo por allí... 💖🤭.",
          "requires": "d04-intro"
        },
        {
          "id": "d04-final",
          "type": "letter",
          "body": "Mi pollita, este pequeño detalle lo hice con muchísimo cariño para ti, espero que te saque una sonrisa tan bonita como las que me regalas cada día. 💝✨🥰\n\nTe amo mi pollita hermosa ❤️🐣",
          "requires": "d04-found"
        }
      ],
      "specialExperience": "secret-day04-v47",
      "day04": {
        "intro": "Hoy preparé un pequeño secreto pensando en ti. No te diré qué es… pero me hace muchísima ilusión que lo descubras. 🥹❤️",
        "question": "¿Lista para una pequeña sorpresa? ✨",
        "search": "Ve a nuestra habitación y busca tu regalo por allí... 💖🤭.",
        "hints": [
          "Cerca de la ventana, pero no tanto... 🪟✨",
          "Gira a la izquierda para acercarte un poquito más 🫣💕",
          "Nuestra cómoda tiene cositas 💝👀"
        ],
        "foundNote": "Mi pollita, este pequeño detalle lo hice con muchísimo cariño para ti, espero que te saque una sonrisa tan bonita como las que me regalas cada día. 💝✨🥰\n\nTe amo mi pollita hermosa ❤️🐣",
        "labels": {
          "reveal": "Descubrir sorpresa",
          "hint": "Ver pista",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 5,
      "date": "2026-12-05",
      "unlockAt": "2026-12-05T00:00:00-05:00",
      "title": "Nuestro mesesito de espositos ❤️",
      "description": "Video de aniversario, fotografía de boda y carta reversible; sorpresa final privada.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "ANIVERSARIO_VIDEO_CARTA",
      "minigameType": "flip",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 05 aprobado para PRD el 05/12/2026; V50 validada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d05-aniversario",
          "type": "anniversary",
          "requires": ""
        }
      ],
      "specialExperience": "anniversary-day05-v49",
      "anniversary": {
        "video": "assets/sorpresas/dia-05/intro.mp4",
        "photo": "assets/sorpresas/dia-05/foto-boda.webp",
        "cat": "assets/sorpresas/dia-05/gatito.webp",
        "foods": {
          "trio": "assets/sorpresas/dia-05/trio-marino.webp",
          "causa": "assets/sorpresas/dia-05/causa-pulpo.webp",
          "incaKola": "assets/sorpresas/dia-05/inca-kola.webp"
        },
        "letter": [
          "Feliz mesesito, mi pollita preciosa💝🐣",
          "Hoy cumplimos un mes más juntos, ya son 19 meses de espositos. 🥹💍",
          "Y aunque el tiempo pasa, hay algo que nunca cambia: lo feliz que me hace tenerte a mi lado. 💖",
          "Gracias por cada abrazo, cada besito, cada sonrisa y cada momento bonito que compartimos. No sabes lo mucho que amo construir nuestro futuro juntos. 💖🐣🐥💝",
          "Te amo muchísimo mi pollita. ✨💞🐣"
        ],
        "surpriseMessage": [
          "Hay una sorpresita más para ti... 💕",
          "Pero esta vez no tendrás que resolver acertijos ni buscar pistas.",
          "Solo quiero que disfrutes de este pequeño momento que preparé pensando en ti. 🥰",
          "Más tardecito tendrás tu sorpresa. ❤️"
        ],
        "labels": {
          "continue": "Continuar",
          "reveal": "Descubrir sorpresa"
        }
      }
    },
    {
      "day": 6,
      "date": "2026-12-06",
      "unlockAt": "2026-12-06T00:00:00-05:00",
      "title": "Tres cositas que adoro de ti",
      "description": "Tres corazones navidenos reversibles con mensajes romanticos y un detalle fisico sin revelar.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "TRES_CORAZONES",
      "minigameType": "flip",
      "animation": "soft-float",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 06 aprobado expresamente para PRD el 06/12/2026. V52 validada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d06-hearts",
          "type": "three-hearts",
          "requires": ""
        }
      ],
      "specialExperience": "three-hearts-day06-v52",
      "day06": {
        "heart": "assets/sorpresas/dia-06/corazon-navideno.webp",
        "intro": [
          "Mi hermosa pollita 💝🐣",
          "Hoy quiero verte sonreír. 🤭💕",
          "Toca los corazoncitos y descubre lo que adoro de ti."
        ],
        "hearts": [
          "Adoro cómo tu sonrisita enchina tus ojitos al reír 💖🤭",
          "Adoro verte dormir y despertar conmigo cada día 💞🤗",
          "Adoro compartir nuestros sueños e imaginarnos un futuro juntos 💝🥹"
        ],
        "surprise": [
          "¡Una cosita más! 🤭❤️",
          "Hoy también tengo un detallito para ti, porque me encanta consentirte.",
          "Descubre tu sorpresita al ver nuestro arbolito 🎄 y ven por un abrazo de tu pollito. 🥰💕"
        ],
        "confirmLabel": "Ya abrí mi regalito ❤️",
        "final": [
          "Espero que te guste y sea útil para ti, mi pollita. 💝🐣",
          "Más sorpresas están en camino, solo ten un poquito más de paciencia. 🤭",
          "Te amo muchísimo 💝✨"
        ]
      }
    },
    {
      "day": 7,
      "date": "2026-12-07",
      "unlockAt": "2026-12-07T00:00:00-05:00",
      "title": "Una sorpresita para mi pollita",
      "description": "Una carta, una pequeña búsqueda y una notita romántica después de encontrar el regalo.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 07 aprobado expresamente para PRD el 06/12/2026. V54 validada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d07-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day07-v54",
      "day07": {
        "intro": [
          "Mi pollita 💝🐣",
          "Hoy también preparé una sorpresita para ti, espero que te anime un poquito y te haga sentir más navideñita. 🤭💕",
          "¿Vamos por tu sorpresita? 💖"
        ],
        "search": [
          "Hay algo esperándote en tu rinconcito, donde te sientas a trabajar algunas veces. 💖🥹",
          "¡Ve a tu mesita, mi pollita! 🥰"
        ],
        "final": [
          "Lo escogí pensando en ti con muchísimo amor, sé que este aroma te va a encantar 💖🥹.",
          "Te amo mucho mi pollita hermosa. 💝🐣✨"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔍🐣",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 8,
      "date": "2026-12-08",
      "unlockAt": "2026-12-08T00:00:00-05:00",
      "title": "Una pequeña sorpresa para compartir",
      "description": "Carta romantica, busqueda breve con dos pistas opcionales y una notita despues de encontrar el regalo.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 08 aprobado expresamente para PRD el 07/12/2026. V56 validada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d08-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day08-v56",
      "day08": {
        "intro": [
          "Mi dulce pollita 💝🐣",
          "Hoy escondí algo para ti en algún rinconcito de nuestra casita. 🤭💕",
          "No está lejos, pero tendrás que buscar un poquito.",
          "¿Quieres encontrarla? ❤️"
        ],
        "search": [
          "Hay un pequeño secreto esperando por ti en nuestra sala. 💝",
          "Cerca del sillón, mira con atención... 💞🧐"
        ],
        "hints": [
          "Donde nuestra Nessita disfruta el sol, es donde se aprecia mejor 💞😸",
          "Para tu regalo encontrar, tras las cortinas debes mirar 🌌✨"
        ],
        "final": [
          "¡Lo encontraste, mi pollita! 🥰💝",
          "Hoy quería que compartiéramos algo nuevo juntitos.",
          "Me hace mucha ilusión que sigamos descubriendo cositas por primera vez, porque hasta los momentos más sencillos se vuelven especiales cuando los vivo contigo. 🥹💕",
          "Te amo muchísimo, mi esposita hermosa. 💝🐣✨"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔍💕",
          "hint": "Ayuda",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 9,
      "date": "2026-12-09",
      "unlockAt": "2026-12-09T00:00:00-05:00",
      "title": "Un detallito pensado en ti",
      "description": "Carta romántica, búsqueda y mensaje final tras encontrar un regalo físico.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 09 aprobado expresamente para PRD el 07/12/2026; experiencia V58 validada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d09-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day09-v58",
      "day09": {
        "intro": [
          "Mi pollita tiernita 💝🐣",
          "Hoy te espera una nueva sorpresita. 😊💕",
          "Siempre pienso en las pequeñas cositas que puedes necesitar, espero que esta sea una de ellas. ❤️🥹",
          "¿Vamos a descubrirla? ❤️"
        ],
        "search": [
          "Nuestro arbolito hoy guarda un pequeño secreto para ti. 🎄🤭",
          "Acércate y mira debajo de sus ramitas, mi pollita. 💖✨"
        ],
        "final": [
          "¡Lo encontraste, mi pollita! 🥰💝",
          "Lo escogí pensando en ti y en esas pequeñas cosas que pueden hacer tus días un poquito más fáciles. 💖",
          "Espero que te guste mucho y te sea útil, mi nenita. 🥹💕",
          "Te amo muchísimo 💝🐣✨"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🎁",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 10,
      "date": "2026-12-10",
      "unlockAt": "2026-12-10T00:00:00-05:00",
      "title": "Un secretito navideño",
      "description": "Búsqueda navideña con tres pistas opcionales y una carta final tras encontrar el regalo.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "hints",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 10 aprobado expresamente para PRD el 07/12/2026. V60 aprobada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d10-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day10-v60",
      "day10": {
        "intro": [
          "Mi pollita navideñita 💝🐣",
          "Entre luces y magia navideñita,\nte tengo preparada una sorpresita. 🎄❤️",
          "¿Quieres encontrarla? 🤭💕"
        ],
        "search": [
          "En nuestra sala comienza esta misión,\nmira a tu alrededor y presta mucha atención. 💝🧐"
        ],
        "hints": [
          "Debes concentrarte en buscar,\ndonde recién terminamos de decorar. 🤭💕",
          "En alguno de sus rincones,\nes donde tu regalito se esconde. ✨💝",
          "Si abres el primer cajoncito, te vas a desilusionar,\npero si intentas de nuevo, entonces lo vas a encontrar. 🤭❤️"
        ],
        "final": [
          "¡Lo encontraste, mi pollita preciosa! 🥰💝",
          "Hoy nos toca probar algo nuevo juntos, quiero hacer que cada día de esta Navidad tenga un poquito de magia para ti. 🎄✨",
          "Te amo muchísimo. ❤️🐣"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🎁🔍",
          "hint": "Ayuda 💡",
          "found": "Ya lo encontré 💝"
        }
      }
    },
    {
      "day": 11,
      "date": "2026-12-11",
      "unlockAt": "2026-12-11T00:00:00-05:00",
      "title": "Un detallito para mi esposita",
      "description": "Una carta romántica, una pequeña búsqueda y una nota tras encontrar el regalo físico.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 11 aprobado expresamente para PRD el 10/12/2026; experiencia V62 validada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d11-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day11-v62",
      "day11": {
        "intro": [
          "Mi esposita bonita 💝🐣",
          "Hoy tengo otro mini regalito para ti, porque me encanta consentirte siempre. 🤭💕",
          "Hasta los detallitos más sencillos también pueden llevar muchísimo amor. 🥹💖",
          "¿Quieres descubrir tu sorpresita? ❤️"
        ],
        "search": [
          "En nuestro nidito hay un rinconcito especial, donde mi pollita a veces se pone a trabajar. 🐣💕",
          "Acércate a tu mesita y mira con atención, allí te espera tu regalito preparado con mucho amor. 🤭💝"
        ],
        "final": [
          "¡Otra sorpresita para mi pollita! 🥰💝",
          "Lo escogí pensando mucho en ti. 💕",
          "Me hace feliz poder compartir estos pequeños detalles contigo, porque tú te mereces muchas cositas bonitas, mi amorcita. 💝🥹",
          "Te amo muchísimo. 💝🐣✨"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🎁",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 12,
      "date": "2026-12-12",
      "unlockAt": "2026-12-12T00:00:00-05:00",
      "title": "Un secretito para descubrir juntitos",
      "description": "Carta, busqueda romantica con dos pistas opcionales y nota final tras encontrar una sorpresa fisica, sin spoilers.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 12 aprobado expresamente para PRD el 10/12/2026; experiencia V64 validada en TEST.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d12-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day12-v64",
      "day12": {
        "intro": [
          "Mi pollita curiosita 💝🐣",
          "Hoy escondí otra pequeña sorpresita para ti en nuestra casita. 🤭💕",
          "Tendrás que observar con mucha atención.",
          "¿Vamos a buscarla, mi amor? ❤️"
        ],
        "search": [
          "Cerca de donde compartimos nuestras comiditas, hay una sorpresa esperando por mi pollita. 🥹💝",
          "Mira a tu alrededor con atención... 🤭✨"
        ],
        "hints": [
          "Donde un hermoso paisaje empieza,\nestarás más cerca de lo que piensas. 🌳💕",
          "Si a simple vista no la puedes encontrar,\ndetrás de la cortina tendrás que mirar. ✨😊"
        ],
        "final": [
          "¡Lo encontraste, mi pollita preciosa! 🥰💝",
          "Hoy tenemos otra cosita nueva por descubrir juntitos. 🤭💕",
          "Me encanta que sigamos viviendo nuevas experiencias, aunque sean pequeñitas, porque cada primera vez contigo se convierte en un recuerdo bonito. 🥹💖",
          "Te amo muchísimo. 💝🐣✨"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔍💕",
          "hint": "Ayuda 💡",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 13,
      "date": "2026-12-13",
      "unlockAt": "2026-12-13T00:00:00-05:00",
      "title": "Un detallito escogido para ti",
      "description": "Carta romantica, busqueda breve y mensaje final tras encontrar el regalo fisico, sin spoilers.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 13 aprobado para PRD el 11/12/2026; experiencia V66 validada en TEST y publicacion V67.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d13-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day13-v66",
      "day13": {
        "intro": [
          "Mi pollita consentida 💝🐣",
          "Hoy también tengo una cosita que escogí pensando especialmente en ti. 🤭💕",
          "Espero que te guste mucho, mi amorcito.",
          "¿Lista para buscar tu sorpresita? ❤️"
        ],
        "search": [
          "En nuestra alacena, donde reposan las especias,",
          "encontrarás un regalito saludable escondido. 🤭💕"
        ],
        "final": [
          "¡Lo encontraste, mi pollita! 🥰💝",
          "Escogí este detallito pensando que te gustaría algo saludable para variar un poco, sé que te gustó la última vez, espero que lo disfrutes. 🥹💕",
          "Te amo con todo mi corazoncito. 💝🐣✨"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔍💕",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 14,
      "date": "2026-12-14",
      "unlockAt": "2026-12-14T00:00:00-05:00",
      "title": "Un secretito entre la magia navideña",
      "description": "Carta romántica navideña, acertijo con dos pistas opcionales y nota final tras encontrar el regalo físico; sin spoilers.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 14 aprobado expresamente para PRD el 12/12/2026; experiencia V69 y ajuste de botones validados en TEST. Publicacion V70.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d14-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day14-v69",
      "day14": {
        "intro": [
          "Mi pollita fisgoncita 💝🐣",
          "Hoy nuestra casita guarda otra sorpresita para ti. 🤭🎄",
          "La escondí con mucho cariño y me hace ilusión que la descubras. 🥹💕",
          "¿Vamos a buscarla, mi amor? ❤️"
        ],
        "search": [
          "Donde diciembre llena nuestro hogar de ilusión,\nse esconde una sorpresa hecha con el corazón.",
          "No lo verás si solo miras al pasar,\nobserva con atención y lo podrás encontrar. 🧐💕"
        ],
        "hints": [
          "En nuestra salita todo está muy decorado,\ncon lucecitas y brillos todo está iluminado. 💝✨",
          "No está abajo, aunque lo puedas pensar,\nentre sus ramitas lo debes buscar. 🎄🫣"
        ],
        "final": [
          "¡Lo encontraste mi pollita! 🥰💝",
          "Escogí este detallito pensando en ti y en esa sonrisita tan bonita que me encanta. 🥹💕",
          "Quise esconderlo entre la magia de nuestra Navidad para que encontrarlo también fuera parte de la sorpresa. 🎄✨",
          "Te amo muchísimo, mi corazoncita hermosa. 💝🐣❤️"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔍✨",
          "hint": "Ayuda 💡",
          "found": "Ya lo encontré ❤️"
        }
      }
    },
    {
      "day": 15,
      "date": "2026-12-15",
      "unlockAt": "2026-12-15T00:00:00-05:00",
      "title": "El primer cumpleaños de nuestra Nessita 🐈❤️",
      "description": "Historia ilustrada de nueve escenas, una carta de Nessita y una sorpresa final privada.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "CUMPLE_NESSA",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 15 aprobado para PRD el 14/12/2026: historia V71, nueve ilustraciones originales y correcciones visuales V72 validadas en TEST. Publicación V73.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d15-story",
          "type": "story",
          "requires": ""
        }
      ],
      "specialExperience": "nessa-birthday-day15-v71",
      "day15": {
        "intro": [
          "Mi pollinita linda 💝🐣✨",
          "Hoy es un día muy especial para nuestra pequeña familia. 🥹💕",
          "Nuestra Nessita cumple su primer añito, y quiero que recordemos juntitos cómo comenzó esta hermosa historia. 🐱❤️",
          "¿Empezamos? 😊✨"
        ],
        "scenes": [
          {
            "title": "El encuentro bajo la lluvia 🌧️",
            "body": "«Era tan pequeñita, frágil y había sufrido tanto... Tenía miedo de las personas nuevas que vinieron a verla. 🥹💕»",
            "image": "assets/sorpresas/dia-15/escena-01.webp"
          },
          {
            "title": "Un refugio calentito 💝",
            "body": "«Aquella canastita fue solo el comienzo de una nueva vida, sin miedos y sin tristeza. 🧺🌄»",
            "image": "assets/sorpresas/dia-15/escena-02.webp"
          },
          {
            "title": "Mi nueva casita 🏡",
            "body": "«Todo era nuevo para ella... pero poquito a poquito comenzó a sentirse en casa. 🏡💕»",
            "image": "assets/sorpresas/dia-15/escena-03.webp"
          },
          {
            "title": "Manitas que cuidan 🥹",
            "body": "«Con paciencia, caricias y muchísimo cariño, aquella pequeñita comenzó a crecer. 💝»",
            "image": "assets/sorpresas/dia-15/escena-04.webp"
          },
          {
            "title": "Nuestra pequeña traviesa 🤭",
            "body": "«Y entre jueguitos y travesuras, su miedo se fue convirtiendo en felicidad. 🐱💖»",
            "image": "assets/sorpresas/dia-15/escena-05.webp"
          },
          {
            "title": "Nunca estarás solita ❤️",
            "body": "«Incluso en los momentos más difíciles, nunca le faltaron unos brazos llenos de amor. 🥹💕»",
            "image": "assets/sorpresas/dia-15/escena-06.webp"
          },
          {
            "title": "Pequeños recuerdos 🫧",
            "body": "«Aunque el tiempo pase, ellas siempre tendrán un lugar en nuestros corazones. 💞»",
            "image": "assets/sorpresas/dia-15/escena-07.webp"
          },
          {
            "title": "Nuestra gordita consentida 💝",
            "body": "«Aquella gatita tan frágil se convirtió en nuestra pachona peludita, feliz y llena de amor. 🥹❤️»",
            "image": "assets/sorpresas/dia-15/escena-08.webp"
          },
          {
            "title": "Nuestro primer cumpleaños juntitos 🎂",
            "body": "«Y hoy, nuestra pequeña Nessita cumple su primer añito, junto a su familia que la ama con todo el corazón. 💝🐾»",
            "image": "assets/sorpresas/dia-15/escena-09.webp"
          }
        ],
        "transition": [
          "Y así, nuestra pequeñita encontró su lugar en el mundo... 🥹💝",
          "Pero hoy, en su primer cumpleaños, hay alguien muy especial que tiene unas palabritas para ti. 🐱💕",
          "¿Quieres saber qué tiene que decirte? 💌"
        ],
        "letter": [
          "**Para mi mami 💝🐾:**",
          "¡Mami! 🐱💓",
          "¡Hoy cumplo mi primer añito!",
          "Mi papi me ayudó a escribirte esta cartita porque, aunque tengo cuatro patitas, todavía no he aprendido a escribir muy bien. 🤭",
          "Quiero agradecerte por aquel día en que vinieron a buscarme, cuando llovía muchísimo y yo era una gatita pequeñita que había sufrido mucho y no sabía cómo sería mi futuro.",
          "Gracias por mi camita, mis juguetitos, mi comidita y por tenerme tanta paciencia cuando todavía tenía un poquito de miedo.",
          "Gracias por cuidarme cuando me lastimé, por preocuparte tanto por mí y por darme muchísimo amor hasta que me recuperé. 🥹💝",
          "Ahora soy una gatita gordita y peludita, pero también soy una gatita muy feliz, porque tengo una mamita y un papito que me quieren muchísimo.",
          "Tal vez no pueda decirte «te amo» con palabras, pero espero que lo sepas cada vez que me acerco a ti y me recuesto entre tus piernas, cuando te miro con mis ojitos y te maúllo para que me acompañes a comer o cuando me quedo cerquita de ustedes descansando.",
          "**Si pudiera pedir un deseo por mi primer cumpleaños, sería seguir compartiendo muchísimos añitos más con ustedes.** 💖",
          "Gracias por elegirme, por todo tu amor y por hacerme sentir que siempre he pertenecido a esta familia. 💗",
          "**Te amo muchísimo, mamita hermosa. 🥹💝🐾**",
          "Con mucho amor y unos cuantos miaucitos,",
          "**Tu Nessita pachona. 🐱💕**"
        ],
        "final": "Encuentra tu regalito en nuestro arbolito 🎄, es muy especial y nos acompañará siempre 💖.",
        "labels": {
          "start": "Ver nuestra historia 🐾💝",
          "next": "Siguiente",
          "back": "Anterior",
          "continue": "Continuar",
          "openLetter": "Abrir mi cartita 💌",
          "lastSurprise": "Una última sorpresita 🐾💝",
          "return": "Volver"
        }
      }
    },
    {
      "day": 16,
      "date": "2026-12-16",
      "unlockAt": "2026-12-16T00:00:00-05:00",
      "title": "Una sorpresita para mi pollita 💝🐣",
      "description": "Búsqueda romántica de un regalo físico mediante acertijo y dos pistas opcionales, sin revelar la identidad del regalo.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "hints",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 16 aprobado expresamente para PRD el 14/12/2026. Experiencia V74 y corrección de renderizado V76 validadas en TEST. Publicación V77.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d16-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day16-v74",
      "day16": {
        "intro": [
          "Mi pollita hermosa 💝🐣✨",
          "Hoy tengo un detallito escondido especialmente para ti. 🤭💕",
          "¿Estás lista para descubrir dónde se encuentra tu sorpresita? 🥰"
        ],
        "search": [
          "En un rinconcito de nuestra sala-comedor,\ndescansa una luz sin su resplandor. ✨",
          "No hace falta que la hagas brillar,\nmuy cerquita tu regalo vas a encontrar. 💕"
        ],
        "hints": [
          "«Busca en nuestro comedor, mi pollita. 🤭💕»",
          "«Mira justo detrás de la vela del comedor. 🕯️💝»"
        ],
        "final": [
          "¡Lo encontraste mi pollita! 🥹💝",
          "Escogí este pequeño detallito pensando en endulzarte con amorcito, con muchísimo cariño y con ganas de sacarte otra sonrisita, que me encanta. 🥰💕",
          "¡Te amo muchísimo! ❤️🐣"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔎💝",
          "hint": "Una pistita 💡",
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 17,
      "date": "2026-12-17",
      "unlockAt": "2026-12-17T00:00:00-05:00",
      "title": "Una sorpresita escondida en nuestro arbolito 💝🐣",
      "description": "Experiencia navideña con un acertijo, dos pistas opcionales y una carta final, sin revelar el regalo físico.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "hints",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 17 aprobado expresamente para PRD el 15/12/2026. Experiencia V78 validada por el usuario en TEST; publicación V79. Sin revelar el regalo.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d17-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day17-v78",
      "day17": {
        "intro": [
          "Mi pollita preciosa 💝🐣✨",
          "Nuestro arbolito navideño parece guardar más de un secretito. 🤭🎄",
          "Hoy he escondido un pequeño detallito para ti.",
          "¿Vamos a buscarlo, mi amor? 🥰💕"
        ],
        "search": [
          "Entre lucecitas y verde ilusión,\nse esconde algo hecho con mucho amor. 🎄✨",
          "No busques abajo, tampoco al pasar,\nentre sus adornos lo podrás encontrar. 💝"
        ],
        "hints": [
          "«Acércate a nuestro arbolito navideño, mi pollita. 🎄💕»",
          "«Mira con atención entre sus ramitas, hay una sorpresita enganchadita esperando por ti. 🤭💝»"
        ],
        "final": [
          "¡Lo encontraste, mi pollita hermosa! 🥹💝",
          "Quise esconderte este pequeño detallito en un rinconcito mágico de nuestra Navidad, para regalarte otra sonrisita y recordarte lo muchísimo que me encanta consentirte. 🥰🎄💕",
          "¡Te amo con todo mi corazón, mi esposita preciosa! ❤️🐣"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔎💝",
          "hint": "Una pistita 💡",
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 18,
      "date": "2026-12-18",
      "unlockAt": "2026-12-18T00:00:00-05:00",
      "title": "Una nueva sorpresita para mi pollita 💝🐣",
      "description": "Acertijo navideño con dos pistas opcionales y carta final. El contenido del regalo permanece secreto.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "BUSQUEDA_REGALO",
      "minigameType": "hints",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Día 18: textos y flujo aprobados el 15/12/2026. Solo TEST privado, no PRD. Sin spoilers.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d18-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "secret-day18-v80",
      "day18": {
        "intro": [
          "Mi pollita curiosita 💝🐣✨",
          "Hoy hay otra pequeña sorpresita esperando por ti en nuestro nidito. 🤭🎄",
          "¿Te animas a resolver un nuevo acertijo, mi amor? 🥰💕"
        ],
        "search": [
          "Siempre que a casita llegamos,\nnos recibe en la sala, donde reposamos. 🎄✨",
          "Descansa tranquilo con su decoración,\ny un secretito se esconde en su corazón. 💝"
        ],
        "hints": [
          "«Busca en el recibidor de nuestra sala, mi pollita. 🤭💕»",
          "«Mira justo en el centro de la coronita. 🎄💝»"
        ],
        "final": [
          "¡Lo encontraste mi pollita! 🥹💝",
          "Otro pequeñito detallito que escogí pensando en ti, con todo mi cariño y con muchas ganas de seguir sorprendiéndote cada día con cosas que te gustan. 🤭💕",
          "Porque cada sonrisita tuya es un regalito hermoso para mi corazón. 🥰❤️",
          "¡Te amo muchísimo mi esposita! ❤️🐣"
        ],
        "labels": {
          "search": "Buscar mi sorpresita 🔎💝",
          "hint": "Una pistita 💡",
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 19,
      "date": "2026-12-19",
      "unlockAt": "2026-12-19T00:00:00-05:00",
      "title": "Una sorpresita para mi pollita 💝🐣",
      "description": "Tarjeta romántica y confirmación de un regalo físico, sin revelar su identidad.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "REGALO_FISICO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Aprobado para PRD el 20/12/2026; tarjeta V82 validada por el usuario en TEST; promocion V83.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d19-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "simple-gift-days19-23-v82",
      "simpleGift": {
        "paragraphs": [
          "Mi pollita linda 💝🐣✨",
          "Hoy quiero sorprenderte con otro pequeño detallito que escogí con muchísimo amor para ti. 🤭💕",
          "Ve a nuestra cocinita y busca en el colgador de secadores. Allí encontrarás una sorpresita colgadita, esperando por ti. 🎄💝",
          "¡Te amo muchísimo, mi esposita preciosa! 🥰❤️"
        ],
        "labels": {
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 20,
      "date": "2026-12-20",
      "unlockAt": "2026-12-20T00:00:00-05:00",
      "title": "Una sorpresita para mi pollita 💝🐣",
      "description": "Tarjeta romántica y confirmación de un regalo físico, sin revelar su identidad.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "REGALO_FISICO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Aprobado para PRD el 20/12/2026; tarjeta V82 validada por el usuario en TEST; promocion V83.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d20-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "simple-gift-days19-23-v82",
      "simpleGift": {
        "paragraphs": [
          "Mi pollinita preciosa 💝🐣✨",
          "Nuestro arbolito de Navidad tiene otra pequeña sorpresita esperando por ti. 🤭🎄💕",
          "Acércate a nuestro arbolito y busca justo debajo de él. Allí encontrarás un regalito que escogí con muchísimo cariño para ti. 🥰💝",
          "¡Me encanta consentirte y verte sonreír, mi esposita hermosa! Te amo muchísimo. ❤️🐣"
        ],
        "labels": {
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 21,
      "date": "2026-12-21",
      "unlockAt": "2026-12-21T00:00:00-05:00",
      "title": "Una sorpresita para mi pollita 💝🐣",
      "description": "Tarjeta romántica y confirmación de un regalo físico, sin revelar su identidad.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "REGALO_FISICO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Aprobado para PRD el 20/12/2026; tarjeta V82 validada por el usuario en TEST; promocion V83.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d21-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "simple-gift-days19-23-v82",
      "simpleGift": {
        "paragraphs": [
          "Mi pollita preciosa 💝🐣✨",
          "Nuestro arbolito parece tener otro secretito esperando por ti. 🤭🎄💕",
          "Hoy quiero regalarte otra pequeña alegría, porque me encanta consentirte y verte feliz, mi amorcito. 🥰💝",
          "Acércate a nuestro arbolito y mira justo debajo de él. Allí encontrarás una sorpresita que dejé especialmente para ti. 🎁❤️",
          "¡Te amo muchísimo mi esposita hermosa! 🐣💕"
        ],
        "labels": {
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 22,
      "date": "2026-12-22",
      "unlockAt": "2026-12-22T00:00:00-05:00",
      "title": "Una sorpresita para mi pollita 💝🐣",
      "description": "Tarjeta romántica y confirmación de un regalo físico, sin revelar su identidad.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "REGALO_FISICO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Aprobado para PRD el 20/12/2026; tarjeta V82 validada por el usuario en TEST; promocion V83.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d22-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "simple-gift-days19-23-v82",
      "simpleGift": {
        "paragraphs": [
          "Mi pollita bonita 💝🐣✨",
          "¡Ya falta muy poquito para Navidad, mi amor! 🥹🎄💕",
          "Y todavía tengo algunos pequeños detallitos preparados con muchísimo cariño para ti. 🤭💝",
          "Hoy encontrarás otra sorpresita justo debajo de nuestro arbolito de Navidad. Ve a buscarla, mi pollita, que está esperando por ti. 🎁❤️",
          "¡Te amo muchísimo, mi esposita preciosa! Me encanta llenarte de sonrisitas. 🥰🐣💕"
        ],
        "labels": {
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 23,
      "date": "2026-12-23",
      "unlockAt": "2026-12-23T00:00:00-05:00",
      "title": "Una sorpresita para mi pollita 💝🐣",
      "description": "Tarjeta romántica y confirmación de un regalo físico, sin revelar su identidad.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "REGALO_FISICO",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Aprobado para PRD el 20/12/2026; tarjeta V82 validada por el usuario en TEST; promocion V83.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d23-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "simple-gift-days19-23-v82",
      "simpleGift": {
        "paragraphs": [
          "Mi pollinita hermosa 💝🐣✨",
          "¡Ya estamos a un pasito de Nochebuena, mi amorcito! 🥹🎄💕",
          "Nuestro arbolito todavía guarda otro pequeño secretito para ti, que preparé con muchísimo amor y cariño. 🤭💝",
          "Acércate y busca justo debajo de nuestro arbolito de Navidad. Allí encontrarás otra sorpresita esperando por mi pollita preciosa. 🎁❤️",
          "¡Me haces tan feliz, mi esposita linda! Gracias por ser mi compañerita de vida. Te amo con todo mi corazón. 🥰🐣💕"
        ],
        "labels": {
          "found": "¡Lo encontré! 💝"
        }
      }
    },
    {
      "day": 24,
      "date": "2026-12-24",
      "unlockAt": "2026-12-24T00:00:00-05:00",
      "title": "",
      "description": "Cierre de Nochebuena con mensajes y carta romántica; sorpresa física sin revelar.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "CARTA_NOCHEBUENA",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "Dia 24 aprobado expresamente para PRD el 24/12/2026; experiencia TEST V84 validada por el propietario; promocion V85. Sin revelar regalos.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d24-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "night-before-christmas-day24-v84",
      "day24": {
        "welcome": [
          "**Mi pollita de mi corazón 💝🐣✨**",
          "¡Llegamos a la última casita de Navidad!",
          "Me hace feliz que hayamos podido compartir pequeñas sorpresas, algunos juegos, recuerdos y muchísimos momentos, todo lo preparé con todo mi amor para ti.",
          "Pero antes de descubrir tu último regalito, quiero recordarte tres cositas muy especiales.",
          "**¿Me acompañas una última vez? 💖🥹**"
        ],
        "messages": [
          {
            "title": "💕 Nuestro camino",
            "body": "Cada casita, cada sorpresita y cada pequeño detalle tuvieron el mismo propósito: sacarte una sonrisita y hacerte sentir lo mucho que te amo. 💝🥹"
          },
          {
            "title": "💝 Mi mayor regalo",
            "body": "De todas las cosas bonitas que me ha han sido concedidas, la más hermosas ha sido encontrarte y poder llamarte mi esposita. 🐣💕"
          },
          {
            "title": "🏡 Nuestro futuro",
            "body": "Y aunque hoy llegaste a la última casita, todavía nos esperan muchísimas Navidades, aventuras y recuerdos por construir juntitos, mi amorcita. 🥰✨"
          }
        ],
        "letter": [
          "**Para mi pollita preciosa 💝🐣✨**",
          "Quiero agradecerte por haber recorrido este pequeño mundo que preparé solo para ti. 🥹💕",
          "Quizás algunas sorpresitas fueron pequeñitas, otras te hicieron recordar, algunas te llevaron a buscar por toda nuestra casita y otras simplemente estuvieron ahí, justo delante tuyo sin que lo notaras, esperando para sacarte una sonrisita.",
          "Pero todas, absolutamente todas, tenían algo en común: estaban hechas con muchísimo amor para ti. 💓",
          "Porque desde que llegaste a mi vida, hasta los días más sencillos se han vuelto especiales. Me encanta compartir nuestro nidito contigo, nuestras pequeñas aventuras, nuestras risitas, nuestros sueños y todos esos momentos que solamente tú y yo entendemos. 🥰",
          "Y si hay algo que deseo más que nada para las próximas Navidades, es poder seguir celebrándolas a tu lado, abrazándote, cuidándote, consintiéndote y encontrando mil maneras nuevas de mostrarte cuánto te amo.",
          "**Gracias por ser mi esposita, mi compañerita, mi mejor amiga y mi hogar.** 💝🥹",
          "No importa cuántas casitas construya ni cuántas sorpresitas prepare: mi parte favorita de todas siempre será compartirlas contigo.",
          "**¡Feliz Nochebuena, mi pollinita! 🎄❤️🐣**",
          "Te amo con todo mi corazón.",
          "**Tu pollito, que te adora muchísimo. 💕**"
        ],
        "gift": [
          "**¡Todavía falta una cosita, mi pollita! 🤭💝**",
          "No podía terminar nuestro recorrido de casitas en la villa navideña sin dejarte un último regalito. 🥰🎄",
          "Acércate a nuestro arbolito de Navidad y busca justo debajo de él.",
          "**Allí encontrarás tu regalito. 🎁❤️**"
        ],
        "final": [
          "**¡Feliz Navidad, mi esposita preciosa! 🎄💝🐣**",
          "Gracias por acompañarme en esta aventura tan especial.",
          "**Te amo muchísimo mi pollinita. Hoy, mañana y todas las Navidades que la vida nos permita compartir juntitos. 🐣💝🐥**"
        ],
        "labels": {
          "start": "Continuemos juntos 💝",
          "letter": "Una cartita para ti 💌",
          "envelope": "Abrir mi cartita 💌",
          "continue": "Continuar",
          "found": "¡Lo encontré! 💝",
          "next": "Continuar",
          "back": "Volver"
        }
      }
    },
    {
      "day": 25,
      "date": "2026-12-25",
      "unlockAt": "2026-12-24T23:30:00-05:00",
      "title": "",
      "description": "Gran final de Navidad con video personal privado, busqueda y carta final.",
      "planningStatus": "DEFINIDO",
      "publicationStatus": "PUBLICADO",
      "availabilityStatus": "PROGRAMADO",
      "experienceType": "GRAN_FINAL",
      "minigameType": "none",
      "animation": "soft-reveal",
      "transition": "fade",
      "audioBehavior": "inherit",
      "editorNotes": "V91: Dia25 aprobado expresamente para PRD el 24/12/2026; video R2 privado exclusivo y celebracion al cerrar la carta final.",
      "mediaPending": [],
      "blocks": [
        {
          "id": "d25-discovery",
          "type": "physical",
          "requires": ""
        }
      ],
      "specialExperience": "true-finale-day25-v86",
      "day25": {
        "welcome": [
          "**Mi pequeña pollita 💝🐣😊**",
          "¿Pensaste que nuestra aventura navideña había terminado? 🤭🎄",
          "Todavía queda algo muy especial para ti, pero antes de descubrirlo, quiero decirte unas palabritas desde mi corazón. 💝",
          "**¿Me regalas unos minutitos? 🥹**"
        ],
        "video": {
          "ready": true,
          "src": "/api/private/day25-video",
          "mimeType": "video/mp4"
        },
        "search": [
          "**¡Ahora sí, mi pollita! 🤭💝**",
          "Tengo una última sorpresita para ti, está escondida en nuestra salita. ❤️🤭",
          "¿Te animas a encontrar este último secretito de tu pollito? 💕"
        ],
        "hints": [
          "«En los alrededores de nuestro arbolito de Navidad, se esconde un secreto. 🎄💞»",
          "«Hay un lugarcito muy decorado que guarda más de un secretito. 🧸✨»",
          "«Presta atención a nuestro nacimiento de ternurines. 💝🤭»"
        ],
        "final": [
          "**¡Ahora sí mi pollinita! 🥹💝🐣**",
          "Esta sí era la última sorpresita que había guardado para ti. 🎄😊",
          "Quería terminar esta pequeña aventura regalándote una sonrisita más, pero sobre todo recordándote lo inmensamente feliz que me hace compartir mi vida contigo. ❤️",
          "Gracias por ser tú. 🥹💕",
          "**Y aunque nuestra aventura navideña haya llegado a su final, mis ganas de amarte, cuidarte y hacerte feliz no terminarán nunca.**",
          "**¡Te amo muchísimo, mi esposita hermosa! Siempre juntitos, mi pollita. 🐣💝🐥**"
        ],
        "labels": {
          "start": "Claro que sí 💓",
          "gift": "Ver mi regalo 💝",
          "hint": "Una pistita 💡",
          "found": "¡Lo encontré! 💝"
        }
      }
    }
  ]
};
