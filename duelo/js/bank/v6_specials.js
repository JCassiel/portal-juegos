// Bancos especiales rescatados de la v6 (es-MX)
// Incluye: Verdadero/Falso, Adivina por emojis, Aproximación, Melodías, Ahorcado, Papa Caliente y Basta.

export const V6_VF = [
  {
    "q": "Los humanos solo usamos el 10% del cerebro.",
    "a": false,
    "exp": "Usamos casi todo el cerebro en distintos momentos.",
    "cat": "Mitos Médicos vs. Realidad",
    "lv": 1
  },
  {
    "q": "Truenarse los dedos causa artritis.",
    "a": false,
    "exp": "Son burbujas de gas en el líquido sinovial.",
    "cat": "Mitos Médicos vs. Realidad",
    "lv": 1
  },
  {
    "q": "Los antibióticos curan la gripe común.",
    "a": false,
    "exp": "Solo atacan bacterias, no virus.",
    "cat": "Mitos Médicos vs. Realidad",
    "lv": 1
  },
  {
    "q": "La piel es el órgano más grande del cuerpo.",
    "a": true,
    "exp": "Mide cerca de 2 m² en un adulto.",
    "cat": "Medicina y Anatomía",
    "lv": 1
  },
  {
    "q": "Los pulpos tienen 3 corazones y sangre azul.",
    "a": true,
    "exp": "Su sangre usa cobre (hemocianina).",
    "cat": "Biología y Naturaleza",
    "lv": 1
  },
  {
    "q": "Australia perdió una guerra contra aves emúes en 1932.",
    "a": true,
    "exp": "El ejército falló en controlar la plaga.",
    "cat": "Fails Históricos",
    "lv": 2
  },
  {
    "q": "Los toros se enojan por el color rojo.",
    "a": false,
    "exp": "Reaccionan al movimiento, no al rojo.",
    "cat": "Animales Chistosos",
    "lv": 1
  },
  {
    "q": "La miel bien sellada prácticamente nunca caduca.",
    "a": true,
    "exp": "Su baja humedad evita bacterias.",
    "cat": "Gastronomía del Mundo",
    "lv": 1
  },
  {
    "q": "Venus es el planeta más caliente del sistema solar.",
    "a": true,
    "exp": "Por su intenso efecto invernadero.",
    "cat": "Astronomía y Espacio",
    "lv": 2
  },
  {
    "q": "El cocodrilo no puede sacar la lengua.",
    "a": true,
    "exp": "La tiene unida al piso de la boca.",
    "cat": "Animales Chistosos",
    "lv": 1
  },
  {
    "q": "Los tiburones no tienen huesos reales.",
    "a": true,
    "exp": "Su esqueleto es de cartílago.",
    "cat": "Biología y Naturaleza",
    "lv": 2
  },
  {
    "q": "El sonido viaja más rápido en el aire que en el agua.",
    "a": false,
    "exp": "Viaja ~4 veces más rápido en el agua.",
    "cat": "Física y Química",
    "lv": 2
  },
  {
    "q": "El efecto placebo funciona aunque sepas que es placebo.",
    "a": true,
    "exp": "Se conoce como placebo abierto.",
    "cat": "Sesgos Cognitivos y Psicología",
    "lv": 4
  }
];

export const V6_EMOJIS = [
  {
    "e": "💍🌋🧙‍♂️🦶",
    "a": "El Señor de los Anillos",
    "cat": "Cine, Series y Anime",
    "lv": 1,
    "opts": [
      "El Señor de los Anillos",
      "El Hobbit",
      "Game of Thrones",
      "Las Crónicas de Narnia"
    ],
    "ans": 0
  },
  {
    "e": "🦁👑🌅",
    "a": "El Rey León",
    "cat": "Cine, Series y Anime",
    "lv": 1,
    "opts": [
      "El Libro de la Selva",
      "El Rey León",
      "Madagascar",
      "Tarzán"
    ],
    "ans": 1
  },
  {
    "e": "🚢🧊💔",
    "a": "Titanic",
    "cat": "Cine, Series y Anime",
    "lv": 1,
    "opts": [
      "Piratas del Caribe",
      "La Tormenta Perfecta",
      "Titanic",
      "Poseidón"
    ],
    "ans": 2
  },
  {
    "e": "🦖🏞️🚁",
    "a": "Jurassic Park",
    "cat": "Cine, Series y Anime",
    "lv": 1,
    "opts": [
      "King Kong",
      "Godzilla",
      "Avatar",
      "Jurassic Park"
    ],
    "ans": 3
  },
  {
    "e": "🎸💀🌼",
    "a": "Coco",
    "cat": "Cine, Series y Anime",
    "lv": 1,
    "opts": [
      "Coco",
      "El Libro de la Vida",
      "Soul",
      "Encanto"
    ],
    "ans": 0
  },
  {
    "e": "🐀👨‍🍳🇫🇷",
    "a": "Ratatouille",
    "cat": "Cine, Series y Anime",
    "lv": 1,
    "opts": [
      "El Menú",
      "Ratatouille",
      "Chef",
      "Julie & Julia"
    ],
    "ans": 1
  },
  {
    "e": "⚡👓🦉",
    "a": "Harry Potter",
    "cat": "Cine, Series y Anime",
    "lv": 1,
    "opts": [
      "Animales Fantásticos",
      "Percy Jackson",
      "Harry Potter",
      "Merlín"
    ],
    "ans": 2
  },
  {
    "e": "🍄👑🐢",
    "a": "Super Mario Bros",
    "cat": "Videojuegos y Geek",
    "lv": 1,
    "opts": [
      "Sonic the Hedgehog",
      "The Legend of Zelda",
      "Donkey Kong",
      "Super Mario Bros"
    ],
    "ans": 3
  },
  {
    "e": "⛏️🟩💎",
    "a": "Minecraft",
    "cat": "Videojuegos y Geek",
    "lv": 1,
    "opts": [
      "Minecraft",
      "Terraria",
      "Roblox",
      "Fortnite"
    ],
    "ans": 0
  },
  {
    "e": "🔴⚪⚡",
    "a": "Pokémon",
    "cat": "Videojuegos y Geek",
    "lv": 1,
    "opts": [
      "Digimon",
      "Pokémon",
      "Yu-Gi-Oh!",
      "Kirby"
    ],
    "ans": 1
  },
  {
    "e": "🦐😴🌊",
    "a": "Camarón que se duerme se lo lleva la corriente",
    "cat": "Vida Mexa y Dichos",
    "lv": 1,
    "opts": [
      "No hay mal que por bien no venga",
      "Agua que no has de beber, déjala correr",
      "Camarón que se duerme se lo lleva la corriente",
      "En boca cerrada no entran moscas"
    ],
    "ans": 2
  },
  {
    "e": "🌅🐔🙏",
    "a": "Al que madruga Dios lo ayuda",
    "cat": "Vida Mexa y Dichos",
    "lv": 1,
    "opts": [
      "Más vale tarde que nunca",
      "No por mucho madrugar amanece más temprano",
      "El que busca encuentra",
      "Al que madruga Dios lo ayuda"
    ],
    "ans": 3
  },
  {
    "e": "🗼🥐🍷",
    "a": "Francia",
    "cat": "Geografía",
    "lv": 1,
    "opts": [
      "Francia",
      "Italia",
      "Bélgica",
      "España"
    ],
    "ans": 0
  },
  {
    "e": "🍣🗻🌸",
    "a": "Japón",
    "cat": "Geografía",
    "lv": 1,
    "opts": [
      "Corea del Sur",
      "Japón",
      "China",
      "Tailandia"
    ],
    "ans": 1
  },
  {
    "e": "🌮🌵🦅",
    "a": "México",
    "cat": "Geografía",
    "lv": 1,
    "opts": [
      "Colombia",
      "España",
      "México",
      "Perú"
    ],
    "ans": 2
  }
];

export const V6_APPROX = [
  {
    "q": "¿Cuántos huesos tiene un recién nacido?",
    "a": 300,
    "u": "huesos",
    "cat": "Medicina y Anatomía",
    "lv": 2
  },
  {
    "q": "¿En qué año salió el primer iPhone?",
    "a": 2007,
    "u": "",
    "cat": "Tecnología",
    "lv": 1
  },
  {
    "q": "¿Cuántos huesos tiene un adulto?",
    "a": 206,
    "u": "huesos",
    "cat": "Medicina y Anatomía",
    "lv": 1
  },
  {
    "q": "¿Cuántas teclas tiene un piano estándar?",
    "a": 88,
    "u": "teclas",
    "cat": "Música",
    "lv": 1
  },
  {
    "q": "¿En qué año cayó el Muro de Berlín?",
    "a": 1989,
    "u": "",
    "cat": "Historia",
    "lv": 1
  },
  {
    "q": "¿Cuántos países reconoce la ONU?",
    "a": 193,
    "u": "países",
    "cat": "Geografía",
    "lv": 2
  },
  {
    "q": "¿En qué año se subió el primer video a YouTube?",
    "a": 2005,
    "u": "",
    "cat": "Memes e Internet",
    "lv": 2
  },
  {
    "q": "¿Cuántos elementos tiene la tabla periódica?",
    "a": 118,
    "u": "elementos",
    "cat": "Física y Química",
    "lv": 2
  },
  {
    "q": "¿Cuántos metros mide el Monte Everest?",
    "a": 8848,
    "u": "m",
    "cat": "Geografía",
    "lv": 2
  }
];

export const V6_MELODY = [
  {
    "a": "Oda a la Alegría (Beethoven)",
    "lv": 1,
    "n": [
      [
        329.6,
        0.26
      ],
      [
        329.6,
        0.26
      ],
      [
        349.2,
        0.26
      ],
      [
        392,
        0.26
      ],
      [
        392,
        0.26
      ],
      [
        349.2,
        0.26
      ],
      [
        329.6,
        0.26
      ],
      [
        293.7,
        0.26
      ]
    ],
    "opts": [
      "Oda a la Alegría (Beethoven)",
      "Pequeña serenata nocturna (Mozart)",
      "Claro de Luna (Debussy)",
      "Las cuatro estaciones (Vivaldi)"
    ],
    "ans": 0
  },
  {
    "a": "Para Elisa (Beethoven)",
    "lv": 1,
    "n": [
      [
        659.3,
        0.2
      ],
      [
        622.3,
        0.2
      ],
      [
        659.3,
        0.2
      ],
      [
        622.3,
        0.2
      ],
      [
        659.3,
        0.2
      ],
      [
        493.9,
        0.2
      ],
      [
        587.3,
        0.2
      ],
      [
        523.3,
        0.2
      ]
    ],
    "opts": [
      "Marcha Turca (Mozart)",
      "Para Elisa (Beethoven)",
      "Nocturno Op. 9 n.º 2 (Chopin)",
      "Lago de los Cisnes (Tchaikovsky)"
    ],
    "ans": 1
  },
  {
    "a": "Cumpleaños Feliz",
    "lv": 1,
    "n": [
      [
        261.6,
        0.2
      ],
      [
        261.6,
        0.12
      ],
      [
        293.7,
        0.3
      ],
      [
        261.6,
        0.3
      ],
      [
        349.2,
        0.3
      ],
      [
        329.6,
        0.5
      ]
    ],
    "opts": [
      "Las Mañanitas",
      "Noche de Paz",
      "Cumpleaños Feliz",
      "Auld Lang Syne"
    ],
    "ans": 2
  },
  {
    "a": "Estrellita dónde estás",
    "lv": 1,
    "n": [
      [
        261.6,
        0.24
      ],
      [
        261.6,
        0.24
      ],
      [
        392,
        0.24
      ],
      [
        392,
        0.24
      ],
      [
        440,
        0.24
      ],
      [
        440,
        0.24
      ],
      [
        392,
        0.45
      ]
    ],
    "opts": [
      "Duérmete niño",
      "Los pollitos dicen",
      "Arroz con leche",
      "Estrellita dónde estás"
    ],
    "ans": 3
  },
  {
    "a": "La Cucaracha",
    "lv": 1,
    "n": [
      [
        261.6,
        0.15
      ],
      [
        261.6,
        0.15
      ],
      [
        261.6,
        0.15
      ],
      [
        349.2,
        0.3
      ],
      [
        440,
        0.28
      ],
      [
        261.6,
        0.15
      ],
      [
        261.6,
        0.15
      ],
      [
        261.6,
        0.15
      ],
      [
        349.2,
        0.3
      ],
      [
        440,
        0.28
      ]
    ],
    "opts": [
      "La Cucaracha",
      "La Bamba",
      "Jarabe Tapatío",
      "Guadalajara"
    ],
    "ans": 0
  },
  {
    "a": "Tema de Tetris (Korobeiniki)",
    "lv": 2,
    "n": [
      [
        659.3,
        0.24
      ],
      [
        493.9,
        0.14
      ],
      [
        523.3,
        0.14
      ],
      [
        587.3,
        0.24
      ],
      [
        523.3,
        0.14
      ],
      [
        493.9,
        0.14
      ],
      [
        440,
        0.24
      ],
      [
        440,
        0.14
      ],
      [
        523.3,
        0.14
      ],
      [
        659.3,
        0.24
      ]
    ],
    "opts": [
      "Tema de Super Mario Bros",
      "Tema de Tetris (Korobeiniki)",
      "Tema de Pac-Man",
      "Tema de Zelda"
    ],
    "ans": 1
  },
  {
    "a": "Tiburón (Jaws)",
    "lv": 1,
    "n": [
      [
        82.4,
        0.32
      ],
      [
        87.3,
        0.28
      ],
      [
        0,
        0.14
      ],
      [
        82.4,
        0.26
      ],
      [
        87.3,
        0.22
      ],
      [
        0,
        0.1
      ],
      [
        82.4,
        0.15
      ],
      [
        87.3,
        0.15
      ],
      [
        82.4,
        0.15
      ],
      [
        87.3,
        0.15
      ]
    ],
    "opts": [
      "Psicosis (Psycho)",
      "Halloween",
      "Tiburón (Jaws)",
      "Parque Jurásico"
    ],
    "ans": 2
  },
  {
    "a": "Cielito Lindo",
    "lv": 2,
    "n": [
      [
        523.3,
        0.28
      ],
      [
        523.3,
        0.15
      ],
      [
        440,
        0.28
      ],
      [
        493.9,
        0.15
      ],
      [
        392,
        0.32
      ],
      [
        523.3,
        0.2
      ],
      [
        493.9,
        0.2
      ],
      [
        440,
        0.2
      ],
      [
        392,
        0.4
      ]
    ],
    "opts": [
      "El Rey",
      "Guadalajara",
      "Bésame Mucho",
      "Cielito Lindo"
    ],
    "ans": 3
  }
];

export const V6_HANGMAN = [
  {
    "word": "CHILAQUILES",
    "display": "CHILAQUILES",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "GUACAMOLE",
    "display": "GUACAMOLE",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "POZOLE",
    "display": "POZOLE",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "TAMALES",
    "display": "TAMALES",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "ENCHILADAS",
    "display": "ENCHILADAS",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "QUESADILLA",
    "display": "QUESADILLA",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "HUITLACOCHE",
    "display": "HUITLACOCHE",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "HORCHATA",
    "display": "HORCHATA",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "COCHINITA",
    "display": "COCHINITA",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "MOLCAJETE",
    "display": "MOLCAJETE",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "EMPANADA",
    "display": "EMPANADA",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "AGUACATE",
    "display": "AGUACATE",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "CHIPOTLE",
    "display": "CHIPOTLE",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "SOPAPILLA",
    "display": "SOPAPILLA",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "CHURROS",
    "display": "CHURROS",
    "cat": "Comida Mexicana",
    "clue": "Platillo, ingrediente o bebida típica de México"
  },
  {
    "word": "MITOCONDRIA",
    "display": "MITOCONDRIA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "FOTOSINTESIS",
    "display": "FOTOSINTESIS",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "GRAVEDAD",
    "display": "GRAVEDAD",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "ELECTRON",
    "display": "ELECTRON",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "MOLECULA",
    "display": "MOLECULA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "TELESCOPIO",
    "display": "TELESCOPIO",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "SUBLIMACION",
    "display": "SUBLIMACION",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "TERMODINAMICA",
    "display": "TERMODINAMICA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "NEUTRON",
    "display": "NEUTRON",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "CLOROFILA",
    "display": "CLOROFILA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "CROMOSOMA",
    "display": "CROMOSOMA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "ASTRONOMIA",
    "display": "ASTRONOMIA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "SATURNO",
    "display": "SATURNO",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "NEBULOSA",
    "display": "NEBULOSA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "GALAXIA",
    "display": "GALAXIA",
    "cat": "Ciencia",
    "clue": "Concepto o fenómeno científico"
  },
  {
    "word": "ESTETOSCOPIO",
    "display": "ESTETOSCOPIO",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "HIPERTENSION",
    "display": "HIPERTENSION",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "HEMOGLOBINA",
    "display": "HEMOGLOBINA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "PENICILINA",
    "display": "PENICILINA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "PANCREAS",
    "display": "PANCREAS",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "CEREBELO",
    "display": "CEREBELO",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "MELATONINA",
    "display": "MELATONINA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "ADRENALINA",
    "display": "ADRENALINA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "COLESTEROL",
    "display": "COLESTEROL",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "CIRUGIA",
    "display": "CIRUGIA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "RADIOLOGIA",
    "display": "RADIOLOGIA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "VITAMINA",
    "display": "VITAMINA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "ANTIBIOTICO",
    "display": "ANTIBIOTICO",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "NEURONA",
    "display": "NEURONA",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "ESQUELETO",
    "display": "ESQUELETO",
    "cat": "Medicina",
    "clue": "Término de anatomía o salud"
  },
  {
    "word": "TITANIC",
    "display": "TITANIC",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "INTERESTELAR",
    "display": "INTERESTELAR",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "GLADIADOR",
    "display": "GLADIADOR",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "JURASSIC",
    "display": "JURASSIC",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "INCEPTION",
    "display": "INCEPTION",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "PARASITOS",
    "display": "PARASITOS",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "CASABLANCA",
    "display": "CASABLANCA",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "RATATOUILLE",
    "display": "RATATOUILLE",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "COCO",
    "display": "COCO",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "AVENGERS",
    "display": "AVENGERS",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "MATRIX",
    "display": "MATRIX",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "PINOCHO",
    "display": "PINOCHO",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "ALADDIN",
    "display": "ALADDIN",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "SHREK",
    "display": "SHREK",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "FROZEN",
    "display": "FROZEN",
    "cat": "Películas",
    "clue": "Película famosa del cine"
  },
  {
    "word": "AUSTRALIA",
    "display": "AUSTRALIA",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "ARGENTINA",
    "display": "ARGENTINA",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "DINAMARCA",
    "display": "DINAMARCA",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "FILIPINAS",
    "display": "FILIPINAS",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "ISLANDIA",
    "display": "ISLANDIA",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "MARRUECOS",
    "display": "MARRUECOS",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "SINGAPUR",
    "display": "SINGAPUR",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "TAILANDIA",
    "display": "TAILANDIA",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "COLOMBIA",
    "display": "COLOMBIA",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "PORTUGAL",
    "display": "PORTUGAL",
    "cat": "Países",
    "clue": "País del mundo"
  },
  {
    "word": "ALGORITMO",
    "display": "ALGORITMO",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "BLUETOOTH",
    "display": "BLUETOOTH",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "JAVASCRIPT",
    "display": "JAVASCRIPT",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "COMPUTADORA",
    "display": "COMPUTADORA",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "SATELITE",
    "display": "SATELITE",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "INTERNET",
    "display": "INTERNET",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "MICROCHIP",
    "display": "MICROCHIP",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "PANTALLA",
    "display": "PANTALLA",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "SERVIDOR",
    "display": "SERVIDOR",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "ROBOTICA",
    "display": "ROBOTICA",
    "cat": "Tecnología",
    "clue": "Concepto o herramienta tecnológica"
  },
  {
    "word": "ORNITORRINCO",
    "display": "ORNITORRINCO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "AJOLOTE",
    "display": "AJOLOTE",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "CAPIBARA",
    "display": "CAPIBARA",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "MURCIELAGO",
    "display": "MURCIELAGO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "GUEPARDO",
    "display": "GUEPARDO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "COCODRILO",
    "display": "COCODRILO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "CANGURO",
    "display": "CANGURO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "PINGUINO",
    "display": "PINGUINO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "TARDIGRADO",
    "display": "TARDIGRADO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "FLAMENCO",
    "display": "FLAMENCO",
    "cat": "Animales",
    "clue": "Animal del reino natural"
  },
  {
    "word": "MINECRAFT",
    "display": "MINECRAFT",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "POKEMON",
    "display": "POKEMON",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "NINTENDO",
    "display": "NINTENDO",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "MARIACHI",
    "display": "MARIACHI",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "KARAOKE",
    "display": "KARAOKE",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "LOTERIA",
    "display": "LOTERIA",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "AJEDREZ",
    "display": "AJEDREZ",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "GUITARRA",
    "display": "GUITARRA",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "PIÑATA",
    "display": "PIÑATA",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  },
  {
    "word": "SERENATA",
    "display": "SERENATA",
    "cat": "Cultura Pop",
    "clue": "Elemento de cultura popular y entretenimiento"
  }
];

export const HOT_POTATO_PROMPTS = [
  "Cosas dentro de un refri",
  "Comidas mexicanas con maíz",
  "Países de Europa",
  "Juegos de consola",
  "Partes del cuerpo humano",
  "Animales que nadan",
  "Cosas de un hospital",
  "Frutas rojas o amarillas",
  "Marcas de autos",
  "Colores en inglés",
  "Películas animadas",
  "Sabores de helado",
  "Cosas en una mochila escolar",
  "Capitales del mundo",
  "Instrumentos musicales",
  "Deportes con pelota",
  "Cosas que se enchufan",
  "Superhéroes famosos",
  "Nombres de mujer con M",
  "Nombres de hombre con J",
  "Verbos que haces al despertar",
  "Cosas que hay en la playa",
  "Ingredientes de una pizza",
  "Tipos de tacos",
  "Postres fríos",
  "Apps que usas diario",
  "Ciudades de México",
  "Animales de granja",
  "Animales con pelo",
  "Cosas en una cocina",
  "Cosas de oficina",
  "Ropa de invierno",
  "Cosas que brillan",
  "Planetas y astros",
  "Profesiones y oficios",
  "Cosas en un baño",
  "Sabores de aguas frescas",
  "Comida callejera",
  "Cosas que vuelan",
  "Insectos",
  "Cosas de madera",
  "Cosas de vidrio",
  "Cosas redondas",
  "Herramientas de taller",
  "Cantantes famosos",
  "Series de TV o anime",
  "Equipos de fútbol",
  "Idiomas del mundo",
  "Monedas del mundo",
  "Cosas de fiesta",
  "Dulces mexicanos",
  "Panes dulces",
  "Cosas en una maleta",
  "Aves",
  "Reptiles y anfibios",
  "Cosas que dan frío",
  "Cosas que dan risa",
  "Palabras con doble R",
  "Materiales escolares",
  "Sitios turísticos"
];

export const BASTA_CATEGORIES = [
  "Comida o Bebida",
  "Animal",
  "País o Ciudad",
  "Profesión u Oficio",
  "Nombre de persona",
  "Color o Adjetivo",
  "Objeto de casa",
  "Deporte o Juego",
  "Película o Serie",
  "Canción o Artista",
  "Marca famosa",
  "Fruta o Verdura",
  "Parte del cuerpo",
  "Prenda de ropa",
  "Cosa de escuela",
  "Verbo",
  "Cosa del súper",
  "Cosa de hospital",
  "Transporte",
  "Cosa que se rompe"
];
