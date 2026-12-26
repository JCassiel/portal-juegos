// Preguntas clásicas rescatadas de la v6 (es-MX), deduplicadas contra los 8 bancos v8.
// Formato: [diff (1|2|3), cat, q, [opt0, opt1, opt2, opt3], ans (0..3), exp]
// Mapeo de dificultad v6 -> v8: 1,2 -> 1 | 3 -> 2 | 4,5 -> 3

export const V6_CLASSIC = [
  // ===== Sesgos Cognitivos y Psicología -> Ciencia =====
  [1, 'Ciencia', '¿Qué emoción básica surge ante un peligro inmediato?', ['El miedo', 'La nostalgia', 'El aburrimiento', 'La envidia'], 0, 'El miedo activa la respuesta de lucha o huida para proteger al organismo.'],
  [1, 'Ciencia', '¿Qué sesgo busca solo datos que confirman lo que creemos?', ['Efecto halo', 'Sesgo de confirmación', 'Anclaje', 'Aversión a la pérdida'], 1, 'El sesgo de confirmación filtra la información para reforzar creencias previas.'],
  [2, 'Ciencia', '¿Qué efecto hace que novatos sobreestimen su habilidad?', ['Efecto placebo', 'Efecto Pigmalión', 'Efecto Dunning-Kruger', 'Efecto espectador'], 2, 'Quien sabe poco sobre un tema suele no notar sus propias lagunas de conocimiento.'],
  [2, 'Ciencia', '¿Cómo se llama sentirse un fraude pese a tener logros reales?', ['Disonancia cognitiva', 'Efecto Zeigarnik', 'Fobia social', 'Síndrome del impostor'], 3, 'El síndrome del impostor lleva a atribuir los éxitos a la suerte y no al mérito.'],
  [3, 'Ciencia', '¿Qué experimento de 1961 midió la obediencia con descargas?', ['Experimento de Milgram', 'Cárcel de Stanford', 'Condicionamiento de Pavlov', 'Conformidad de Asch'], 0, 'Stanley Milgram demostró hasta qué punto la gente obedece figuras de autoridad.'],
  [3, 'Ciencia', '¿Qué falacia nos hace seguir en algo malo por lo ya invertido?', ['Falso dilema', 'Costo hundido', 'Hombre de paja', 'Pendiente resbaladiza'], 1, 'El costo hundido ignora que el tiempo o dinero ya gastado no se puede recuperar.'],

  // ===== Cine, Series y Anime -> Cine y Música =====
  [1, 'Cine y Música', '¿Cómo se llama el protagonista de Dragon Ball?', ['Vegeta', 'Naruto', 'Gokú', 'Seiya'], 2, 'Gokú es un guerrero saiyajin criado en la Tierra en la obra de Akira Toriyama.'],
  [1, 'Cine y Música', '¿Qué anime trata de un niño que quiere ser Hokage?', ['Bleach', 'One Piece', 'Attack on Titan', 'Naruto'], 3, 'Naruto Uzumaki sueña con liderar la Aldea Oculta de la Hoja como Hokage.'],
  [3, 'Cine y Música', '¿Cómo se llama la IA de 2001: Odisea del espacio?', ['HAL 9000', 'Skynet', 'JARVIS', 'VIKI'], 0, 'HAL 9000 es la supercomputadora a bordo de la nave Discovery One.'],

  // ===== Finanzas, Marcas y Vida Adulta -> Tecnología y Mundo / México =====
  [1, 'Tecnología y Mundo', '¿Cómo se llama el aumento sostenido de los precios?', ['Deflación', 'Inflación', 'Devaluación', 'Liquidez'], 1, 'La inflación reduce el poder adquisitivo de una moneda con el paso del tiempo.'],
  [1, 'México', '¿Qué significan las siglas IVA en México?', ['Índice de Venta Anual', 'Impuesto Vial Automotriz', 'Impuesto al Valor Agregado', 'Ingreso Variable Acumulado'], 2, 'El IVA en México es un impuesto indirecto al consumo con tasa general del 16 %.'],
  [1, 'Tecnología y Mundo', '¿Qué empresa empezó vendiendo libros en 1994?', ['eBay', 'Mercado Libre', 'Netflix', 'Amazon'], 3, 'Jeff Bezos fundó Amazon en 1994 como una librería en línea desde su garaje.'],
  [2, 'México', '¿Qué significan las siglas CAT en una tarjeta de crédito?', ['Costo Anual Total', 'Crédito Aprobado Temporal', 'Comisión por Atraso Total', 'Cálculo de Ahorro Técnico'], 0, 'El CAT resume en porcentaje los intereses, comisiones y gastos reales del crédito.'],
  [3, 'Tecnología y Mundo', '¿Qué empresa japonesa vendía naipes desde 1889?', ['Sony', 'Nintendo', 'Sega', 'Capcom'], 1, 'Nintendo nació en Kioto fabricando cartas hanafuda antes de dedicarse a videojuegos.'],
  [3, 'Tecnología y Mundo', '¿Cómo se llama la mezcla de estancamiento económico con alta inflación?', ['Recesión', 'Hiperinflación', 'Estanflación', 'Depresión'], 2, 'La estanflación combina bajo crecimiento, desempleo y alza de precios a la vez.'],

  // ===== Gastronomía del Mundo -> Geografía / México / Ciencia =====
  [1, 'Geografía', '¿De qué país es originario el sushi?', ['Corea del Sur', 'China', 'Tailandia', 'Japón'], 3, 'El sushi moderno con arroz avinagrado se popularizó en Japón durante el periodo Edo.'],
  [1, 'Geografía', '¿En qué país nacieron las papas fritas (french fries)?', ['Bélgica', 'Francia', 'Países Bajos', 'Reino Unido'], 0, 'La tradición belga las atribuye al valle del río Mosa desde el siglo XVII.'],
  [3, 'México', '¿En qué ciudad nació la ensalada César en 1924?', ['Ensenada', 'Tijuana', 'Cancún', 'Guadalajara'], 1, 'El chef italiano Caesar Cardini la creó en su restaurante de Tijuana, Baja California.'],
  [3, 'Ciencia', '¿Qué enzima de la piña pica la lengua?', ['Pepsina', 'Amilasa', 'Bromelina', 'Lactasa'], 2, 'La bromelina descompone proteínas en la boca y causa esa leve sensación de ardor.'],

  // ===== Mitos Médicos vs. Realidad -> Ciencia =====
  [1, 'Ciencia', '¿Sirve un antibiótico para tratar la gripe viral?', ['Sí, la cura más rápido', 'Sí, si se toma doble dosis', 'Solo si hay fiebre alta', 'No, solo ataca bacterias'], 3, 'Los antibióticos no funcionan contra virus como los de la gripe o el resfriado.'],
  [1, 'Ciencia', '¿Se debe poner pasta de dientes en una quemadura leve?', ['No, solo agua fresca', 'Sí, para enfriar la piel', 'Sí, si lleva flúor', 'No, mejor mantequilla'], 0, 'La pasta retiene el calor e irrita; lo indicado es agua corriente fresca varios minutos.'],
  [2, 'Ciencia', '¿Por qué nació el mito de que la zanahoria da visión nocturna?', ['Por un comercial antiguo', 'Propaganda militar en la 2.ª GM', 'Un error de traducción', 'Un estudio mal citado'], 1, 'Los británicos ocultaron el radar aéreo diciendo que sus pilotos comían zanahoria.'],
  [3, 'Ciencia', '¿Cuál es el antídoto para una sobredosis de paracetamol?', ['Atropina', 'Naloxona', 'N-acetilcisteína', 'Vitamina K'], 2, 'La N-acetilcisteína repone el glutatión hepático y protege al hígado del daño tóxico.'],

  // ===== Medicina y Anatomía -> Ciencia =====
  [3, 'Ciencia', '¿Cómo se llama el marcapasos natural del corazón?', ['Nódulo auriculoventricular', 'Haz de His', 'Fibras de Purkinje', 'Nodo sinoauricular'], 3, 'El nodo sinoauricular genera los impulsos eléctricos que marcan el ritmo cardiaco.'],

  // ===== Matemáticas y Lógica -> Ciencia =====
  [1, 'Ciencia', '¿Cuánto es 7 × 8?', ['56', '54', '64', '48'], 0, 'Siete veces ocho equivale a 56.'],
  [1, 'Ciencia', '¿Cuál es la raíz cuadrada de 144?', ['11', '12', '14', '16'], 1, 'Porque 12 multiplicado por 12 es igual a 144.'],
  [2, 'Ciencia', '¿Cuál es el factorial de 5 (5!)?', ['25', '60', '120', '150'], 2, 'Se calcula multiplicando 5 × 4 × 3 × 2 × 1 = 120.'],
  [3, 'Ciencia', '¿Cuál es la derivada de x²?', ['x', 'x²/2', '2x²', '2x'], 3, 'Por la regla de la potencia, la derivada de xⁿ es n·xⁿ⁻¹.'],
  [3, 'Ciencia', '¿Qué identidad une e, i, π, 1 y 0?', ['Identidad de Euler', 'Teorema de Fermat', 'Identidad de Pitágoras', 'Ecuación de Laplace'], 0, 'La fórmula e^(iπ) + 1 = 0 relaciona cinco constantes clave de las matemáticas.'],

  // ===== Física y Química -> Ciencia =====
  [3, 'Ciencia', '¿Cuál es el elemento químico más electronegativo?', ['Oxígeno (O)', 'Flúor (F)', 'Cloro (Cl)', 'Nitrógeno (N)'], 1, 'El flúor encabeza la escala de Pauling con un valor cercano a 3.98.'],

  // ===== Biología y Naturaleza -> Ciencia =====
  [1, 'Ciencia', '¿Qué mamífero pone huevos y tiene pico plano?', ['Castor', 'Nutria', 'Ornitorrinco', 'Armadillo'], 2, 'El ornitorrinco es un monotrema originario de Australia que pone huevos.'],
  [2, 'Ciencia', '¿Cuál es el único mamífero con vuelo sostenido?', ['Ardilla voladora', 'Lémur volador', 'Petauro del azúcar', 'Murciélago'], 3, 'Sus alas son extremidades adaptadas que le permiten volar activamente, no solo planear.'],
  [3, 'Ciencia', '¿Qué ciencia estudia específicamente a las aves?', ['Ornitología', 'Ictiología', 'Entomología', 'Herpetología'], 0, 'La ornitología abarca la anatomía, migración, canto y ecología de las aves.'],
  [3, 'Ciencia', '¿Cómo se llama el rasgo larvario que conserva el ajolote adulto?', ['Metamorfosis', 'Neotenia', 'Mimetismo', 'Simbiosis'], 1, 'La neotenia le permite conservar branquias externas y alcanzar la madurez en el agua.'],

  // ===== Astronomía y Espacio -> Ciencia =====
  [2, 'Ciencia', '¿Qué telescopio espacial se lanzó en diciembre de 2021?', ['Hubble', 'Spitzer', 'James Webb', 'Kepler'], 2, 'El James Webb observa el universo en infrarrojo desde el punto de Lagrange L2.'],
  [3, 'Ciencia', '¿Cómo se llama el punto orbital más cercano al Sol?', ['Afelio', 'Perigeo', 'Cenit', 'Perihelio'], 3, 'La Tierra alcanza el perihelio a inicios de enero, a unos 147 millones de km del Sol.'],

  // ===== Economía y Derecho -> Tecnología y Mundo / México =====
  [1, 'Tecnología y Mundo', '¿Cómo se llama la ley suprema de un país?', ['Constitución', 'Código civil', 'Reglamento', 'Decreto'], 0, 'La Constitución establece los derechos fundamentales y la estructura del Estado.'],
  [1, 'Tecnología y Mundo', '¿Cuántos poderes clásicos tiene el Estado?', ['2 poderes', '3 poderes', '4 poderes', '5 poderes'], 1, 'Montesquieu propuso la división en Ejecutivo, Legislativo y Judicial.'],
  [2, 'México', '¿Qué recurso mexicano protege derechos constitucionales?', ['Acción popular', 'Fuero común', 'Juicio de amparo', 'Voto de censura'], 2, 'El juicio de amparo protege a las personas contra actos abusivos de autoridad.'],

  // ===== Filosofía y Ética -> Arte y Literatura / Historia =====
  [1, 'Arte y Literatura', '¿Qué significa literalmente la palabra filosofía?', ['Ciencia de la mente', 'Arte de debatir', 'Estudio del ser', 'Amor a la sabiduría'], 3, 'Proviene del griego «philos» (amor) y «sophia» (sabiduría).'],
  [1, 'Historia', '¿Quién escribió «Pienso, luego existo»?', ['René Descartes', 'Aristóteles', 'Immanuel Kant', 'Platón'], 0, 'Descartes formuló la frase en francés como base de la duda metódica.'],
  [2, 'Historia', '¿Cómo se llama el método de preguntas de Sócrates?', ['Dialéctica', 'Mayéutica', 'Retórica', 'Escolástica'], 1, 'La mayéutica busca que el interlocutor descubra la verdad mediante preguntas.'],

  // ===== Historia -> Historia =====
  [1, 'Historia', '¿En qué año terminó la Segunda Guerra Mundial?', ['1943', '1944', '1945', '1947'], 2, 'Terminó en 1945 tras la rendición de Alemania en mayo y de Japón en septiembre.'],
  [2, 'Historia', '¿En qué año cayó Constantinopla?', ['1415', '1492', '1521', '1453'], 3, 'Los otomanos tomaron Constantinopla en 1453, fin del Imperio bizantino.'],

  // ===== Geografía -> Geografía =====
  [1, 'Geografía', '¿Cuál es la capital de Francia?', ['París', 'Lyon', 'Marsella', 'Niza'], 0, 'París se ubica a orillas del río Sena y es el centro político y cultural francés.'],
  [3, 'Geografía', '¿Cuál es la capital de Bután?', ['Katmandú', 'Timbu', 'Daca', 'Naipyidó'], 1, 'Timbu se ubica en los montes del Himalaya y carece de semáforos tradicionales.'],

  // ===== Tecnología -> Tecnología y Mundo =====
  [1, 'Tecnología y Mundo', '¿Qué empresa creó el iPhone?', ['Samsung', 'Google', 'Apple', 'Microsoft'], 2, 'Steve Jobs presentó el primer iPhone en enero de 2007 en San Francisco.'],
  [1, 'Tecnología y Mundo', '¿Qué lenguaje estructura el contenido de una página web?', ['SQL', 'CSS', 'JSON', 'HTML'], 3, 'HTML define títulos, párrafos, enlaces e imágenes mediante etiquetas.'],
  [2, 'Tecnología y Mundo', '¿Quién creó el lenguaje de programación Python?', ['Guido van Rossum', 'Linus Torvalds', 'James Gosling', 'Brendan Eich'], 0, 'Guido van Rossum lo diseñó a finales de los 80 priorizando la legibilidad.'],

  // ===== Música -> Cine y Música =====
  [1, 'Cine y Música', '¿De qué ciudad son originarios The Beatles?', ['Londres', 'Liverpool', 'Mánchester', 'Dublín'], 1, 'La banda se formó en Liverpool en 1960 antes de revolucionar el pop mundial.'],
  [3, 'Cine y Música', '¿Quién compuso el «Danzón n.º 2»?', ['Silvestre Revueltas', 'José Pablo Moncayo', 'Arturo Márquez', 'Carlos Chávez'], 2, 'El sonorense Arturo Márquez lo estrenó en 1994; es un clásico sinfónico mexicano.'],

  // ===== Cultura General -> Tecnología y Mundo / Cine y Música =====
  [1, 'Tecnología y Mundo', '¿Cuántos meses del año tienen exactamente 31 días?', ['5 meses', '6 meses', '8 meses', '7 meses'], 3, 'Son enero, marzo, mayo, julio, agosto, octubre y diciembre.'],
  [1, 'Cine y Música', '¿Qué significa la palabra japonesa «karaoke»?', ['Orquesta vacía', 'Voz libre', 'Canto nocturno', 'Canción compartida'], 0, 'Proviene de «kara» (vacío) y «oke» (abreviatura de orquesta).'],

  // ===== Videojuegos y Geek -> Tecnología y Mundo =====
  [1, 'Tecnología y Mundo', '¿Cómo se llama el hermano de Mario Bros?', ['Wario', 'Luigi', 'Toad', 'Yoshi'], 1, 'Luigi debutó en 1983 y suele destacar por su traje verde y salto más alto.'],
  [1, 'Tecnología y Mundo', '¿Qué Pokémon ocupa el número #001 de la Pokédex?', ['Pikachu', 'Charmander', 'Bulbasaur', 'Squirtle'], 2, 'Bulbasaur es un Pokémon de tipo planta/veneno de la primera generación.'],

  // ===== Mitología y Leyendas -> Arte y Literatura =====
  [1, 'Arte y Literatura', '¿Quién es el dios griego del cielo y el trueno?', ['Poseidón', 'Hades', 'Apolo', 'Zeus'], 3, 'Zeus gobierna el Olimpo y blande el rayo como símbolo de su poder.'],
  [1, 'Arte y Literatura', '¿Qué dios nórdico porta el martillo Mjolnir?', ['Thor', 'Odín', 'Loki', 'Tyr'], 0, 'Thor es el dios del trueno en la mitología nórdica y protector de Midgard.'],

  // ===== Comida y Antojitos -> México / Ciencia =====
  [1, 'México', '¿Qué fruta acompaña tradicionalmente al taco al pastor?', ['Mango', 'Piña', 'Limón dulce', 'Papaya'], 1, 'La piña asada aporta un contraste dulce y ácido al adobo del cerdo.'],
  [1, 'Ciencia', '¿Qué escala mide el nivel de picor de un chile?', ['Richter', 'Mohs', 'Scoville', 'Beaufort'], 2, 'La escala Scoville estima la concentración de capsaicina en el fruto.'],

  // ===== Memes e Internet -> Tecnología y Mundo =====
  [1, 'Tecnología y Mundo', '¿De qué raza era el perro del meme Doge?', ['Pug', 'Akita', 'Corgi', 'Shiba Inu'], 3, 'Kabosu, una perra shiba inu japonesa, protagonizó el célebre meme de 2013.'],
  [1, 'Tecnología y Mundo', '¿Cuál era el nombre real del perro del meme Cheems?', ['Balltze', 'Kabosu', 'Gabe', 'Doge'], 0, 'Balltze fue un shiba inu de Hong Kong que se volvió ícono mundial de internet.'],

  // ===== Datos Absurdos -> Ciencia / Geografía =====
  [1, 'Ciencia', '¿Qué animal no puede sacar la lengua?', ['Camaleón', 'Cocodrilo', 'Rana', 'Oso hormiguero'], 1, 'Una membrana fija su lengua al piso de la boca para protegerla al morder.'],
  [1, 'Geografía', '¿Cuál es el animal nacional oficial de Escocia?', ['Dragón', 'León', 'Unicornio', 'Ciervo'], 2, 'El unicornio aparece en la heráldica escocesa desde la Edad Media como símbolo de pureza.'],

  // ===== Vida Mexa y Dichos -> México =====
  [1, 'México', 'En México, ¿qué significa la palabra «chamba»?', ['Comida', 'Fiesta', 'Prisa', 'Trabajo'], 3, '«Chamba» es una voz coloquial muy usada en México para referirse al empleo o trabajo.'],
  [1, 'México', '¿De qué lengua indígena proviene la palabra «tianguis»?', ['Náhuatl', 'Maya', 'Zapoteco', 'Purépecha'], 0, 'Deriva del náhuatl «tianquiztli», que designaba a los mercados tradicionales.'],

  // ===== Animales Chistosos -> Ciencia =====
  [1, 'Ciencia', '¿Qué roedor gigante sudamericano es famoso por su calma?', ['Castor', 'Capibara', 'Chinchilla', 'Nutria'], 1, 'El capibara es el roedor más grande del mundo y vive en grupos cerca del agua.'],
  [1, 'Ciencia', '¿En qué animal marino queda embarazado el macho?', ['Pez payaso', 'Estrella de mar', 'Caballito de mar', 'Pulpo'], 2, 'La hembra deposita los huevos en la bolsa incubadora del macho hasta que nacen.'],

  // ===== Fails Históricos -> Historia / México =====
  [1, 'Historia', '¿Qué país perdió la llamada «Guerra del Emú» en 1932?', ['Sudáfrica', 'Nueva Zelanda', 'Argentina', 'Australia'], 3, 'El ejército australiano no logró controlar la plaga de emúes pese a usar ametralladoras.'],
  [1, 'México', '¿Cómo se llamó el conflicto entre México y Francia en 1838 por un pastelero?', ['Guerra de los Pasteles', 'Guerra de Reforma', 'Intervención de Puebla', 'Rebelión de los Cristeros'], 0, 'Inició por reclamos franceses, incluido el saqueo de una pastelería en Tacubaya.'],

  // ===== Inventos Raros -> Tecnología y Mundo =====
  [1, 'Tecnología y Mundo', '¿Qué electrodoméstico se inventó tras derretirse un chocolate?', ['Tostador', 'Microondas', 'Freidora de aire', 'Cafetera'], 1, 'En 1945, Percy Spencer notó que un radar había fundido una barra en su bolsillo.'],

  // ===== Adivinanzas -> Arte y Literatura =====
  [1, 'Arte y Literatura', 'Cuanto más seca, más se moja. ¿Qué es?', ['La esponja', 'La nube', 'La toalla', 'La tierra'], 2, 'Mientras seca el cuerpo o las manos, la toalla va absorbiendo la humedad.'],
  [1, 'Arte y Literatura', '¿Qué se rompe con solo decir su nombre?', ['El secreto', 'La promesa', 'El vidrio', 'El silencio'], 3, 'Al pronunciar la palabra «silencio» en voz alta, deja de haberlo.'],
];
