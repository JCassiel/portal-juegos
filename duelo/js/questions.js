// Banco ampliado de preguntas de cultura general en español (es-MX)
// Cada entrada: { id, cat, diff: 1|2|3, q, opts: [4], ans: 0..3, exp }

export const CATEGORIES = [
  { id: 'Geografía', label: '🌎 Geografía', color: '#22d3ee', arena: 'observatorio' },
  { id: 'Ciencia', label: '🔬 Ciencia', color: '#4ade80', arena: 'synthwave' },
  { id: 'Historia', label: '📜 Historia', color: '#fbbf24', arena: 'coliseo' },
  { id: 'Arte y Literatura', label: '🎨 Arte y Literatura', color: '#f0abfc', arena: 'observatorio' },
  { id: 'Cine y Música', label: '🎬 Cine y Música', color: '#fb7185', arena: 'synthwave' },
  { id: 'Deporte', label: '⚽ Deporte', color: '#a3e635', arena: 'estadio' },
  { id: 'México', label: '🇲🇽 México', color: '#34d399', arena: 'azteca' },
  { id: 'Tecnología y Mundo', label: '💻 Tecnología y Mundo', color: '#818cf8', arena: 'fortaleza' },
];

export const RAW_QUESTIONS = [
  // 🌎 Geografía (16)
  ['Geografía', 1, '¿Cuál es la capital de Australia?', ['Sídney', 'Canberra', 'Melbourne', 'Perth'], 1, 'Canberra fue elegida capital en 1908 como equilibrio entre Sídney y Melbourne.'],
  ['Geografía', 1, '¿Qué río atraviesa Egipto de sur a norte?', ['Éufrates', 'Níger', 'Nilo', 'Jordán'], 2, 'El Nilo mide cerca de 6,650 km y dio origen a la civilización egipcia.'],
  ['Geografía', 1, '¿Cuál es el desierto cálido más grande del planeta?', ['Gobi', 'Sahara', 'Atacama', 'Kalahari'], 1, 'El Sahara ocupa gran parte del norte de África con más de 9 millones de km².'],
  ['Geografía', 1, '¿Cuál es el océano más grande de la Tierra?', ['Atlántico', 'Índico', 'Ártico', 'Pacífico'], 3, 'El océano Pacífico cubre aproximadamente un tercio de la superficie terrestre.'],
  ['Geografía', 1, '¿En qué continente se encuentra la cordillera de los Andes?', ['Europa', 'América del Sur', 'Asia', 'Oceanía'], 1, 'Los Andes recorren siete países sudamericanos a lo largo de unos 7,000 km.'],
  ['Geografía', 1, '¿Cuál es la montaña más alta sobre el nivel del mar?', ['K2', 'Everest', 'Aconcagua', 'Denali'], 1, 'El monte Everest alcanza 8,849 metros en la cordillera del Himalaya.'],
  ['Geografía', 2, '¿Qué país tiene la mayor población del mundo desde 2023?', ['China', 'India', 'Estados Unidos', 'Indonesia'], 1, 'India superó a China en población estimada en 2023 con más de 1,400 millones.'],
  ['Geografía', 2, '¿Cuál es la capital de Canadá?', ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], 2, 'Ottawa es la capital federal canadiense, ubicada en la provincia de Ontario.'],
  ['Geografía', 2, '¿Qué estrecho separa a España de Marruecos?', ['Bósforo', 'Gibraltar', 'Ormuz', 'Magallanes'], 1, 'El estrecho de Gibraltar conecta el océano Atlántico con el mar Mediterráneo.'],
  ['Geografía', 2, '¿Cuál es el río más caudaloso del mundo?', ['Misisipi', 'Amazonas', 'Yangtsé', 'Danubio'], 1, 'El Amazonas descarga más agua que los siguientes siete ríos juntos.'],
  ['Geografía', 2, '¿En qué país se ubica la antigua ciudad de Petra?', ['Egipto', 'Jordania', 'Líbano', 'Siria'], 1, 'Petra fue excavada en roca rosada por los nabateos en el actual territorio jordano.'],
  ['Geografía', 2, '¿Qué país tiene forma de bota en el mapa de Europa?', ['Grecia', 'Portugal', 'Italia', 'Croacia'], 2, 'La península itálica parece patear la isla de Sicilia.'],
  ['Geografía', 3, '¿Cuál es la capital de Islandia?', ['Oslo', 'Reikiavik', 'Helsinki', 'Tallin'], 1, 'Reikiavik es la capital de un estado soberano más septentrional del mundo.'],
  ['Geografía', 3, '¿Qué lago es el más profundo de la Tierra?', ['Tanganica', 'Superior', 'Baikal', 'Titicaca'], 2, 'El lago Baikal, en Siberia, supera los 1,640 metros de profundidad.'],
  ['Geografía', 3, '¿Qué país posee más husos horarios contando territorios?', ['Rusia', 'Estados Unidos', 'Francia', 'Canadá'], 2, 'Gracias a sus territorios de ultramar, Francia suma 12 husos horarios distintos.'],
  ['Geografía', 3, '¿En qué continente se encuentra el desierto de Atacama?', ['África', 'América del Sur', 'Asia', 'Australia'], 1, 'Ubicado en el norte de Chile, es el desierto no polar más árido del planeta.'],

  // 🔬 Ciencia (16)
  ['Ciencia', 1, '¿Qué planeta es conocido como el planeta rojo?', ['Venus', 'Marte', 'Júpiter', 'Mercurio'], 1, 'El óxido de hierro en la superficie de Marte le da su tono rojizo.'],
  ['Ciencia', 1, '¿Cuál es el símbolo químico del oro?', ['Ag', 'Fe', 'Au', 'Pb'], 2, 'Au proviene del latín aurum, que significa amanecer brillante.'],
  ['Ciencia', 1, '¿Cuántos huesos tiene aproximadamente un adulto?', ['106', '206', '306', '406'], 1, 'Un bebé nace con cerca de 300 huesos que luego se fusionan hasta 206.'],
  ['Ciencia', 1, '¿Qué órgano bombea sangre a todo el cuerpo?', ['Hígado', 'Cerebro', 'Corazón', 'Pulmón'], 2, 'El corazón humano late alrededor de 100,000 veces cada día.'],
  ['Ciencia', 1, '¿Cuál es el animal terrestre más rápido del mundo?', ['León', 'Guepardo', 'Caballo', 'Antílope'], 1, 'El guepardo alcanza más de 95 km/h en carreras cortas.'],
  ['Ciencia', 1, '¿Qué gas compone cerca del 78% de la atmósfera terrestre?', ['Oxígeno', 'Dióxido de carbono', 'Nitrógeno', 'Argón'], 2, 'El nitrógeno es el gas más abundante; el oxígeno ronda el 21%.'],
  ['Ciencia', 2, '¿Qué partícula subatómica tiene carga eléctrica negativa?', ['Protón', 'Neutrón', 'Electrón', 'Positrón'], 2, 'Los electrones orbitan alrededor del núcleo formado por protones y neutrones.'],
  ['Ciencia', 2, '¿Cómo se llama el proceso por el que las plantas fabrican alimento con luz?', ['Fermentación', 'Fotosíntesis', 'Respiración', 'Ósmosis'], 1, 'La fotosíntesis transforma agua y CO₂ en glucosa usando luz solar.'],
  ['Ciencia', 2, '¿Cuál es el metal líquido a temperatura ambiente?', ['Plomo', 'Mercurio', 'Galio', 'Estaño'], 1, 'El mercurio (Hg) permanece líquido hasta los -38.8 °C.'],
  ['Ciencia', 2, '¿Qué planeta tiene los anillos más espectaculares y visibles?', ['Urano', 'Neptuno', 'Saturno', 'Júpiter'], 2, 'Los anillos de Saturno están hechos principalmente de hielo y polvo.'],
  ['Ciencia', 2, '¿Qué unidad se usa para medir la resistencia eléctrica?', ['Voltio', 'Amperio', 'Ohmio', 'Vatio'], 2, 'El ohmio (Ω) honra al físico alemán Georg Simon Ohm.'],
  ['Ciencia', 2, '¿Qué vitámina produce la piel al exponerse al sol?', ['Vitamina A', 'Vitamina C', 'Vitamina D', 'Vitamina K'], 2, 'La vitamina D es clave para la absorción de calcio y los huesos.'],
  ['Ciencia', 3, '¿Qué científico propuso la teoría de la relatividad general?', ['Newton', 'Einstein', 'Tesla', 'Maxwell'], 1, 'Albert Einstein la publicó en 1915, describiendo la gravedad como curvatura del espacio-tiempo.'],
  ['Ciencia', 3, '¿Qué base nitrogenada aparece en el ARN pero no en el ADN?', ['Adenina', 'Guanina', 'Uracilo', 'Citosina'], 2, 'El ARN sustituye la timina del ADN por uracilo.'],
  ['Ciencia', 3, '¿Cuántos pares de cromosomas tiene normalmente una célula humana?', ['21', '23', '46', '48'], 1, 'Son 23 pares, lo que suma 46 cromosomas en total.'],
  ['Ciencia', 3, '¿Qué fenómeno explica que el cielo se vea azul de día?', ['Efecto Doppler', 'Dispersión de Rayleigh', 'Refracción total', 'Difracción'], 1, 'La atmósfera dispersa más las ondas cortas (azules) de la luz solar.'],

  // 📜 Historia (16)
  ['Historia', 1, '¿En qué año llegó Cristóbal Colón a América?', ['1482', '1492', '1502', '1521'], 1, 'La expedición desembarcó el 12 de octubre de 1492 en el Caribe.'],
  ['Historia', 1, '¿Qué antigua civilización construyó las pirámides de Guiza?', ['Romana', 'Egipcia', 'Griega', 'Persa'], 1, 'Las grandes pirámides fueron levantadas hace más de 4,500 años.'],
  ['Historia', 1, '¿Qué muro cayó en noviembre de 1989 marcando el fin de la Guerra Fría?', ['Muralla China', 'Muro de Berlín', 'Muro de Adriano', 'Muro de Jerusalén'], 1, 'La caída del Muro de Berlín reunificó Alemania poco después.'],
  ['Historia', 1, '¿En qué ciudad nació el Imperio Romano?', ['Atenas', 'Cartago', 'Roma', 'Alejandría'], 2, 'Según la tradición, Roma fue fundada en 753 a.C.'],
  ['Historia', 1, '¿Qué barco se hundió en 1912 en su viaje inaugural?', ['Britannic', 'Titanic', 'Lusitania', 'Queen Mary'], 1, 'El RMS Titanic chocó contra un iceberg en el Atlántico Norte.'],
  ['Historia', 1, '¿Quién fue la primera mujer en ganar dos premios Nobel?', ['Rosalind Franklin', 'Marie Curie', 'Ada Lovelace', 'Hypatia'], 1, 'Marie Curie ganó Física (1903) y Química (1911).'],
  ['Historia', 2, '¿En qué año comenzó la Revolución Francesa?', ['1776', '1789', '1804', '1815'], 1, 'La toma de la Bastilla ocurrió el 14 de julio de 1789.'],
  ['Historia', 2, '¿Qué imperio construyó la ciudadela de Machu Picchu?', ['Maya', 'Azteca', 'Inca', 'Olmeca'], 2, 'Machu Picchu se erigió en el siglo XV bajo el gobierno de Pachacútec.'],
  ['Historia', 2, '¿Qué invento de Gutenberg revolucionó la difusión del conocimiento?', ['Telégrafo', 'Imprenta de tipos móviles', 'Telescopio', 'Brújula'], 1, 'Hacia 1440, la imprenta permitió imprimir libros en masa en Europa.'],
  ['Historia', 2, '¿En qué país nació el Renacimiento europeo?', ['Francia', 'Italia', 'Inglaterra', 'Alemania'], 1, 'Florencia fue la cuna cultural del Renacimiento en el siglo XV.'],
  ['Historia', 2, '¿Qué evento mundial inició en 1914 y terminó en 1918?', ['Guerra Fría', 'Primera Guerra Mundial', 'Segunda Guerra Mundial', 'Revolución Industrial'], 1, 'También llamada la Gran Guerra, involucró a potencias de varios continentes.'],
  ['Historia', 2, '¿Qué líder impulsó la independencia pacífica de la India?', ['Mandela', 'Mahatma Gandhi', 'Bolívar', 'Lincoln'], 1, 'Gandhi promovió la no violencia (ahimsa) frente al dominio británico.'],
  ['Historia', 3, '¿En qué año cayó el Imperio Romano de Occidente?', ['313 d.C.', '410 d.C.', '476 d.C.', '1453 d.C.'], 2, 'En 476 d.C., Rómulo Augústulo fue depuesto por Odoacro.'],
  ['Historia', 3, '¿Qué ciudad antigua fue cubierta por el volcán Vesubio en el 79 d.C.?', ['Esparta', 'Pompeya', 'Tebas', 'Cartago'], 1, 'La ceniza preservó calles, frescos y objetos cotidianos durante siglos.'],
  ['Historia', 3, '¿Qué documento inglés de 1215 limitó el poder del rey?', ['Carta Magna', 'Tratado de Westfalia', 'Declaración de Derechos', 'Edicto de Nantes'], 0, 'La Carta Magna sentó precedentes clave del constitucionalismo moderno.'],
  ['Historia', 3, '¿Qué civilización antigua desarrolló la escritura cuneiforme?', ['Fenicia', 'Sumeria', 'Griega', 'Etrusca'], 1, 'Los sumerios en Mesopotamia grababan signos en tablillas de arcilla.'],

  // 🎨 Arte y Literatura (16)
  ['Arte y Literatura', 1, '¿Quién pintó la Mona Lisa (La Gioconda)?', ['Picasso', 'Van Gogh', 'Leonardo da Vinci', 'Dalí'], 2, 'Da Vinci la pintó a comienzos del siglo XVI y hoy está en el Louvre.'],
  ['Arte y Literatura', 1, '¿Quién escribió «Don Quijote de la Mancha»?', ['Cervantes', 'Lope de Vega', 'Quevedo', 'Góngora'], 0, 'La primera parte se publicó en 1605 y es cumbre de la literatura española.'],
  ['Arte y Literatura', 1, '¿Quién pintó «La noche estrellada»?', ['Monet', 'Vincent van Gogh', 'Klimt', 'Munch'], 1, 'Van Gogh la creó en 1889 en Saint-Rémy-de-Provence.'],
  ['Arte y Literatura', 1, '¿Cuántos colores clásicos tiene el arcoíris?', ['5', '6', '7', '8'], 2, 'Tradicionalmente: rojo, naranja, amarillo, verde, azul, añil y violeta.'],
  ['Arte y Literatura', 1, '¿Quién escribió la tragedia «Romeo y Julieta»?', ['Molière', 'William Shakespeare', 'Dante', 'Goethe'], 1, 'Shakespeare la escribió en la década de 1590 en Inglaterra.'],
  ['Arte y Literatura', 1, '¿Qué autor creó «Cien años de soledad»?', ['Borges', 'Octavio Paz', 'Gabriel García Márquez', 'Cortázar'], 2, 'La novela de 1967 es la obra cumbre del realismo mágico.'],
  ['Arte y Literatura', 2, '¿Qué movimiento artístico destacó por los relojes derretidos de Dalí?', ['Cubismo', 'Impresionismo', 'Surrealismo', 'Barroco'], 2, 'El surrealismo exploró el inconsciente y el mundo de los sueños.'],
  ['Arte y Literatura', 2, '¿Quién pintó el techo de la Capilla Sixtina?', ['Rafael', 'Miguel Ángel', 'Donatello', 'Botticelli'], 1, 'Miguel Ángel trabajó en los frescos entre 1508 y 1512.'],
  ['Arte y Literatura', 2, '¿Qué escritor mexicano ganó el Nobel de Literatura en 1990?', ['Juan Rulfo', 'Carlos Fuentes', 'Octavio Paz', 'Elena Poniatowska'], 2, 'Octavio Paz es autor de «El laberinto de la soledad».'],
  ['Arte y Literatura', 2, '¿Quién escribió «El Principito»?', ['Julio Verne', 'Antoine de Saint-Exupéry', 'Victor Hugo', 'Camus'], 1, 'Publicado en 1943, es uno de los libros más traducidos del mundo.'],
  ['Arte y Literatura', 2, '¿En qué ciudad se encuentra el museo del Prado?', ['Barcelona', 'París', 'Madrid', 'Lisboa'], 2, 'El Prado alberga obras maestras de Velázquez, Goya y El Bosco.'],
  ['Arte y Literatura', 2, '¿Qué pintor es célebre por sus nenúfares impresionistas?', ['Claude Monet', 'Cézanne', 'Renoir', 'Degas'], 0, 'Monet pintó decenas de versiones de su jardín en Giverny.'],
  ['Arte y Literatura', 3, '¿Quién escribió «Pedro Páramo»?', ['Juan Rulfo', 'Mario Vargas Llosa', 'Pablo Neruda', 'Isabel Allende'], 0, 'Publicada en 1955, es una novela fundamental de la literatura mexicana.'],
  ['Arte y Literatura', 3, '¿Qué escultor creó «El Pensador»?', ['Bernini', 'Auguste Rodin', 'Brancusi', 'Giacometti'], 1, 'Rodin concibió la escultura originalmente como parte de «La puerta del Infierno».'],
  ['Arte y Literatura', 3, '¿Quién compuso «La Divina Comedia»?', ['Petrarca', 'Boccaccio', 'Dante Alighieri', 'Virgilio'], 2, 'Dante narra el viaje por el Infierno, el Purgatorio y el Paraíso.'],
  ['Arte y Literatura', 3, '¿De qué corriente fue pionero Pablo Picasso junto con Georges Braque?', ['Fauvismo', 'Cubismo', 'Expresionismo', 'Futurismo'], 1, 'El cubismo fragmentó la perspectiva en planos geométricos.'],

  // 🎬 Cine y Música (16)
  ['Cine y Música', 1, '¿Cuántas cuerdas tiene una guitarra clásica estándar?', ['4', '5', '6', '7'], 2, 'Afinadas en Mi, La, Re, Sol, Si y Mi.'],
  ['Cine y Música', 1, '¿Qué banda lanzó el clásico «Bohemian Rhapsody»?', ['Queen', 'ABBA', 'The Beatles', 'Pink Floyd'], 0, 'Compuesta por Freddie Mercury en 1975 para «A Night at the Opera».'],
  ['Cine y Música', 1, '¿Quién dirigió «Titanic» y «Avatar»?', ['Spielberg', 'James Cameron', 'Nolan', 'Scott'], 1, 'James Cameron rompió récords mundiales de taquilla con ambas películas.'],
  ['Cine y Música', 1, '¿Cuántas teclas tiene un piano estándar moderno?', ['66', '76', '88', '96'], 2, 'Incluye 52 teclas blancas y 36 negras.'],
  ['Cine y Música', 1, '¿Qué nota sigue en la escala: Do, Re, Mi, Fa, Sol, La…?', ['Si', 'Do#', 'Reb', 'Sol'], 0, 'En el sistema anglosajón equivale a la letra B.'],
  ['Cine y Música', 1, '¿Quién compuso la Novena Sinfonía («Oda a la Alegría»)?', ['Mozart', 'Bach', 'Beethoven', 'Chopin'], 2, 'Beethoven la estrenó en 1824 cuando ya estaba casi completamente sordo.'],
  ['Cine y Música', 2, '¿Qué estudio de animación produjo «El viaje de Chihiro»?', ['Pixar', 'Studio Ghibli', 'DreamWorks', 'Disney'], 1, 'Dirigida por Hayao Miyazaki, ganó el Óscar a mejor película animada.'],
  ['Cine y Música', 2, '¿Qué película mexicana de 2018 ganó 3 premios Óscar con Alfonso Cuarón?', ['Amores perros', 'Roma', 'Y tu mamá también', 'Macario'], 1, 'Roma triunfó en Dirección, Fotografía y Película Extranjera.'],
  ['Cine y Música', 2, '¿Qué instrumento se considera el «rey de las cuerdas frotadas» en la orquesta?', ['Oboe', 'Violín', 'Trompa', 'Arpa'], 1, 'El violín es el más agudo y numeroso de la familia de cuerdas.'],
  ['Cine y Música', 2, '¿Quién dirigió «Origen» (Inception) e «Interstellar»?', ['Tarantino', 'Christopher Nolan', 'Fincher', 'Villeneuve'], 1, 'Nolan suele trabajar con estructuras temporales y efectos prácticos.'],
  ['Cine y Música', 2, '¿Qué canción popular de Michael Jackson popularizó el «moonwalk»?', ['Beat It', 'Billie Jean', 'Thriller', 'Bad'], 1, 'La presentó en vivo en el especial Motown 25 en 1983.'],
  ['Cine y Música', 2, '¿Qué estatuilla dorada entrega la Academia de Cine de Hollywood?', ['Palma de Oro', 'Oso de Oro', 'Óscar', 'León de Oro'], 2, 'Los premios Óscar se entregan desde 1929.'],
  ['Cine y Música', 3, '¿Quién compuso «Las cuatro estaciones»?', ['Antonio Vivaldi', 'Händel', 'Schubert', 'Liszt'], 0, 'Es un conjunto de cuatro conciertos para violín del periodo Barroco.'],
  ['Cine y Música', 3, '¿Qué película fue la primera animada en ser nominada al Óscar a Mejor Película?', ['Toy Story', 'La bella y la bestia', 'Blanca Nieves', 'Up'], 1, 'Ocurrió en la ceremonia de 1992.'],
  ['Cine y Música', 3, '¿Cuántas líneas horizontales tiene un pentagrama musical?', ['4', '5', '6', '7'], 1, 'Entre las 5 líneas hay 4 espacios para escribir notas.'],
  ['Cine y Música', 3, '¿Qué género musical nació en Nueva Orleans a fines del siglo XIX?', ['Reggae', 'Jazz', 'Techno', 'Bossa nova'], 1, 'El jazz fusionó raíces africanas, blues, ragtime y bandas de viento.'],

  // ⚽ Deporte (16)
  ['Deporte', 1, '¿Cada cuántos años se celebra la Copa Mundial de la FIFA?', ['2', '3', '4', '5'], 2, 'Se realiza cada cuatro años desde Uruguay 1930.'],
  ['Deporte', 1, '¿Cuántos jugadores por equipo están en cancha en el futbol?', ['9', '10', '11', '12'], 2, 'Diez de campo más un portero.'],
  ['Deporte', 1, '¿En qué deporte se logra el «jaque mate»?', ['Damas', 'Ajedrez', 'Póker', 'Dominó'], 1, 'Del persa «shah mat»: el rey está atrapado.'],
  ['Deporte', 1, '¿Cuántos anillos forman el símbolo olímpico?', ['4', '5', '6', '7'], 1, 'Representan la unión de los cinco continentes en el deporte.'],
  ['Deporte', 1, '¿En qué país nacieron los Juegos Olímpicos antiguos?', ['Roma', 'Grecia', 'Egipto', 'Francia'], 1, 'Se celebraron en Olimpia a partir del año 776 a.C.'],
  ['Deporte', 1, '¿Cuánto dura un partido de futbol reglamentario sin descuentos?', ['60 min', '80 min', '90 min', '100 min'], 2, 'Dos tiempos de 45 minutos cada uno.'],
  ['Deporte', 2, '¿Cuántos jugadores por equipo juegan en la duela en el basquetbol?', ['4', '5', '6', '7'], 1, 'Cinco contra cinco con cambios ilimitados.'],
  ['Deporte', 2, '¿En qué deporte destaca el Grand Slam de Wimbledon?', ['Golf', 'Tenis', 'Atletismo', 'Natación'], 1, 'Wimbledon se juega sobre césped en Londres desde 1877.'],
  ['Deporte', 2, '¿Cuántos kilómetros aproximadamente mide un maratón oficial?', ['21.1 km', '35 km', '42.195 km', '50 km'], 2, 'La distancia se estandarizó desde los Juegos de Londres 1908.'],
  ['Deporte', 2, '¿Cuántos hoyos tiene una ronda estándar de golf?', ['9', '12', '18', '24'], 2, 'Algunos torneos se juegan a cuatro rondas (72 hoyos).'],
  ['Deporte', 2, '¿Qué país ha ganado más Copas Mundiales de futbol varonil?', ['Alemania', 'Italia', 'Argentina', 'Brasil'], 3, 'Brasil suma cinco títulos mundiales.'],
  ['Deporte', 2, '¿Qué arte marcial japonés usa el nombre «camino suave»?', ['Karate', 'Judo', 'Taekwondo', 'Kendo'], 1, 'El judo fue fundado por Jigoro Kano en 1882.'],
  ['Deporte', 3, '¿Qué boxeador mexicano ganó títulos mundiales en cuatro divisiones distintas?', ['Canelo Álvarez', 'Julio César Chávez', 'Juan Manuel Márquez', 'Todos los anteriores'], 3, 'México es potencia histórica del boxeo mundial con múltiples tetracampeones.'],
  ['Deporte', 3, '¿En qué ciudad se celebraron los Juegos Olímpicos de 1968?', ['Tokio', 'Ciudad de México', 'Múnich', 'Roma'], 1, 'Fueron los primeros Juegos Olímpicos en América Latina.'],
  ['Deporte', 3, '¿Qué es un «eagle» (águila) en el golf?', ['Un golpe bajo el par', 'Dos golpes bajo el par', 'Hoyo en uno siempre', 'Un empate'], 1, 'Tres bajo el par se llama albatros.'],
  ['Deporte', 3, '¿Qué país domina históricamente el tenis de mesa olímpico?', ['Corea del Sur', 'Japón', 'China', 'Suecia'], 2, 'China ha ganado la gran mayoría de los oros desde 1988.'],

  // 🇲🇽 México (16)
  ['México', 1, '¿Cuál es la capital de Jalisco?', ['Zapopan', 'Guadalajara', 'Tlaquepaque', 'Tonalá'], 1, 'Fundada en 1542, es conocida como la Perla Tapatía.'],
  ['México', 1, '¿Qué civilización construyó Chichén Itzá?', ['Aztecas', 'Mayas', 'Olmecas', 'Toltecas'], 1, 'La pirámide de Kukulkán es una de las siete maravillas del mundo moderno.'],
  ['México', 1, '¿En qué año inició la Independencia de México?', ['1810', '1821', '1910', '1521'], 0, 'Con el Grito de Dolores el 16 de septiembre de 1810.'],
  ['México', 1, '¿Qué volcán activo se encuentra cerca de Puebla y CDMX?', ['Nevado de Toluca', 'Popocatépetl', 'Paricutín', 'Pico de Orizaba'], 1, 'Su nombre náhuatl significa «cerro que humea».'],
  ['México', 1, '¿Qué pintora mexicana nació en Coyoacán y destacó por sus autorretratos?', ['Remedios Varo', 'Frida Kahlo', 'María Izquierdo', 'Leonora Carrington'], 1, 'La Casa Azul es hoy uno de los museos más visitados de CDMX.'],
  ['México', 1, '¿Cuál es la moneda oficial de México?', ['Dólar', 'Quetzal', 'Peso', 'Sol'], 2, 'El peso mexicano (MXN) es una de las monedas más negociadas del mundo.'],
  ['México', 2, '¿Cuál es la montaña más alta de México?', ['Iztaccíhuatl', 'Popocatépetl', 'Pico de Orizaba', 'Cofre de Perote'], 2, 'El Citlaltépetl (Pico de Orizaba) alcanza 5,636 metros.'],
  ['México', 2, '¿En qué año inició la Revolución Mexicana?', ['1810', '1862', '1910', '1917'], 2, 'Inició el 20 de noviembre de 1910 con el Plan de San Luis.'],
  ['México', 2, '¿Qué ciudad oaxaqueña es famosa por su zona arqueológica Monte Albán?', ['Oaxaca de Juárez', 'Puebla', 'Mérida', 'Campeche'], 0, 'Monte Albán fue la gran capital de los zapotecos.'],
  ['México', 2, '¿Qué estado mexicano es cuna del mariachi y el tequila?', ['Nayarit', 'Jalisco', 'Michoacán', 'Colima'], 1, 'El paisaje agavero de Tequila es Patrimonio de la Humanidad.'],
  ['México', 2, '¿Qué bebida ancestral de cacao se consume en el sureste de México?', ['Tejate', 'Horchata', 'Tepache', 'Atole'], 0, 'El tejate oaxaqueño mezcla maíz, cacao, mamey y flor de cacao.'],
  ['México', 2, '¿En qué ciudad se encuentra el Castillo de Chapultepec?', ['Monterrey', 'Guadalajara', 'Ciudad de México', 'Querétaro'], 2, 'Es el único castillo real de América del Norte.'],
  ['México', 3, '¿Qué ingeniería química mexicana inventó la píldora anticonceptiva?', ['Luis Miramontes', 'Mario Molina', 'Guillermo González Camarena', 'Alfonso Caso'], 0, 'Luis Miramontes sintetizó la noretisterona en 1951 con solo 26 años.'],
  ['México', 3, '¿Qué científico mexicano ganó el Nobel de Química por la capa de ozono?', ['Mario Molina', 'Rodolfo Neri Vela', 'José Hernández', 'Nabor Carrillo'], 0, 'Compartió el Nobel en 1995 por alertar sobre los CFC.'],
  ['México', 3, '¿En qué año se promulgó la Constitución Política vigente de México?', ['1857', '1910', '1917', '1924'], 2, 'Fue promulgada en Querétaro el 5 de febrero de 1917.'],
  ['México', 3, '¿Quién inventó el sistema de televisión a color en 1940?', ['Guillermo González Camarena', 'Manuel Sandoval', 'Luis Miramontes', 'Ignacio Chávez'], 0, 'Obtuvo la patente del sistema tricromático secuencial de campos.'],

  // 💻 Tecnología y Mundo (16)
  ['Tecnología y Mundo', 1, '¿Qué significa la sigla HTML en la web?', ['HyperText Markup Language', 'HighTech Media Link', 'Home Tool Markup List', 'Hyper Transfer Mode'], 0, 'HTML define la estructura semántica de las páginas web.'],
  ['Tecnología y Mundo', 1, '¿Cuántos bits conforman un byte?', ['4', '8', '16', '32'], 1, 'Un byte puede representar 256 valores distintos (0 a 255).'],
  ['Tecnología y Mundo', 1, '¿Qué sistema operativo tiene un pingüino llamado Tux como mascota?', ['Windows', 'macOS', 'Linux', 'iOS'], 2, 'Linux fue iniciado por Linus Torvalds en 1991.'],
  ['Tecnología y Mundo', 1, '¿Qué protocolo añade cifrado a la navegación web?', ['HTTP', 'FTP', 'HTTPS', 'SMTP'], 2, 'HTTPS utiliza TLS para proteger los datos entre navegador y servidor.'],
  ['Tecnología y Mundo', 1, '¿Qué planeta digitalizó primero su superficie con múltiples rovers?', ['Venus', 'Marte', 'Mercurio', 'Plutón'], 1, 'Rovers como Curiosity y Perseverance exploran el suelo marciano.'],
  ['Tecnología y Mundo', 1, '¿Qué empresa creó originalmente el lenguaje JavaScript en 10 días?', ['Microsoft', 'Netscape', 'Apple', 'Oracle'], 1, 'Brendan Eich lo diseñó en 1995 para el navegador Netscape.'],
  ['Tecnología y Mundo', 2, '¿Qué lenguaje se usa principalmente para entrenar redes neuronales modernas?', ['COBOL', 'Python', 'HTML', 'SQL'], 1, 'Python domina la IA gracias a ecosistemas como PyTorch y TensorFlow.'],
  ['Tecnología y Mundo', 2, '¿Quién es considerada la primera programadora de la historia?', ['Grace Hopper', 'Ada Lovelace', 'Margaret Hamilton', 'Katherine Johnson'], 1, 'Escribió un algoritmo para la máquina analítica de Babbage en el siglo XIX.'],
  ['Tecnología y Mundo', 2, '¿Qué significa GPU en gráficos 3D y videojuegos?', ['General Power Unit', 'Graphics Processing Unit', 'Global Pixel Utility', 'Grid Processing Unit'], 1, 'Las GPU aceleran tanto WebGL/3D como inteligencia artificial.'],
  ['Tecnología y Mundo', 2, '¿Qué sistema de control de versiones creó Linus Torvalds?', ['SVN', 'Git', 'CVS', 'Mercurial'], 1, 'Git permite trabajo distribuido y ramas muy ligeras.'],
  ['Tecnología y Mundo', 2, '¿Cuál es el nombre de la primera computadora electrónica de propósito general?', ['ENIAC', 'UNIVAC II', 'Altair', 'Commodore'], 0, 'ENIAC entró en operación en 1945 y pesaba cerca de 27 toneladas.'],
  ['Tecnología y Mundo', 2, '¿Qué código de estado HTTP indica «redirección permanente»?', ['200', '301', '404', '500'], 1, '301 indica que el recurso se movió de forma definitiva a otra URL.'],
  ['Tecnología y Mundo', 3, '¿Qué significa «Latencia» en una red de videojuegos?', ['Ancho de banda total', 'Retardo en viajar un paquete', 'Número de píxeles', 'Frecuencia de audio'], 1, 'Se mide en milisegundos (ms); menor latencia = respuesta más ágil.'],
  ['Tecnología y Mundo', 3, '¿Qué API del navegador permite dibujar gráficos 3D acelerados por hardware?', ['WebAudio', 'WebGL', 'WebRTC', 'IndexedDB'], 1, 'Three.js usa WebGL para renderizar escenas y chibis 3D.'],
  ['Tecnología y Mundo', 3, '¿Quién lideró el software de vuelo del programa Apolo?', ['Margaret Hamilton', 'Ada Lovelace', 'Hedy Lamarr', 'Radia Perlman'], 0, 'Su equipo previno errores críticos durante el alunizaje del Apolo 11.'],
  ['Tecnología y Mundo', 3, '¿Qué algoritmo de hash ya no se considera seguro para contraseñas?', ['Argon2', 'bcrypt', 'MD5', 'scrypt'], 2, 'MD5 es demasiado rápido y vulnerable a colisiones.'],
];

export const QUESTIONS = RAW_QUESTIONS.map((item, idx) => ({
  id: `q_${idx + 1}`,
  cat: item[0],
  diff: item[1],
  q: item[2],
  opts: item[3],
  ans: item[4],
  exp: item[5],
}));

// Palabras para el modo Ahorcado Cultural (sin acentos/ñ para entrada ágil, con display)
export const HANGMAN_WORDS = [
  { word: 'TENOTCHTITLAN'.replace('T', ''), display: 'TENOCHTITLÁN', cat: 'México', clue: 'Gran capital mexica fundada sobre un islote.' },
  { word: 'ACROPOLIS', display: 'ACRÓPOLIS', cat: 'Historia', clue: 'Ciudadela alta más famosa de la antigua Atenas.' },
  { word: 'CHICHENITZA', display: 'CHICHÉN ITZÁ', cat: 'México', clue: 'Zona maya donde se alza la pirámide de Kukulkán.' },
  { word: 'RENAICIMIENTO'.replace('I', ''), display: 'RENACIMIENTO', cat: 'Arte', clue: 'Época de esplendor artístico iniciada en Florencia.' },
  { word: 'GRAVEDAD', display: 'GRAVEDAD', cat: 'Ciencia', clue: 'Fuerza que atrae los cuerpos con masa hacia la Tierra.' },
  { word: 'FOTOSINTESIS', display: 'FOTOSÍNTESIS', cat: 'Ciencia', clue: 'Proceso con el que las plantas usan luz solar.' },
  { word: 'CERVANTES', display: 'CERVANTES', cat: 'Literatura', clue: 'Autor español de Don Quijote de la Mancha.' },
  { word: 'BEETHOVEN', display: 'BEETHOVEN', cat: 'Música', clue: 'Compositor de la Novena Sinfonía.' },
  { word: 'CANBERRA', display: 'CANBERRA', cat: 'Geografía', clue: 'Capital oficial de Australia.' },
  { word: 'POPOCATEPETL', display: 'POPOCATÉPETL', cat: 'México', clue: 'Volcán activo conocido como Don Goyo.' },
  { word: 'MARIACHI', display: 'MARIACHI', cat: 'México', clue: 'Música tradicional jalisciense de trompeta y violín.' },
  { word: 'REIKIAVIK', display: 'REIKIAVIK', cat: 'Geografía', clue: 'Capital de Islandia.' },
  { word: 'SURREALISMO', display: 'SURREALISMO', cat: 'Arte', clue: 'Corriente de Salvador Dalí y los sueños.' },
  { word: 'ELECTRON', display: 'ELECTRÓN', cat: 'Ciencia', clue: 'Partícula subatómica con carga negativa.' },
  { word: 'GALAXIA', display: 'GALAXIA', cat: 'Ciencia', clue: 'Enorme sistema de estrellas como la Vía Láctea.' },
  { word: 'AJEDREZ', display: 'AJEDREZ', cat: 'Deporte', clue: 'Juego de estrategia donde se da jaque mate.' },
  { word: 'MARATON', display: 'MARATÓN', cat: 'Deporte', clue: 'Carrera de fondo de 42.195 kilómetros.' },
  { word: 'GUITARRA', display: 'GUITARRA', cat: 'Música', clue: 'Instrumento clásico de seis cuerdas.' },
  { word: 'ORIZABA', display: 'ORIZABA', cat: 'México', clue: 'Pico volcánico más alto de México.' },
  { word: 'GIBRALTAR', display: 'GIBRALTAR', cat: 'Geografía', clue: 'Estrecho que separa España de Marruecos.' },
  { word: 'OLIMPIADAS', display: 'OLIMPIADAS', cat: 'Deporte', clue: 'Justa deportiva global con cinco anillos.' },
  { word: 'SATURNO', display: 'SATURNO', cat: 'Ciencia', clue: 'Planeta famoso por sus anillos de hielo.' },
  { word: 'AMAZONAS', display: 'AMAZONAS', cat: 'Geografía', clue: 'Río más caudaloso de la Tierra.' },
  { word: 'MONALISA', display: 'MONA LISA', cat: 'Arte', clue: 'Famosa pintura de Leonardo da Vinci.' },
  { word: 'ALGORITMO', display: 'ALGORITMO', cat: 'Tecnología', clue: 'Secuencia ordenada de pasos para resolver algo.' },
  { word: 'PIRAMIDE', display: 'PIRÁMIDE', cat: 'Historia', clue: 'Monumento funerario de los faraones egipcios.' },
  { word: 'CINEASTA', display: 'CINEASTA', cat: 'Cine', clue: 'Persona dedicada a dirigir o crear películas.' },
  { word: 'MERCURIO', display: 'MERCURIO', cat: 'Ciencia', clue: 'Único metal líquido a temperatura ambiente.' },
  { word: 'QUIMICA', display: 'QUÍMICA', cat: 'Ciencia', clue: 'Ciencia que estudia la materia y sus enlaces.' },
  { word: 'TEATRO', display: 'TEATRO', cat: 'Arte', clue: 'Arte escénico donde se representan obras en vivo.' },
];

// Corrección limpia de entradas en HANGMAN_WORDS
HANGMAN_WORDS[0].word = 'TENOCHTITLAN';
HANGMAN_WORDS[3].word = 'RENACIMIENTO';

// Retos rápidos para modo Basta Precisión
export const BASTA_ITEMS = [
  { letter: 'M', cat: 'Ciencia', prompt: 'Con la M: planeta rojo del sistema solar', opts: ['Mercurio', 'Marte', 'Metano', 'Mimas'], ans: 1, exp: 'Marte es el cuarto planeta del sistema solar.' },
  { letter: 'G', cat: 'México', prompt: 'Con la G: capital del estado de Jalisco', opts: ['Guanajuato', 'Guaymas', 'Guadalajara', 'Guerrero'], ans: 2, exp: 'Guadalajara es la Perla Tapatía.' },
  { letter: 'N', cat: 'Geografía', prompt: 'Con la N: río emblemático de Egipto', opts: ['Níger', 'Nilo', 'Norte', 'Narva'], ans: 1, exp: 'El Nilo atraviesa el noreste de África.' },
  { letter: 'B', cat: 'Música', prompt: 'Con la B: autor de la Novena Sinfonía', opts: ['Brahms', 'Beethoven', 'Bizet', 'Bartók'], ans: 1, exp: 'Ludwig van Beethoven.' },
  { letter: 'P', cat: 'Arte', prompt: 'Con la P: museo famoso de Madrid', opts: ['Pompidou', 'Prado', 'Pergamon', 'Palatino'], ans: 1, exp: 'El Museo Nacional del Prado.' },
  { letter: 'S', cat: 'Geografía', prompt: 'Con la S: desierto cálido más extenso', opts: ['Sonora', 'Sahara', 'Sechura', 'Sinaí'], ans: 1, exp: 'El Sahara cubre el norte de África.' },
  { letter: 'F', cat: 'México', prompt: 'Con la F: pintora de la Casa Azul', opts: ['Frida Kahlo', 'Fernanda Paz', 'Fabiola Ríos', 'Flora Tristán'], ans: 0, exp: 'Frida Kahlo nació en Coyoacán.' },
  { letter: 'A', cat: 'Deporte', prompt: 'Con la A: juego donde existe jaque mate', opts: ['Atletismo', 'Ajedrez', 'Arquitectura', 'Apnea'], ans: 1, exp: 'El ajedrez clásico.' },
  { letter: 'C', cat: 'Geografía', prompt: 'Con la C: capital oficial de Australia', opts: ['Cairns', 'Canberra', 'Christchurch', 'Cebu'], ans: 1, exp: 'Canberra es capital desde 1908.' },
  { letter: 'O', cat: 'Ciencia', prompt: 'Con la O: gas esencial para respirar', opts: ['Ozono', 'Oxígeno', 'Osmio', 'Oganesón'], ans: 1, exp: 'El oxígeno representa ~21% del aire.' },
  { letter: 'T', cat: 'Historia', prompt: 'Con la T: transatlántico hundido en 1912', opts: ['Triumph', 'Titanic', 'Trident', 'Tosca'], ans: 1, exp: 'El RMS Titanic.' },
  { letter: 'J', cat: 'Música', prompt: 'Con la J: género nacido en Nueva Orleans', opts: ['Jota', 'Jazz', 'J-Pop', 'Jive'], ans: 1, exp: 'El jazz floreció en el sur de EE. UU.' },
  { letter: 'R', cat: 'Historia', prompt: 'Con la R: ciudad cuna del Imperio Romano', opts: ['Rávena', 'Roma', 'Ródano', 'Riga'], ans: 1, exp: 'Roma, fundada según la tradición en 753 a.C.' },
  { letter: 'E', cat: 'Geografía', prompt: 'Con la E: montaña más alta del mundo', opts: ['Elbrus', 'Everest', 'Etna', 'Eiger'], ans: 1, exp: '8,849 m sobre el nivel del mar.' },
  { letter: 'H', cat: 'Tecnología', prompt: 'Con la H: lenguaje de estructura web', opts: ['Haskell', 'HTML', 'Hive', 'Hadoop'], ans: 1, exp: 'HyperText Markup Language.' },
  { letter: 'D', cat: 'Arte', prompt: 'Con la D: apellido del autor de Don Quijote (o pintor)', opts: ['Dalí', 'Dante', 'Da Vinci', 'Durero'], ans: 2, exp: 'Leonardo da Vinci pintó la Mona Lisa.' },
  { letter: 'V', cat: 'Arte', prompt: 'Con la V: pintor de La noche estrellada', opts: ['Vermeer', 'Van Gogh', 'Velázquez', 'Vivaldi'], ans: 1, exp: 'Vincent van Gogh (1889).' },
  { letter: 'I', cat: 'Geografía', prompt: 'Con la I: país más poblado desde 2023', opts: ['Indonesia', 'India', 'Italia', 'Irán'], ans: 1, exp: 'India superó a China en 2023.' },
  { letter: 'Q', cat: 'Música', prompt: 'Con la Q: banda de Bohemian Rhapsody', opts: ['Queen', 'Quiet Riot', 'Quilapayún', 'Quartet'], ans: 0, exp: 'Queen lanzó el tema en 1975.' },
  { letter: 'L', cat: 'Tecnología', prompt: 'Con la L: sistema cuya mascota es Tux', opts: ['Lua', 'Linux', 'Lisp', 'Laravel'], ans: 1, exp: 'Linux es un kernel libre creado en 1991.' },
];

export function hashDateSeed(dateStr) {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng = Math.random) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export function pickQuestions({ count = 10, cat = '', minDiff = 1, progressive = true, rng = Math.random } = {}) {
  let pool = QUESTIONS.filter((q) => (!cat || q.cat === cat) && q.diff >= minDiff);
  if (pool.length < count) {
    // Relleno sin repetir usando otras dificultades o categorías
    const rest = QUESTIONS.filter((q) => !pool.includes(q) && (!cat || q.cat === cat));
    pool = pool.concat(rest);
  }
  if (pool.length < count) {
    const globalRest = QUESTIONS.filter((q) => !pool.includes(q));
    pool = pool.concat(shuffle(globalRest, rng));
  }

  if (!progressive) {
    return shuffle(pool, rng).slice(0, Math.min(count, pool.length));
  }

  const d1 = shuffle(pool.filter((q) => q.diff === 1), rng);
  const d2 = shuffle(pool.filter((q) => q.diff === 2), rng);
  const d3 = shuffle(pool.filter((q) => q.diff === 3), rng);
  const picked = [];
  const t1 = Math.ceil(count * 0.35);
  const t2 = Math.ceil(count * 0.4);
  picked.push(...d1.slice(0, t1));
  picked.push(...d2.slice(0, t2));
  picked.push(...d3.slice(0, Math.max(0, count - picked.length)));
  if (picked.length < count) {
    const extras = shuffle(pool.filter((q) => !picked.includes(q)), rng);
    picked.push(...extras.slice(0, count - picked.length));
  }
  return picked.slice(0, count);
}
