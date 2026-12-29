/**
 * Catálogo de monstruos (149-168) y personajes no jugadores (170-171). Estadísticas del manual y notas resumidas con palabras propias.
 * nombre | número | NV | CA | ataques | habilidades | salvaciones | virtud | tesoro | página | especial | glifo
 * ataque: bono,nombre,daño[,veces][,nota]   (nota: «nl» no letal, «ap» perforante, «r2» recarga en medias rondas, «c19»/«c18» crítico, «m3» multiplicador)
 */
const M = `
Abeja gigante|3d6|1+2*|12|3,aguijón,1d6+2,1,veneno||4/2/2|1d6+6|1/2 miel (1d6+2 porciones)|149|Vuela. Veneno (Normal, 1d6 PG / 1d6 PG). Al clavar el aguijón, 1/2 de que muera. Su miel da +1d3 PG al descansar.|bee
Águila gigante bicéfala|1d2|4+2*|16|6,picos,1d8+1,2;5,garras,2d4+1|Notar 6|6/2/2|2d6|1/3 nido IV|149|Vuela y tira Notar dos veces. Aliento de fuego una vez por cabeza: 3d4, Agilidad ½. Lleva 6 #, pero puede tirar al jinete.|eagle-head
Ángel|1d3|5+2**|19|8,espada bastarda +1,1d8+4;3,espada bastarda +1 (segundo ataque),1d8+4|Actuar 7,Escapismo 7,Medicina 7,Notar 7,Teología 7|6/2/2|1d6+15|Espada mágica, 1/6 de reliquia|149|Vuela. Su luz da a los de alta Virtud +1 a la siguiente prueba y +2 al daño en el siguiente combate. Usa conjuros de clérigo como lego, sobre todo sanadores.|angel-wings
Amapola gigante|3d4|1|||||||149|No lucha. Su aroma es veneno (Normal, sueños / muerte lenta e indolora). Tesoro: 1/3 polen (1d3+1 dosis).|poppy
Amorcillo|2d6|2|12|2,arco,1d6||1/2/2|1d6+12|1d6+1 flechas con punta de oro (5 pfg cada una)|149|Vuela. Insolente y travieso.|cupidon-arrow
Aparición|1d12|2|12|2,toque,1d6,1,miedo gélido||1/2/2|1d3||149|Inmune al frío. Cada golpe da un -1 acumulativo a todas las tiradas; con -3, Bravura o huye, y muere quien no pueda huir.|ghost
Araña gigante|1d6|3*|13|3,mordisco,1d6,1,veneno|Sigilo 5|3/2/2|1d6|1/3 seda (2d6 tá), 1/3 cadáveres I|150|Veneno (Normal, 1d6 Fuerza / 1d6 Fuerza). Soltarse de la telaraña pide Fuerza o Escapismo.|spider-face
Araña, morgaño|1d6|4+1*|13|5,patas,1d4+1,4;5,mordisco,2d4+1,1,veneno|Sigilo 7,Esconderse 5|3/2/2|1d6|1/6 cadáveres I|150|Veneno (Normal, 1d6 PG / 2d6 PG). Ataca con las patas o con el mordisco. Cada golpe que recibe le corta una pata.|long-legged-spider
Araña, niño|2d8|1-1|9|0,mordisco,1d4-1,1,veneno||-1/1/-1|1d3|1/6 agujero escondido II|150|Veneno (Normal, 1d6 PG / 1d6 PG). Niños condenados con cuatro brazos y cuatro piernas.|hanging-spider
Armadura animada|1d3|4|17|4,arma,;4,puño,1d6;4,yelmo picudo,2d4||4/2/2|1d6+6||150|Incansable. Usa cualquier arma o escudo y no deja su puesto. El daño del arma es el de la que lleve.|visored-helm
Avispa gigante|1d8|2+1*|12|3,aguijón,1d6+2,1,veneno||4/2/2|2d6|1/3 cadáveres I|150|Vuela. Veneno (Normal, 1d6 PG / 1d6 PG). Enloquece con el olor a dulce.|wasp-sting
Basilisco|1|3*|14|3,pico,1d3,1,petrificación||3/2/2|1d6|1/2 huevos (1d3), 1d3 cadáveres IV|150|Su golpe petrifica: Bravura. Vuela mal y a poca distancia.|rooster
Búho gigante|1d2|4+1|14|5,pico,1d8+1;5,garras,1d6+1|Sigilo 5|5/2/2|2d6|1/6 cadáveres y egagrópila II|151|Vuela. Se lleva a su víctima de una pasada (PC). De día, -1 a las tiradas. Carga 3 #.|owl
Burro|1d6|2|13|2,coz,1d6||3/2/2|3d6||151|Muy paciente. Lleva 3 #.|donkey
Caballo|1d6|2+1|13|3,coz,1d6+1||4/2/2|1d6+6||151|Sin entrenar, Bravura o se desboca en batalla. Carga 3 #, rara vez 4 #.|horse-head
Caballo de guerra ligero|1|3+1|13|4,coz,1d6+1||4/2/2|1d6+6||151|Entrenado para el combate. Nivel 3+1 según el catálogo (3+2 en la pág. 49).|cavalry
Caballo de guerra pesado|1|4+2|13|6,coz,1d6+2||6/4/4|1d6+6||151|Entrenado para el combate y muy resistente.|horse-head
Cadáver ambulante|2d6|2+1|12|3,golpe,1d8+1,1,estrangular||4/2/2|1d6||151|Lento: actúa el último. Si agarra la garganta (PC), daño automático cada ronda.|shambling-zombie
Cadáver ambulante sin cabeza|2d6|2+1|12|0,golpe,1d8+1,1,estrangular||5/3/3|1d6||151|Campeón de nivel 2+1. Más rápido y fuerte, pero ciego: +0 al ataque.|decapitation
Campanilla gigante|1d6|2|||||||151|No lucha. Su polen cura 1d4 PG y su néctar embriaga. Si la molestan, el ruido atrae a las bestias. Tesoro: 1d3 polen, 1/2 néctar (1d2).|bell-shield
Cangrejo gigante|1d3|3+2|18|5,garras,2d6+2||5/2/2|1d6+6||152|Su caparazón serviría de escudo o armadura.|crab
Caracol gigante|1|4+3*|18|7,mordisco,2d4+3;0,baba ácida,|Escalar 7|7/2/2|1d6+6|1/3 perlas (1d3 joyas)|152|Baba ácida una de cada tres rondas. Pacífico salvo en su territorio. El manual pone «2d44+3»; se lee 2d4+3.|snail
Cascanueces asesino|1d3|3+3*|16|6,cimitarra,1d6+3;6,mordisco,2d6+4||6/2/2|1d6||152|Ataca con ambos. Inflamable: -2 a salvar contra el fuego y +2 de daño por dado.|toy-mallet
Centinela blindado|1d2|6|17|7,arma,;2,arma (segundo ataque),;7,puño,1d6;2,yelmo picudo,2d4||5/2/2|1d6+6||152|Soldado de nivel 6, PG con 1d10. Incansable; al derrotar a uno, el daño sobrante pasa al siguiente.|armor-vest
Cepa asesina|1d3|3+2|15|5,cepa,1d6+2,1,agarrar|Escalar 5,Sigilo 5|5/2/2|1d6+6|1/6 cadáveres I|152|Agarra (PC) y estrangula por 2d6+2 cada ronda.|vine-whip
Ciempiés gigante|1d12|1|11|1,mordisco,1d4,1,veneno||0/2/2|1d6+6||152|Veneno (Normal, 1d6 PG / 1d6 PG).|centipede
Cieno gris|1|3+2|13|5,cieno,2d6+2|Sigilo 5|5/2/2|1d6+6||153|Transparente; cae sobre su víctima. Corroe lo oxidable que falle Bravura: lo ligero aguanta una ronda y lo pesado, dos o tres.|slime
Ciervo volante gigante|1|5+2|17|7,mordisco,4d4+2||6/2/2|1d6+6|1/6 cadáveres II|153|Derriba (PC) a los más pequeños y los pisotea por 2d6+2.|stag-head
Cuervo gigante|1d3+1|3|14|3,pico,1d10||3/2/2|2d6|1/6 cadáveres I, 1/6 gemas (1d3)|153|Vuela. En grupo ataca a hombres fuertes.|raven
Curiosum|1|1|||||3d6||153|Nivel variable. Animal, planta o criatura con alguna rareza maravillosa: ponle las estadísticas que pida.|abstract-013
Bruja|1d3|1|||||1d6+2||151|Lleva las estadísticas de la tabla de PNJ: el manual no da perfil. Alquimia, cocina, venenos y maldiciones. Vuela con su ungüento. 1/3 usa conjuros, casi siempre como lega, y 1/6 toma forma de cuervo, rata o alimaña.|witch-face
Diablillo|1d12|1+1|13|2,tridente,1d4+1|Escalar 2,Esconderse 2,Sigilo 2|3/2/2|1d3|1/6 guarida I|153|Inmune al fuego. Peligroso por sorpresa y en grupo.|imp
Diablo|1d6|3+1|15|4,tridente,1d8+1||4/2/2|1d3|1/3 bolsa I, 1d6 tesoro oculto IV|154|Inmune al fuego.|devil-mask
Diablo mefisto|1d6|6+2|17|8,tridente,1d8+3;3,tridente (segundo ataque),1d8+3||7/2/2|1d3|Bolsa III, joyería (1d2), 1/2 caja fuerte V|154|Inmune al fuego. Usa conjuros de estudiante como lego (dos extra), salvo que los haya estudiado. Compra almas.|daemon-skull
Dragón|1|6+3**|18|9,garras,1d6+3,2;9,mordisco,1d12+3||8/2/2|1d6|1-4 tipo VI, 5-6 tipo VII|154|Fuego de 6d6 (Agilidad ½) cada tres rondas y tantas veces al día como su nivel. Carga 8 #.|dragon-head
Dragonlagarto|1d2|3+2|15|5,mordisco,1d8+2;5,escupitajo ácido,3d4||5/2/2|2d6|1/2 guarida III|154|Escupitajo ácido tres veces al día.|gecko
Enjambre|1d3|4-1|15|3,enjambre,2d6+1;3,enjambre venenoso,2d4-1,1,veneno||1/2/2|1d6+6||155|Veneno (Normal, 1d6 PG / 2d6 PG) en algunos. Muchas armas apenas sirven; el fuego lo ahuyenta.|beehive
Erizo gigante|1d2|4+1|16|5,espinas,1d6+1,3||5/2/2|1d6+6||155|Puesto a la defensiva, responde a los asaltos con tres ataques.|hedgehog
Puerco-salva|1d2|4+1*|16|5,espinas,1d6+1,3||5/2/2|1d6+6||155|Erizo que dispara tres espinas por ronda, cinco veces al día.|spiked-shell
Escarabajo gigante|1d6+1|3+1|15|4,mordisco,1d8+1|Escalar 4|4/2/2|1d6+6|1/6 cadáveres I|155|Muchas variedades: algunos escupen ácido o tienen aguijón venenoso. Lleva 3 # con un arnés.|beetle-shell
Espíritu diabólico|2d6|1+1|13|2,toque,1d6+1||1/2/2|1d3||156|Inmune al fuego. Si danzan al menos 6, Tentación o quedar extasiado.|shadow-follower
Esqueleto|2d10|1|13|1,cimitarra,1d6;1,lanza,1d8||2/2/2|1d6||156|Vuelve a su tumba al canto del gallo.|skeleton
Estatua viviente|1d6|4+2|18|6,golpe,1d6+2,2||6/2/2|1d6+6||156|No corre ni salta.|stone-bust
Estrige|1d6|3**|15|3,garras,1d6,1,1d6 Constitución||3/2/2|1d3|1/2 caja oculta IV|156|Quita hasta 6 de Constitución. Fiebres: Bravura o -2 a todo y muerte en 1d3 semanas sin cura. En sueños: Tentación o pierde 1d6 PG y 1d6 Constitución.|vampire-cape
Fantasma|1|1|||||3d6||156|Lleva las estadísticas de un PNJ de la tabla de élite: el manual no da perfil. Atraviesa paredes, flota y tiene 1d3 habilidades milagrosas. Vuelve cada noche hasta cumplir su tarea.|haunting
Fraile negro|1d3|4*|15|4,garras,2d4+||4/2/2|1d3|1/2 ruina V, 1/6 artículos impíos|158|Inmune a hechizamiento. Verlo pide Bravura para poder atacar. Con 6 o más de daño puede arrancar el corazón (PC).|monk-face
Frankenstein|1|3+3|16|6,puños,1d8+4,1,agarrar||6/2/2|2d6||158|Estrangula por 2d6+4 cada ronda. Inmune al frío; el rayo lo cura.|frankenstein-creature
Gallo gigante|1d2|4+1|14|5,pico,1d8+1;5,espolones,1d4+1,2||5/2/2|3d6||158|Montura temperamental que lucha por su jinete. Vuela poco y sin jinete. Lleva 3 #.|rooster
Garaboncio|1d6|1|||||1d6+2|1/2 artefactos de ocultismo|158|Lleva las estadísticas de la tabla de PNJ: el manual no da perfil. Maldiciones; 1/6 conoce conjuros como lego y 1/3 algún prodigio.|wizard-face
Gárgola|1d6|3+1*|15|4,garras,1d6+1,2;4,mordisco,1d6+1|Sigilo 6|4/2/2|1d3|1/3 hornacina III|158|Vuela. Parece una estatua hasta que ataca.|gargoyle
Gato de tresvaras|1d2|3+2*|16|3,garras,1d3+2,4,c18;5,mordisco,1d6+2|Escalar 5,Iniciativa 6,Saltar 5,Sigilo 5|3/2/2|1d6+6|1/6 cadáveres II|158|Dieciséis patas y garras como cuchillas.|cat
Helecho estrangulador|1d3|4+1|14|6,estrangular,|Sigilo 5|5/2/2|1d6+6|1/3 cadáveres II|158|Envuelve en la primera ronda; después, 3d4+1 por ronda con una PC. Flota sobre aguas turbias.|curling-vines
Hombre llamador|1|3*|13|3,bastón,1d6|Escuchar 3,Sigilo 3,Rastrear 3|3/2/2|1d3|1/6 artefactos de ocultismo|160|Sigue a su víctima (1/3) y llama a las paredes. A la tercera noche, Bravura o un golpe crítico. Revive salvo que se le clave una estaca.|knocked-out-stars
Hombre lumbre|1|4*|18|4,toque,2d4||2/2/2|1d6|1/3 alijo oculto III|160|Agarra (PC) y calcina por 4d4: si mata, 1/3 de volver como hombre lumbre. Inmune al frío según sus estadísticas, pero el frío y el agua lo aplacan (Bravura). Cuanto más corres, más corre.|burning-skull
Hombre pez|1d6|3+1|14|4,aletas o cola,1d8+1|Nadar 4|4/2/2|2d6|1/3 guarida subterránea IV|160|Torpe en tierra firme.|fish-monster
Horror del pantano|1d3|5+1*|14|6,garras,3d4+1|Nadar 6,Saltar 6|3/2/2|1d3|1/2 guarida V|160|Hablarle cuesta la vida (Bravura) y su mirada paraliza (Bravura). La cruz lo detiene.|swamp
Hurtalientos|1d6|3*|14|3,garras,1d6,1,agarrar||3/2/2|1d3|1/6 escondite II|161|Coge del cuello y roba el aliento: Tentación o ahogo de 1d6 por ronda, con Bravura para no desmayarse.|lungs
Jabalí|1d4|3+2|14|5,colmillos,1d8+2;1,carga,2d6+2||5/2/2|3d6||161|Lucha hasta -5 PG.|boar-tusks
Krampus|1d3|3+2*|15|5,atizador,1d6+2;5,manojo de palos,1d6+2,1,nl;5,cadenas,|Escalar 5|5/3/3|1d3|1/3 saco III, 1/3 niños (1d2)|161|Inmune al fuego. Atrapa con cadenas (PC); soltarse pide Escapismo.|goat
León|1|5+2|15|7,garras,1d6+2,2;7,mordisco,1d8+2|Saltar 7,Sigilo 7,Rastrear 7|6/2/2|1d6+6||161|Su rugido impide atacar a quien falle Bravura hasta que se sobreponga.|lion
Llévame|1|2+2*|13|4,saltar sobre la espalda,|Escalar 4,Saltar 4|5/2/2|1d6|1/6 bolsa I, 1/6 mágico|161|Se agarra a la espalda (PC) y pesa 1 # hasta que un clérigo lo exorcice. Atrapado, enseña sus tesoros a cambio de su libertad.|backpack
Lobo|2d6|2+1|12|3,mordisco,1d6+1|Rastrear 3,Saltar 3|4/2/2|2d6||161|Derriba con una PC.|wolf-head
Lobo con piel de oveja|2d6|2+1|12|3,mordisco,1d6+1|Rastrear 3,Saltar 3|4/2/2|2d6||161|Lobo que finge pastar hasta tener cerca a su presa.|sheep
Mariposa gigante|1d6+2|2+2*|12|4,lengua,1d4,1,veneno||3/2/2|1d6+6|1/2 polen (1d3 dosis)|163|Vuela. Veneno (Normal, 1d6 PG / 1d6 PG). Polen tres veces al día, igual en todo el grupo (1d4): -2 a todo, sueño, parálisis 2d4 rondas o 3d4 de daño; Agilidad, con -2 si soplan varias.|butterfly
Polilla lunar|1d6+2|4+2*|16|6,lengua,1d6+2,1,veneno||6/4/4|1d6+6|1/2 polen (1d3 dosis)|163|Como la mariposa gigante. Veneno (Normal, 1d6 PG / 1d6 PG). Escupe una red pegajosa: Agilidad o inmovilizado un rato.|butterfly-flower
Mendigo lobo|1d2|4+1|15|5,garras,1d6+1,2;5,mordisco,2d4+1|Escalar 5,Nadar 5,Rastrear 5,Saltar 5|5/2/2|1d6|1/6 guarida III|163|Derriba. Descansa cuando cumple su venganza.|werewolf
Messermensch|1d3|4+2|14|6,cuchillo,1d10+3,1,c19||6/2/2|1d6|1/2 bolsa II|163|Un cuchillo o navaja con piernas. La navaja de afeitar da crítico con 18-20.|bowie-knife
Moho amarillo|1|3|||||||163|No lucha. Inhalar su polvo es veneno (Normal, 2d6 PG / 3d6 PG).|mushrooms-cluster
Murciélago vampiro|2d10|1+2|13|3,mordisco,1d4,1,agarrarse|Esconderse 3,Escuchar 3|2/2/2|1d6||163|Agarrado, chupa 1d4 por ronda hasta que lo arranquen.|bat
Nachzehrer|1d3|4+1*|14|5,garras,1d6+1;5,mordisco,1d12+1||6/2/2|1d3|1/6 tumba III|163|Su sombra enferma: Bravura o fiebres (-3 a las tiradas, 1d3 semanas). Si toca las campanas de una iglesia, trae la peste.|raise-zombie
Objeto animado|1d6|1+1|12|2,golpe,1d6+1||3/2/2|1d6||164|Varía según el objeto: un caldero grande puede ser 4+1 y verter agua hirviendo por 2d6.|cauldron
Oso|1d2|4+2|14|6,garras,1d6+2,2;6,mordisco,1d8+2||6/2/2|1d6+6||164|Si acierta con ambas garras, abraza: 2d6+2 automático por ronda. Soltarse: PC o Escapismo.|bear-head
Panzahinchada|1|4|13|4,arma,||4/2/2|3d6|1/2 bolsa II|164|Su soplo derriba (Fuerza Difícil o Equilibrio; a caballo, Normal). Sus gases: Bravura o una ronda sin actuar y -2 un cuarto de hora. Herido de muerte, revienta: 3d6, Agilidad ½.|fat
Paria condenado|1d6|1|||||2d6||164|Lleva las estadísticas de la tabla de PNJ (medio): el manual no da perfil. Lento: actúa el último. Maldice o inmoviliza con cadenas (PC).|prisoner
Perro|3d6|1|12|1,mordisco,1d6|Rastrear 3|2/2/2|3d6||165|Sabuesos y guardianes.|sniffing-dog
Perro, san bernardo|1d6|2+2|12|4,mordisco,1d6+2|Equilibrio 6,Escalar 6,Rastrear 6|5/3/3|3d6||165|1/6 de llevar un barrilete de licor.|labrador-head
Perro, komondor|1d6|3+1|14|4,mordisco,1d6+1|Rastrear 3|4/2/2|3d6||165|Retiene al hombre más fuerte con una PC.|sitting-dog
Polvera gigante|1d3|1|||||||165|No lucha. Pisada, detona: 3d6, Agilidad ½. Madura, solo suelta esporas que hacen estornudar.|mushroom
Pudin|1|5+3*|16|8,pudin,3d6,1,sumergir||7/2/2|1d6+6|1/2 algún tesoro, tipo VI|165|Se camufla. Agarra (PC) y hace daño automático hasta que se liberen.|gooey-impact
Rana gigante|2d6|2+1|13|3,mordisco,1d8+1|Nadar 3,Saltar 5,Sigilo 3|4/2/2|1d6+6||165|Acomete por sorpresa (+2). Con la lengua (PC) traga: daño automático hasta escapar.|frog
Sapo gigante|2d6|2+1*|13|3,mordisco,1d8+1,1,veneno|Nadar 3,Saltar 5,Sigilo 3|4/2/2|1d6+6||165|Como la rana gigante. Hasta su roce es venenoso (Bravura, 1d6 PG / 2d6 PG).|toad-teeth
Ratón gigante|2d12|1+1|12|2,ropera o pincho,1d6+1|Escalar 2,Escuchar 2,Sigilo 2|1/2/2|2d6|1/3 cofre de guerra III|165|Soldados del Rey Ratón, en compañías ordenadas.|rat
Sabueso infernal|1d6|3*|14|3,mordisco,1d8||3/2/2|1d6||165|Inmune al fuego. Aliento cada tres rondas: 2d4, Agilidad ½. Derriba (PC). Domado, lleva 2 #.|wolf-howl
Salamandra|1|3*|18|||1/2/2|1d6+6|1/2 azufre (1d6 tá), 1/6 mágico|165|Quien esté muy cerca sufre 3d4 por ronda (Agilidad ½). Inmune al fuego. Frío o mucha agua: Bravura o se extingue. Muy sabia.|salamander
Sanguijuela gigante|1d2|2|10|2,mordisco,1d6,1,chupar sangre||3/2/2|1d6+6||166|Daño automático tras la primera ronda. Rehúye la sal.|sea-serpent
Scherenmensch|1d3|4+2|12|6,tijeras,2d6+3,1,c19||6/2/2|1d6|1/2 bolsa II|166|Hombrecillo con unas tijeras enormes.|scissors
Segador|1d3|4+1|15|5,guadaña,2d4+1,1,parálisis||5/2/2|1d6|1/6 oculto II|166|Inmune al frío. Su golpe paraliza (Bravura) y el siguiente mata.|grim-reaper
Serpiente|1d3|1+3*|15|4,mordisco,1,1,veneno|Escalar 4,Sigilo 4|3/2/2|1d6||166|Veneno (Normal, 1d6 PG / 2d6 PG).|snake
Seta ambulante|1d6+1|1**|10|1,golpe,1d4||2/2/2|1d6|1/3 esporas (1d3 dosis)|166|Nube de esporas tres veces al día: Bravura, 2d6 PG / 1d6 PG y alucinaciones; -2 a salvar por cada dos setas.|mushroom-gills
Sierpe coronada|1|5+2**|16|7,constricción,1d6+2,1,agarrar||6/2/2|3d6|1/2 tesorería VI|166|Mordisco venenoso. Aprieta tras una PC. Tres ciencias y conjuros de estudiante de su nivel.|snake-spiral
Siluro|1d2|4+1|14|5,mordisco,2d6+1,1,tragar||5/2/2|1d6+6||167|Traga (PC): 2d6+1 automático por ronda.|fish-corpse
Trompetenmensch|1d6|3|15||Actuar 5|3/2/2|3d6||167|Su alarma se oye a 1 legua. Una vez al día, ráfaga de 2d6 y Bravura o 1d2 rondas sin actuar. Repetir puede romperlo: 1/3 y luego 1/2.|trumpet
Vampiro|1|5+3**|18|8,arma,||7/2/2|1d6|Bolsa II, joyas (1d2), 1/2 suite VI|167|Mirada que inmoviliza e hipnosis (Tentación). Drena 1d4 o 2d4 de Constitución (PC). Lo sirven 1d3+1 enjambres (Agilidad o -2). Muchos cambian de forma.|vampire-dracula
Viuda afligida|1|4**|13|1,garras,2d4+,4||2/2/2|1d3|1/3 joyas (1d2)|168|El moho de su velo ahoga (Bravura cada ronda). Una lágrima es veneno (Difícil, 3d6 PG / 3d6 PG).|hood
Waldgeist|1d3|4+2|15|6,ramas,1d8+2,2,agarrar||6/2/2|2d6|1/3 nicho oculto IV|168|Aplasta por 3d6+3 cada ronda. Contra el fuego, «+2 a las salvaciones» y +2 de daño por dado, según el manual. Tiende a dormirse.|evil-tree
Wassermensch|1d6|2+2**|11|4,arma,|Nadar 4|3/2/2|3d6|3d12 pfg, 1/6 botiquín medicinal (1d3)|168|Mientras está mojado manda sobre las aguas. Seco, queda indefenso.|triton-head
Wildermann|1d12|2+2|13|4,garrote,1d6+2||5/2/2|3d6|1/3 guarida III|168|No puede dañar a una mujer de alta Virtud, y si ella le da una orden salva Tentación u obedece.|troglodyte
Topo de hierro|1|2+3|19|5,mordisco,1d10+3||6/4/4|||180|Objeto mágico; salvaciones calculadas con la regla de la pág. 147. Excava túneles y puede llevar una carga del tamaño de un ladrillo. Si cava demasiado, duerme 1d12 semanas.|mole
Pato mecánico|1|1+2|16|0,salva de munición,3d6||4/2/2|||180|Objeto mágico. Herido, suelta las balas que haya tragado.|duck
Jugador de ajedrez|1|5+3|||Escalar 8,Saltar 8,Sigilo 8|7/5/5|||182|Curiosidad. Ataque furtivo +3d6. Si mata, 1/3 de que busque más víctimas. El manual no da CA ni ataque.|chess-king
`;
const G = `
Aldeanos: Aldeano alborotador|1|12|1,cayado pesado,1d8;1,agarre,1d6|Campeón|3/1/1|170|farmer
Aldeanos: Aldeano fuerte|2|12|2,maza,1d8;2,cayado pesado,1d8;2,agarrar,1d6|Campeón|4/2/2|170|strong-man
Aldeanos: Alguacil|1+1|13|2,sable,1d6+1,1,c18;2,pico,1d6+1,1,m4||3/1/1|170|police-badge
Aldeanos: Cazador|1+1|13|2,ballesta,1d10,1,c19 r2;2,daga,1d4+1,1,c18|Hab: Supervivencia 2,Rastrear 2|3/1/1|170|deer
Aldeanos: Granjero libre|1|11|1,horca,1d6,1,m3;1,hacha,1d6,1,m3;1,alabarda,1d10|Alabarda: +2 CA en formación|2/0/0|170|farmer
Aldeanos: Héroe local|3+2|14|5,zweihänder,2d6+3,1,c19;5,martillo lucerna,1d10+3;5,alabarda,1d10+3|Campeón. Armas de asta: +2 CA en formación|6/4/4|170|laurel-crown
Clérigos: Monje|1|12|1,cayado,1d6||2/0/0|170|monk-face
Clérigos: Diácono|1|12|0,cayado,1d6|Clérigo. Curar y exorcismo. Conjuros: 1|2/0/2|170|prayer
Clérigos: Sacerdote|2+1|12|1,cayado,1d6+1|Clérigo. Curar y exorcismo. Conjuros: 2+1/1|4/5/4|170|church
Clérigos: Prior o inquisidor|3+1|12|3,cayado pesado,1d8+1|Clérigo. Curar y exorcismo. Conjuros: 2+1/1|4/2/4|170|pope-crown
Clérigos: Obispo o abad|5+1|13|4,cayado pesado,1d8+1|Clérigo. Curar y exorcismo. Conjuros: 3+1/2/1|5/3/5|170|pope-crown
Cortesanos: Guardia de palacio|1|13|1,ropera,1d6,1,c18|Ropera: +2 a PC|2/0/0|170|guards
Cortesanos: Provocador|1+1|14|2,ropera,1d6+1,1,c18|Duelista. Pasa ataque a CA. +2 a PC, y +2 más con ropera|3/1/1|170|shouting
Cortesanos: Espadachín|2+1|14|3,ropera,1d6+3,1,c18;3,pistola,1d10+,1,m3 r2|Maestro de armas. Ropera: +2 a PC|4/2/2|170|sword-brandish
Cortesanos: Duelista|3+2|16|6,ropera,1d6+4,1,c18;6,espada medieval,1d10+4,1,c19|Maestro de armas. +2 a PC con ambas|5/3/3|170|crossed-swords
Cortesanos: Mosquetero|3+2|16|5,ropera,1d6+2,1,c18;5,mosquete,1d10+,1,m3 r3;5,bayoneta,1d8+2,1,m3|Duelista. Pasa ataque a CA, +2 a PC. Bayoneta: +2 CA en formación|5/3/3|170|musket
Estudiantes: Estudiante|1+1|13|1,espada ancha,1d6+1,1,c19;1,daga,1d4+1,1,c18|Ciencias y 1/3 de conjuro extra. Conjuros: (1)+1|1/1/3|170|graduate-cap
Estudiantes: Bachiller|2+1|13|2,ropera,1d6+1,1,c18;2,daga,1d4+1,1,c18|Ciencias. Ropera: +2 a PC. Conjuros: 2+1|2/2/4|170|open-book
Estudiantes: Maestro|3+1|13|3,ropera,1d6+1,1,c18;3,daga,1d4+1,1,c18;3,pistola,1d10+,1,m3 r2|Ciencias. Ropera: +2 a PC. Conjuros: 2+1/1|2/2/4|170|teacher
Guardias: Vigía|1|12|1,garrote,1d6;1,alabarda,1d10|Alabarda: +2 CA en formación|2/0/0|170|lantern-flame
Guardias: Guardia pesado|2|13|2,alabarda,1d10;2,pistola,1d10+,1,m3 r2|Alabarda: +2 CA en formación|3/1/1|171|guards
Guardias: Guardia de diligencia|2+1|14|3,ropera,1d6+1,1,c18;3,trabuco,2d6+,1,r3;3,granada,2d6+,1,r3|CA 16 montado|4/2/2|171|old-wagon
Bandidos: Rufián|1|12|1,garrote,1d6;1,hacha,1d6,1,m3||2/0/0|171|bandit
Bandidos: Bandido|1+1|13|2,espada pequeña,1d6+1,1,c18;2,maza,1d8+1;2,pistola,1d10+,1,m3 r2|Espada pequeña: +2 a PC|3/1/1|171|robber
Bandidos: Salteador|1+1|15|2,ropera,1d6+1,1,c18;2,pistola (rápida),1d10+,1,m3 r1;1,pistola,1d10+,1,m3 r2|Francotirador, montado|3/1/1|171|robber-mask
Mercenarios: Reisläufer|2+1|14|3,alabarda,1d10+3;3,martillo lucerna,1d10+3;3,kriegsmesser,1d10+1,1,c19|Maestro de armas, +2 al daño con asta. Hab: Saquear 3|4/2/2|171|halberd
Mercenarios: Lansquenete|1+1|14|2,alabarda,1d10+3;2,kriegsmesser,1d10+1,1,c19|Maestro de armas. Hab: Saquear 2|3/1/1|171|halberd-shuriken
Mercenarios: Coracero|3+1|16|5,estoque,1d6+1,1,ap c19;4,pico de jinete,1d6+1,1,ap m3;5,pistola,1d10+,1,m3 r2|Soldado: traslada daño. CA 18 montado. El manual pone «Actuar +4»|4/2/2|171|breastplate
Mercenarios: Guardia Helvéczia|3+2|17|6,alabarda,1d10+3;5,trabuco,2d6+,1,r3|Soldado: traslada daño. +2 CA en formación|5/3/3|171|halberd
Soldados: Soldado|1|11|1,degen,1d6,1,c19;1,maza,1d8;1,pica,1d8,1,m3|Pica: +2 CA en formación|2/0/0|171|musket
Soldados: Fusilero|1|11|1,mosquete,1d10+,1,m3 r2;1,espada pequeña,1d6,1,c18|Francotirador|2/0/0|171|musket
Soldados: Granadero|1+2|14|4,degen,1d6+2,1,c19;4,granada,2d6+,1,r3|Soldado|4/2/2|171|grenade
Soldados: Caballería|1+1|15|2,sable,1d6+1,1,c18;2,espada ancha,1d6+1,1,c19|Montado|3/1/1|171|cavalry
Soldados: Húsar|2|14|2,sable,1d6,1,c18;1,sable (ataque extra),1d6,1,c18;2,pistola,1d10+,1,m3 r2|Húsar montado: ataque extra a caballo. Hab: Montar 2|3/1/1|171|saber-slash
Soldados: Húsar húngaro|2|17|4,sable,1d6,1,c18;3,sable (ataque extra),1d6,1,c18;4,lanza de caballería,1d8,1,m3;2,pistola,1d10,1,m3 r2|Húsar montado y de destino aciago. Hab: Montar 2|3/1/1|171|saber-and-pistol
Soldados: Húsar alado polaco|2+1|20|5,sable,1d6+1,1,c18;4,sable (ataque extra),1d6+1,1,c18;5,pistola,1d10+,1,m3 r2|Húsar montado, con coraza alada, y pobre. Hab: Montar 3|4/2/2|171|feathered-wing
Soldados: Dragón a caballo|1+1|18|3,estoque,1d6,1,ap c19;3,pico de jinete,1d6+1,1,ap m3;2,pistola,1d10+,1,m3 r3|Soldado montado: traslada daño. Hab: Montar 2|3/1/1|171|horse-head
Soldados: Capitán|3+1|20|5,estoque,1d6+1,1,ap c19;5,maza,1d8+1;5,pico de jinete,1d6+1,1,ap m3;5,pistola,1d10+,1,m3 r2|Soldado montado: traslada daño. Hab: Montar 4,Soldadesca 4|4/2/2|171|swordman
Soldados: Tirador montañés|2+2|14|4,carabina (rápida),1d10+,1,m3 r1;6,carabina,1d10+,1,m3 r2;4,sable,1d6+2,1,c18|Hab: Escalar 4,Notar 4,Rastrear 4,Saltar 4,Supervivencia 4|5/3/3|171|mountain-climbing
Vagabundos: Viajero|1|12|1,cayado,1d6||2/0/0|171|walk
Vagabundos: Bribón|1+1|13|1,ropera,1d6+1,1,c18;1,cuchillo,1d4+1;1,cayado pesado,1d8+1|Vagabundo. Furtivo +1d6. Hab: Iniciativa 5|1/3/1|171|cloak-dagger
Vagabundos: Juglar|2+1|13|2,ropera,1d6+1,1,c18;2,ballesta,1d10,1,c19 r2|Vagabundo. Suerte del viajero. Hab: Actuar 3,Leyendas 3|1/3/1|171|lyre
Vagabundos: Asesino|3+2|16|4,ropera,1d6+2,1,c18;4,stiletto,1d4+2,1,ap c18;4,garrote,1d6+2|Vagabundo. Furtivo +2d6. Hab: Iniciativa 6,Equilibrio 5,Escalar 5,Escapismo 5,Sigilo 5|3/5/3|171|backstab
`;
const habs = t => (t || "").split(",").filter(Boolean).map(x => { const [, n, v] = x.trim().match(/^(.+) (-?\d+)$/); return { nombre: n, valor: Number(v) }; });
const ataques = t => (t || "").split(";").filter(Boolean).map(x => {
  const [bono, nombre, dano = "", veces = "1", nota = ""] = x.split(",");
  const w = nota.split(" "), marca = r => w.find(y => r.test(y));
  return { nombre, bono: Number(bono), dano, veces: Number(veces), critico: marca(/^c\d+$/) ? Number(marca(/^c\d+$/).slice(1)) : 20, mult: marca(/^m\d$/) ? Number(marca(/^m\d$/).slice(1)) : 2, recarga: marca(/^r\d$/) ? Number(marca(/^r\d$/).slice(1)) : 0, noLetal: w.includes("nl"), perforante: w.includes("ap"), nota: w.filter(y => !/^([cmr]\d+|nl|ap)$/.test(y)).join(" ") };
});
const nv = t => { const [, b, m = "0", a] = t.match(/^(\d+)([+-]\d)?(\**)$/); return { base: Number(b), bono: Number(m), asteriscos: a.length }; };
const salv = t => { const [bravura = 0, agilidad = 0, tentacion = 0] = (t || "0/0/0").split("/").map(Number); return { bravura, agilidad, tentacion }; };
export const MONSTRUOS = M.trim().split("\n").map(l => {
  const c = l.split("|"); if (c.length !== 12) throw new Error(`${c[0]}: ${c.length}`);
  const [nombre, numero, n, ca, at, h, s, virtud, tesoro, pagina, especial, glifo] = c;
  return { grupo: "Catálogo de monstruos", nombre, numero, nivel: nv(n), ca: ca ? Number(ca) : null, ataques: ataques(at), habilidades: habs(h), salvaciones: salv(s), virtudFormula: virtud, tesoro, pagina: Number(pagina), especial, glifo };
});
export const PNJ = G.trim().split("\n").map(l => {
  const c = l.split("|"); if (c.length !== 8) throw new Error(`${c[0]}: ${c.length}`);
  const [gn, n, ca, at, e, s, pagina, glifo] = c, [grupo, nombre] = gn.split(": ");
  const [texto, h] = e.split(/\s*Hab: /);
  return { grupo, nombre, numero: "1", nivel: nv(n), ca: Number(ca), ataques: ataques(at), habilidades: habs(h), salvaciones: salv(s), virtudFormula: ["Bribón", "Asesino"].includes(nombre) ? "2d6+1" : "3d6", tesoro: "", pagina: Number(pagina), especial: texto ? texto.replace(/\.?$/, ".") : "", glifo };
});
