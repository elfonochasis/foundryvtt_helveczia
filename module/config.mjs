import { registraDatos, D } from "./i18n.mjs";
/** Datos de reglas del manual. Entre paréntesis, la página impresa. */
export const ID = "helveczia-es", ID_ANTIGUO = "helveczia";
export const RUTA = `systems/${ID}`;
export const icono = n => `${RUTA}/assets/iconos/${n}.svg`;
export const slug = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CARACTERISTICAS = { fue: "Fuerza", des: "Destreza", con: "Constitución", int: "Inteligencia", sab: "Sabiduría", car: "Carisma" };
export const ABREV = { fue: "FUE", des: "DES", con: "CON", int: "INT", sab: "SAB", car: "CAR" };
export const SALVACIONES = { bravura: { label: "Bravura", car: "con" }, agilidad: { label: "Agilidad", car: "des" }, tentacion: { label: "Tentación", car: "sab" } };
/** Clases de dificultad (26). */
export const CD = { 12: "Normal", 18: "Difícil", 24: "Heroica" };
/** PX para cada nivel (21). */
export const PX = [0, 2000, 6000, 12000, 20000, 30000];
/** PX por nivel del reto o del oponente (109). */
export const PX_RETO = [50, 100, 150, 250, 400, 650, 1000, 1500, 2000, 2500];
/** Conjuros memorizados por nivel de personaje (24). */
export const CONJUROS_NIVEL = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [3, 2, 0], [3, 2, 1], [3, 3, 2]];

/** Clases (21-25). `buenas`: salvaciones por la primera columna. */
export const CLASES = {
  guerrero: { label: "Guerrero", dg: 10, buenas: ["bravura"], armadura: "Cualquiera", armas: "Cualquiera", pag: 21, palo: "bellota" },
  vagabundo: { label: "Vagabundo", dg: 8, buenas: ["agilidad"], armadura: "Solo ligera", armas: "Cualquiera", pag: 22, palo: "hoja" },
  clerigo: { label: "Clérigo", dg: 8, buenas: ["bravura", "tentacion"], armadura: "No permitida: hábito o casaca como mucho", armas: "Solo varas y bastones, en defensa propia", pag: 23, palo: "corazon" },
  estudiante: { label: "Estudiante", dg: 6, buenas: ["tentacion"], armadura: "Solo ligera", armas: "Cualquiera", pag: 24, palo: "calabaza" }
};
export const ESPECIALIDADES = {
  soldado: { label: "Soldado", texto: "+1 al ataque base, con lo que gana el segundo ataque a nivel 5. Si reduce a un oponente a 0 PG, el daño sobrante pasa al siguiente." },
  maestro: { label: "Maestro de armas", texto: "En cada nivel impar, +2 al daño con un tipo de arma. Escogido dos veces: +3 al daño o +1 a golpear. Tres veces: ambos." },
  campeon: { label: "Campeón", texto: "Tira 1d12 para los PG y recibe +1 a todas las tiradas de salvación." },
  duelista: { label: "Duelista", texto: "Puede pasar ataque base a CA, para sí o para una persona más por nivel impar. Usa Destreza cuerpo a cuerpo si es mejor. +2 a pruebas de combate. Solo armadura ligera." },
  husar: { label: "Húsar", texto: "A caballo, un ataque extra cada ronda con +1 de ataque base." },
  francotirador: { label: "Francotirador", texto: "Con armas de fuego y proyectiles, +2 al ataque o recarga más rápida, a elegir cada vez. Solo armadura ligera." }
};
/** Especializaciones de vagabundo (22): dos al empezar y una tercera a nivel 5. */
export const APTITUDES_VAGABUNDO = {
  iniciativa: { label: "Iniciativa mejorada", texto: "+4 a las tiradas de iniciativa.", glifo: "sprint" },
  leyendas: { label: "Leyendas", texto: "Gana la habilidad Leyendas (SAB). Normal: información general; Difícil: específica; Heroica: hasta secretos profundos.", glifo: "book-cover" },
  furtivo: { label: "Ataque furtivo", texto: "Contra un oponente desprevenido, +1d6 de daño por cada nivel impar (3d6 a nivel 5). Vale a distancia y, con el instrumento adecuado, puede incapacitar en vez de matar.", glifo: "backstab" },
  suerte: { label: "Suerte del viajero", texto: "+2 a una salvación o iniciativa, 1d3 veces por aventura, antes o después de tirar. El 1d3 se tira tras el primer uso.", glifo: "clover" },
  habilidades: { label: "Habilidades de vagabundo", texto: "Cuatro habilidades más de encubrimiento, subterfugio, hurto o enriquecimiento. Nunca Ciencia ni Artesanía.", glifo: "lockpicks" }
};

/** Pueblos (18-19). Los rasgos que se pueden automatizar van en `mods`. */
export const PUEBLOS = {
  aleman: { label: "Alemán", glifo: "anvil", mods: {}, rasgos: ["Una Artesanía más, al azar, con +2 y rango de oficial.", "Maestro de ese oficio a nivel 4."], nombres: "aleman" },
  frances: { label: "Francés", glifo: "fleur-de-lys", mods: { ca: 1, agilidad: 1 }, rasgos: ["+1 a la CA y a las salvaciones de Agilidad."], nombres: "frances" },
  italiano: { label: "Italiano", glifo: "duality-mask", mods: { habilidades: { Juego: 2 } }, rasgos: ["Recupera 1 punto más de Virtud con cada confesión.", "Empieza con 1d6 tá más y tiene +2 a Juego, incluso sin entrenar.", "Regla umbra: dos italianos tienen 1/6 de ser enemigos mortales."], nombres: "italiano" },
  checo: { label: "Checo", glifo: "musket", mods: {}, rasgos: ["Guerreros y vagabundos: +2 al daño con armas de fuego y ballestas.", "Clérigos y estudiantes: una Ciencia más y doctorado a nivel 4."] },
  holandes: { label: "Holandés", glifo: "flower-emblem", mods: { habilidades: { Navegar: 2, Tasar: 2 } }, rasgos: ["+2 a Navegar y Tasar.", "Empieza con 1d3+1 cebollas."] },
  ingles: { label: "Inglés", glifo: "teapot", mods: { tentacion: 2 }, rasgos: ["+2 a las salvaciones de Tentación."] },
  gitano: { label: "Gitano", glifo: "old-wagon", mods: { agilidad: 2 }, rasgos: ["+2 a las salvaciones de Agilidad."] },
  hungaro: { label: "Húngaro", glifo: "saber-and-pistol", mods: { cc: 2, caCC: 2 }, rasgos: ["+2 al ataque y a la CA cuerpo a cuerpo.", "-2 a una salvación al azar en cada aventura, que se tira la primera vez que hace falta."] },
  judio: { label: "Judío", glifo: "star-of-david", mods: {}, rasgos: ["Suerte de David: con Virtud alta, hasta dos veces por aventura tira dos veces en una prueba de vida o muerte y se queda la mejor.", "Infortunio de Lot: con Virtud baja, el DJ puede hacerle tirar dos veces en una ocasión y quedarse la peor."] },
  cosaco: { label: "Cosaco", glifo: "square-bottle", mods: {}, rasgos: ["Con una botella de licor, +2 a Bravura hasta el final de la escena (+3 si es champán o vodka). En rondas posteriores, -2 al ataque y a las pruebas de Destreza.", "Tira dos veces en las complicaciones de interludio y se queda la más escandalosa."] },
  polaco: { label: "Polaco", glifo: "feathered-wing", mods: { cc: 2, caCC: 2 }, rasgos: ["+2 al ataque y a la CA cuerpo a cuerpo.", "Envía a casa al menos la mitad de su dinero."] },
  espanol: { label: "Español", glifo: "ship-wheel", mods: { bravura: 2, tentacion: 2 }, rasgos: ["+2 a las salvaciones de Bravura y Tentación.", "En toda ocasión despilfarra un cuarto de su dinero."] },
  sueco: { label: "Sueco", glifo: "viking-longhouse", mods: { bravura: 1, pgNivel: 1 }, rasgos: ["+1 a las salvaciones de Bravura y 1 PG más por nivel.", "Mala reputación fuera de su patria."] }
};
export const FES = { catolico: "Católica", calvinista: "Calvinista", judio: "Judía" };

const V = ["vagabundo"], CE = ["clerigo", "estudiante"], VCE = [...V, ...CE];
/** Habilidades (27-29): característica, clases que la tienen, texto y glifo. */
export const HABILIDADES = [
  [D("helveczia.Datos._.AbrirCerraduras", "Abrir cerraduras"), "des", V, D("helveczia.Datos._.AbreCerradurasMecanicasConLlavesFalsas", "Abre cerraduras mecánicas con llaves falsas y sabotea o entiende máquinas delicadas."), "lockpicks"],
  ["Actuar", "car", null, D("helveczia.Datos._.TocarUnInstrumentoFarsasYOtros", "Tocar un instrumento, farsas y otros espectáculos."), "lyre"],
  ["Alquimia", "int", CE, D("helveczia.Datos._.MezclaAcidosTinturasMedicinasYComponente", "Mezcla ácidos, tinturas, medicinas y componentes, casi siempre con laboratorio. Identifica venenos y elixires."), "fizzing-flask"],
  [D("helveczia.UI.Artesania", "Artesanía"), "des", null, D("helveczia.Datos._.UnOficioConSuGremioOficial", "Un oficio con su gremio. Oficial a nivel 3; maestro a nivel 5 o 6 con obra maestra y banquete."), "anvil"],
  [D("helveczia.Datos._.Astrologia", "Astrología"), "sab", CE, D("helveczia.Datos._.SituaALaCompaniaEnEl", "Sitúa a la compañía en el mapa y hace horóscopos. Pide calendario y noche despejada."), "astrolabe"],
  ["Carterismo", "des", V, D("helveczia.Datos._.HurtaObjetosPequenosSiFallaLevanta", "Hurta objetos pequeños. Si falla, levanta sospechas o lo pillan."), "snatch"],
  ["Ciencia", "int", null, D("helveczia.Datos._.VersadoEnUnaDisciplinaEscogida", "Versado en una disciplina escogida."), "microscope"],
  [D("helveczia.Datos._.Criptografia", "Criptografía"), "int", VCE, D("helveczia.Datos._.DescifraOPreparaEscritosEnClave", "Descifra o prepara escritos en clave o en otras lenguas. Los vagabundos leen además los símbolos de mendigo."), "rune-stone"],
  ["Disfraz", "car", null, D("helveczia.Datos._.PreparaYLlevaDisfracesSeTira", "Prepara y lleva disfraces. Se tira cuando se pone en duda."), "duality-mask"],
  [D("helveczia.UI.ElaborarVeneno", "Elaborar veneno"), "int", VCE, D("helveczia.Datos._.ConfeccionaVenenosSiFallaLaRemesa", "Confecciona venenos. Si falla, la remesa se estropea o la prueba quien la hizo."), "poison-bottle"],
  [D("helveczia.Datos._.EntrenarAnimales", "Entrenar animales"), "car", null, D("helveczia.Datos._.DomaEnsenaTrucosYCalmaA", "Doma, enseña trucos y calma a las bestias."), "sitting-dog"],
  ["Equilibrio", "des", V, D("helveczia.Datos._.TerrenoInestableCuerdasFlojasYCornisas", "Terreno inestable, cuerdas flojas y cornisas."), "tightrope"],
  ["Escalar", "fue", null, D("helveczia.Datos._.ParedesQueSuperanAUnHombre", "Paredes que superan a un hombre común."), "mountain-climbing"],
  ["Escapismo", "des", V, D("helveczia.Datos._.SeLibraDeLigadurasCadenasY", "Se libra de ligaduras, cadenas y estrecheces."), "breaking-chain"],
  ["Escuchar", "sab", null, D("helveczia.Datos._.OyeSonidosApenasPerceptiblesYConversacio", "Oye sonidos apenas perceptibles y conversaciones."), "human-ear"],
  ["Falsificar", "int", V, D("helveczia.Datos._.FalsificaMonedasDocumentosSellosOMercanc", "Falsifica monedas, documentos, sellos o mercancías. Se tira cuando se ponen en duda."), "wax-seal"],
  ["Juego", "des", null, D("helveczia.Datos._.GanaACartasYDadosY", "Gana a cartas y dados, y nota si otro hace trampas. Destreza o Carisma."), "card-random"],
  ["Medicina", "sab", null, D("helveczia.Datos._.TrasUnCombateOAccidenteCura", "Tras un combate o accidente cura 1d4 PG, 1d4+2 si es Difícil y 1d4+4 si es Heroica. Trata venenos y enfermedades."), "medical-pack-alt"],
  ["Montar", "des", null, D("helveczia.Datos._.DirigeLaMonturaEnCombateO", "Dirige la montura en combate o situaciones comprometidas."), "cavalry"],
  ["Nadar", "fue", null, D("helveczia.Datos._.NadaBienInclusoEnRapidosO", "Nada bien incluso en rápidos o cargando con alguien."), "swimfins"],
  ["Navegar", "des", null, D("helveczia.Datos._.ManejaYReparaBarcosPequenosBotes", "Maneja y repara barcos pequeños, botes o balsas y evita escollos."), "sailboat"],
  ["Notar", "sab", null, D("helveczia.Datos._.VeLoQueSoloSeRevela", "Ve lo que solo se revela al experto."), "magnifying-glass"],
  ["Ocultismo", "int", CE, D("helveczia.Datos._.IdentificaFenomenosMagicosEspiritusYObje", "Identifica fenómenos mágicos, espíritus y objetos mágicos."), "evil-book"],
  ["Rastrear", "sab", null, D("helveczia.Datos._.SigueRastrosYSacaDeEllos", "Sigue rastros y saca de ellos quién, cuántos, cuándo y a qué paso."), "footprint"],
  ["Saltar", "fue", null, D("helveczia.Datos._.SaltaObstaculosYQuitaDadosAl", "Salta obstáculos y quita dados al daño por caída: 1 Normal, 2 Difícil, 3 Heroica."), "jump-across"],
  ["Sigilo", "des", null, D("helveczia.Datos._.MoverseSinRuidoYEsconderCosas", "Moverse sin ruido y esconder cosas, compañeros o a uno mismo."), "cloak-dagger"],
  ["Supervivencia", "sab", null, D("helveczia.Datos._.OrientarseComerYEncontrarRefugioEn", "Orientarse, comer y encontrar refugio en la espesura."), "campfire"],
  ["Tasar", "int", null, D("helveczia.Datos._.EstimaElValorDeLasCosas", "Estima el valor de las cosas y detecta falsificaciones."), "price-tag"],
  ["Trampas", "des", V, D("helveczia.Datos._.ConstruyeDesactivaOSorteaTrampasSi", "Construye, desactiva o sortea trampas. Si falla al desactivar, puede activarse."), "wolf-trap"],
  ["Leyendas", "sab", [], D("helveczia.Datos._.RecuerdaHistoriasDeLugaresFamiliasY", "Recuerda historias de lugares, familias y organizaciones. Solo con la especialización de vagabundo."), "book-cover"]
].map(([nombre, car, clases, texto, glifo]) => ({ nombre, car, clases, texto, glifo }));
export const habilidad = n => HABILIDADES.find(h => h.nombre === n);
/** Artesanías y ciencias (28): [1-2, 3-4, 5-6] × 1d12. Con asterisco, usa Inteligencia. */
export const ARTESANIAS = [["Alfarero", "Apotecario*", "Armero", "Barbero", "Buhonero", "Candelero", "Cantero", "Carnicero", "Carpintero", "Carpintero", "Cerrajero", "Cervecero"], ["Cobrador de impuestos*", "Cocinero", "Costurero", "Curtidor", "Encuadernador", "Escribano*", "Herrero", "Impresor", "Jabonero", "Joyero", "Mercero*", "Minero"], ["Molinero", "Notario*", "Orfebre", "Panadero", "Pescador", "Porteador", "Posadero", "Relojero", "Sastre", "Vidriero", "Vinatero*", "Zapatero"]];
export const CIENCIAS = [["Mineralogía", "Numerología", "Pilocatábasis", "Poyesis", "Quiropterología", "Sofismo", "Teología", "Teoría del vacío", "Teoría dramática", "Teoría etérea", "Teoría musical", "Tetrapiloctomía"], ["Geometría", "Geomorfología", "Heráldica", "Hermenéutica", "Herpetología", "Historia", "Historia clásica", "Humorismo", "Ley clásica", "Ley moderna", "Magnetismo animal", "Metafísica"], ["Álgebra", "Anatomía", "Aritmética", "Arquitectura", "Balística", "Botánica", "Entomología", "Estética", "Filosofía", "Filosofía clásica", "Filosofía moral", "Frenología"]];

/** Virtudes y pecados (39-41). */
export const VIRTUDES = [["Humildad", "Soberbia"], ["Caridad", "Avaricia"], ["Castidad", "Lujuria"], ["Benevolencia", "Envidia"], ["Templanza", "Gula"], ["Paciencia", "Ira"], ["Diligencia", "Pereza"]];
export const ACTOS = {
  virtud: { 1: ["Dar de comer al hambriento", "Devolver a alguien lo suyo", "Perdonar un pecado ajeno", "Leer con diligencia escritos religiosos"], 2: ["Ayudar a alguien en grave peligro", "Disuadir a alguien de pecar", "Entregar malhechores a la autoridad", "Trabajar para la Madre Iglesia", "Renunciar a una posesión importante", "Soportar un menoscabo sin queja"], 3: ["Salvar a un inocente de un grave peligro", "Sacrificar riqueza y salud por los demás", "Devolver al buen camino a un réprobo"], 6: ["Morir por una causa noble", "Arrepentirse y recibir la extremaunción", "Un acto de heroísmo legendario"] },
  pecado: { 1: ["Robar", "Saquear a los muertos", "Alardear de heroísmos falsos", "Atacar y batir a un rival", "Carne o vino en viernes"], 2: ["Usar conjuros de estudiante", "Matar en una pelea", "Matar a un enemigo que se rinde", "Actos carnales corruptos", "Difundir opiniones libertinas", "Usar en vano el nombre del Señor"], 3: ["Maldecir a alguien", "Robar el último pan a quien sufre", "Actos carnales aberrantes", "Atormentar o matar inocentes", "Falso testimonio en un asunto grave"], 6: ["Firmar un pacto con el Demonio", "Matar al padre, a un hermano o a un benefactor", "Renunciar a la Providencia"] }
};

/** Grupos de armas para el maestro de armas (21): el manual pone de ejemplo espadas, astas y romas. */
export const GRUPOS = { espadas: "Espadas", asta: "Armas de asta", romas: "Armas romas", hachas: "Hachas y picos", dagas: "Dagas", fuego: "Armas de fuego", proyectil: "Arcos y ballestas", otras: "Otras" };
/** Estados de ficha: solo los que nombra el manual. */
export const ESTADOS = {
  inconsciente: { label: "Inconsciente", glifo: "coma" }, sorprendido: { label: "Sorprendido", glifo: "surprised", nota: "Pierde Destreza y escudo en la CA (45)" }, cargando: { label: "A la carga", glifo: "charging-bull", nota: "+2 al ataque; pierde Destreza y escudo en la CA hasta el final de la ronda (45)" },
  montado: { label: "Montado", glifo: "cavalry", nota: "+2 CA (49)" }, formacion: { label: "En formación", glifo: "spears", nota: "+2 CA con armas de asta (34)" }, evitafuego: { label: "Evitando el fuego", glifo: "dodging", nota: "Solo se mueve: salva Agilidad para esquivar disparos (49)" },
  cobertura: { label: "Cobertura menor", glifo: "brick-wall", ca: 2, nota: "+2 CA (49)" }, oscuridad: { label: "Oscuridad completa", glifo: "night-sleep", ca: 4, nota: "+4 CA (49)" }, aspillera: { label: "Protección casi completa", glifo: "stone-tower", ca: 6, nota: "+6 CA (49)" },
  derribado: { label: "Derribado", glifo: "falling" }, atrapado: { label: "Atrapado", glifo: "manacles" }, asustado: { label: "Asustado", glifo: "terror" }, dormido: { label: "Dormido", glifo: "sleepy" }, paralizado: { label: "Paralizado", glifo: "stoned-skull" }, envenenado: { label: "Envenenado", glifo: "poison-bottle" }
};
export const MODS = { todo: "A todas las tiradas", ataque: "Ataque", dano: "Daño", ca: "CA", salvaciones: "Salvaciones", iniciativa: "Iniciativa", habilidades: "Habilidades y características" };

/** La baraja de Tell (59). */
export const PALOS = { corazon: { label: "Rojo", largo: "corazones" }, hoja: { label: "Verde", largo: "hojas" }, calabaza: { label: "Calabaza", largo: "campanas" }, bellota: { label: "Bellota", largo: "bellotas" } };
export const FIGURAS = { 7: ["VII", 7, 3], 8: ["VIII", 8, 3], 9: ["IX", 9, 3], 10: ["X", 10, 3], unter: ["Unter", 2, 1], ober: ["Ober", 3, 1], rey: ["Rey", 4, 1], as: ["As", 11, 3] };
export const ESPECIALES = {
  "corazon-as": ["Primavera", "en poblado"], "corazon-ober": ["Geszler Hermann", "a superiores"], "corazon-unter": ["Kuoni pásztor", "a los pobres"],
  "calabaza-as": ["Verano", "en un campo"], "calabaza-ober": ["Strüszi vadász", "en un viaje"], "calabaza-unter": ["Reding Itell", "por la ley"],
  "hoja-as": ["Otoño", "en un bosque"], "hoja-ober": ["Rudenz Ulrich", "en un ardid"], "hoja-unter": ["Fürst Walter", "en negociaciones"],
  "bellota-as": ["Invierno", "en las montañas"], "bellota-ober": ["Tell Vilmos", "en grave peligro"], "bellota-unter": ["Harras Rudolf", "en combate"]
};
export const AYUDA_DIABLO = { 1: ["Suerte menor", "Un pequeño extra, o cambia a su favor una circunstancia menor. Sospechoso, pero natural."], 2: ["Suerte superior", "Ayuda directa que asiste de forma significativa o abre el camino. La interferencia se nota."], 3: ["Intervención directa", "Un gran logro o un beneficio extraordinario, con gran clamor y brujería a la vista."] };

/** Viaje, clima y encuentros (60, 126, 172). */
export const VIAJE = [["Fácil", "llanuras, costa, lago", 6, 10, 10], ["Medio", "bosques, colinas, río abajo", 4, 8, 6], ["Difícil", "montañas, pantanos, río arriba", 2, 2, 4], ["Traicionero", "alta montaña, glaciar", 1, 1, null]];
export const CLIMA = ["Soleado y despejado", "Nubes ligeras y brisa", "Encapotado y ventoso", "Lluvia ligera", "Lluvia fuerte", "Tormenta eléctrica", "Aguanieve", "Nevada"];
/** Lugar: tope del 1d6 para la mitad superior y topes del 1d12 en cada mitad. En «Caminos», el manual pone «7-6» en Bestias: se lee 1-6. */
export const LUGARES = {
  civilizacion: { label: "Civilización", d6: 4, a: [5, 8, 11, 12], b: [9, 10, 10, 11, 12] }, caminos: { label: "Caminos", d6: 4, a: [3, 8, 11, 12], b: [6, 7, 7, 10, 12] },
  espesura: { label: "Espesura", d6: 3, a: [1, 5, 10, 12], b: [4, 6, 7, 10, 12] }, dejados: { label: "Lugares dejados de la mano de Dios", d6: 2, a: [1, 5, 11, 12], b: [3, 4, 6, 9, 12] }
};
export const TIPOS_ENCUENTRO = [["Aldeanos", "Viajeros", "Montañeses", "Aventureros"], ["Bestias salvajes", "Los muertos", "Amigos del Diablo", "Curiosums", "Cosas maravillosas"]];
const L = t => t.split(";").map(x => { const [n, k] = x.trim().split("|"); return [n, k ?? "1"]; });
export const ENCUENTROS = {
  "Aldeanos": L("Alguacil|1d10+1;Alguacil|1d10+1;Alguacil|1d10+1;Artesano|1d2;Artesano|1d2;Caballero o dama|1d3;Doncella|1d6;Funcionario|1d2;Granjero|1d6;Granjero|1d6;Granjero|1d6;Granjero|1d6;Joven|1d6;Maestro|1;Mercader|1d2;Molinero|1;Monja|1d6+1;Monje|2d6;Niño|1d6;Niño|1d6;Sacerdote|1;Temporero|1d12;Venerable|1d2;Veterano|1d3"),
  "Viajeros": L("Cartero|1;Charlatán|1;Diligencia|1;Estudiante|1d6;Forajido|1d3;Fugitivo|1d3;Fulana|1d6+2;Ganadero|1d3;Garaboncio|1d6;Gitano|2d12;Ladrón|1d6+2;Mendigo|1d6;Mensajero o emisario|1;Músico|1d12;Oficial gremial|1d6;Paria|1;Paria condenado|1d6;Peregrino|1d12;Rufián|1d12+2;Salteador|1d3+1;Soldado o mercenario|1d6*5;Soldado o mercenario|1d6*5;Vendedor ambulante o chatarrero|1;Viajero o mercader|1d3"),
  "Montañeses": L("Apicultor|1;Bandolero|1d12+2;Bandolero|1d12+2;Bandolero|1d12+2;Bruja|1d3;Carbonero|2d6;Cazador|1d3;Cazador|1d3;Ermitaño|1;Garaboncio|1d6;Guardabosques|1;Ladrón|1d6+2;Ladrón|1d6+1;Leñador|1d6;Leñador|1d6;Monja|1d6+1;Monje|2d6;Niño|1d6;Paria|1;Pastor|1d6;Pastor|1d6;Pastor|1d6;Pescador|1d3;Salteador|1d3+1"),
  "Aventureros": L("Soldado;Soldado;Campeón;Francotirador;Maestro de armas;Húsar;Duelista;Vagabundo;Vagabundo;Vagabundo;Clérigo;Estudiante"),
  "Bestias salvajes": L("Araña gigante|1d6;Búho gigante|1d2;Burro|1d6;Caballo|1d6;Caballo, corcel|1;Ciempiés gigante|1d12;Cuervo gigante|1d3+1;Enjambre|1d3;Escarabajo gigante|1d6+1;Helecho estrangulador|1d3;Jabalí|1d3;Lobo|2d6;Lobo|2d6;Lobo|2d6;Mariposa gigante|1d6+2;Oso|1d2;Oso|1d2;Perro|3d6;Perro|3d6;Perro, san bernardo|1d6;Rana gigante|2d6;Sanguijuela gigante|1d12;Serpiente|1d3;Siluro|1d2"),
  "Los muertos": L("Aparición|1d12;Aparición|1d12;Cadáver ambulante|2d6;Cadáver ambulante|2d6;Cadáver ambulante sin cabeza|2d6;Espíritu diabólico|2d6;Esqueleto|2d10;Esqueleto|2d10;Esqueleto|2d10;Estrige|1d6;Estrige|1d6;Fantasma|1;Fraile negro|1d3;Frankenstein|1;Hombre llamador|1;Hombre lumbre|1;Horror del pantano|1d3;Hurtalientos|1d6;Mendigo lobo|1d2;Murciélago vampiro|2d10;Nachzehrer|1d3;Segador|1d3;Vampiro|1;Viuda afligida|1"),
  "Amigos del Diablo": L("Bruja|1d3;Bruja|1d3;Bruja|1d3;Bruja|1d3;Cadáver ambulante|2d6;Diablillo|1d12;Diablo|1d3;Diablo|1d3;Diablo|1d3;Diablo mefisto|1;Espíritu diabólico|2d6;Esqueleto|2d10;Estrige|1d6;Fraile negro|1d3;Garaboncio|1d6;Garaboncio|1d6;Garaboncio|1d6;Garaboncio|1d6;Krampus|1d3;Krampus|1d3;Araña, niño|2d8;Objeto animado|1d6;Paria condenado|1d6;Sabueso infernal|1d6"),
  "Curiosums": L("Abeja gigante|3d6;Amapola gigante|3d4;Araña, morgaño|1d3;Avispa gigante|1d8;Campanilla gigante|1d6;Cangrejo gigante|1d3;Caracol gigante|1;Cepa asesina|1d3;Cepa asesina|1d3;Cieno gris|1;Ciervo volante gigante|1;Curiosum|1;Curiosum|1;Curiosum|1;Dragonlagarto|1d2;Erizo gigante|1d2;Gallo gigante|1d3;Hombre pez|1d6;León|1;Moho amarillo|1;Polilla lunar|1d6+2;Polvera gigante|1d3;Sapo gigante|2d6;Wildermann|1d12"),
  "Cosas maravillosas": L("Águila gigante bicéfala|1d2;Amorcillo|2d6;Armadura animada|1d3;Basilisco|1;Cascanueces asesino|1d3;Centinela blindado|1d3;Dragón|1;Estatua viviente|1d6;Gárgola|1d6;Gato de tresvaras|1d2;Llévame|1;Lobo con piel de oveja|2d6;Messermensch|1d3;Panzahinchada|1;Pudin|1;Puerco-salva|1d2;Ratón gigante|2d12;Salamandra|1;Scherenmensch|1d3;Seta ambulante|1d6+1;Sierpe coronada|1;Trompetenmensch|1d6;Waldgeist|1d3;Wassermensch|1d6")
};

/** Tesoros (183): [forma, medida, {moneda: [fórmula, probabilidad]}]. */
export const TESOROS = {
  I: ["Bolsa", "Pobre", { gr: ["3d12", 1 / 2], pfg: ["4d6", 1 / 3], ta: ["1d6", 1 / 6], credito: ["1d3*5", 1 / 12], joyas: ["1", 1 / 6], equipo: ["1d2", 1 / 3] }],
  II: ["Alijo", "Rico", { gr: ["1d12*5", 1 / 2], pfg: ["2d6*5", 1 / 2], ta: ["2d6", 1 / 3], credito: ["1d6*5", 1 / 6], joyas: ["1", 1 / 3], equipo: ["1d2", 1 / 3], magia: ["1", 1 / 12] }],
  III: ["Caja", "Pobre", { gr: ["1d12*5", 1 / 2], pfg: ["2d6*5", 1 / 2], ta: ["2d6", 1 / 6], credito: ["1d6*5", 1 / 12], joyas: ["1d2", 1 / 6], equipo: ["1d3", 1 / 2] }],
  IV: ["Guarida", "Rico", { gr: ["1d12*10", 1 / 2], pfg: ["3d6*10", 1 / 2], ta: ["4d6", 1 / 3], credito: ["2d6*5", 1 / 6], joyas: ["1d3", 1 / 3], equipo: ["1d3", 1 / 2], magia: ["1", 1 / 12] }],
  V: ["Gabinete", "Pobre", { gr: ["2d12*10", 1 / 3], pfg: ["2d6*10", 2 / 3], ta: ["4d6", 1 / 3], credito: ["1d6*5", 1 / 6], joyas: ["1d3", 1 / 3], equipo: ["1d3+1", 1 / 2], magia: ["1", 1 / 12] }],
  VI: ["Ruina", "Rico", { gr: ["2d12*10", 1 / 3], pfg: ["3d6*20", 2 / 3], ta: ["1d6*5", 1 / 2], credito: ["2d6*5", 1 / 3], joyas: ["1d6", 1 / 2], equipo: ["1d3+1", 1 / 2], magia: ["1d2", 1 / 6] }],
  VII: ["Cofre", "Pobre", { pfg: ["2d6*20", 2 / 3], ta: ["1d6*5", 1 / 2], credito: ["2d6*5", 1 / 6], joyas: ["1d6", 1 / 3], equipo: ["1d3+2", 2 / 3], magia: ["1d2", 1 / 6] }],
  VIII: ["Torre", "Rico", { pfg: ["3d6*50", 2 / 3], ta: ["2d6*5", 2 / 3], credito: ["2d6*10", 1 / 6], joyas: ["2d6", 2 / 3], equipo: ["1d3+2", 2 / 3], magia: ["1d3", 1 / 6] }]
};
export const JOYAS = [["Anillo", "1d6"], ["Ropa", "1d6"], ["Corona o diadema", "1d6"], ["Cadena", "1d6"], ["Objeto de arte", "2d6"], ["Utensilio", "2d6"], ["Gema", "2d6"], ["Curiosidad", "3d6"], ["Histórico", "3d6"], ["Espectáculo natural", "1d6*5"], ["Objeto eclesiástico", "2d6*5"], ["Mecanismo", "x2"]];
export const MAGICOS = [[2, "Veneno", "1d3"], [4, "Objeto de ocultismo (no mágico)", "1"], [9, "Botiquín medicinal", "1d3"], [12, "Componente de conjuro", "1d6"], [14, "Libro de conjuros", "1"], [15, "Armadura mágica", "1"], [16, "Arma mágica", "1"], [18, "Talismán menor", "1"], [19, "Talismán mayor", "1"], [20, "Reliquia", "1"], [22, "Pergamino", "1d3"], [24, "Miscelánea mágica", "1"]];
export const COMPONENTES = { 1: ["5 pfg", "15 pfg"], 2: ["15 pfg", "5 tá"], 3: ["5 tá", "15 tá"] };
export const VENENO = [["d6", 1, "Dados de daño (1d6 cada uno)"], ["especial", 1, "Efecto especial"], ["administracion", 1, "Inhalado o de contacto"], ["insipido", 1, "Insípido o inodoro"], ["funesto", 2, "Efecto funesto (parálisis, ceguera...)"], ["potente", 2, "Potente (salvación Difícil)"]];
/** Trampas comunes (112): ataque o salvación, daño y cuántos golpes. */
export const TRAMPAS = {
  aguja: { label: "Aguja envenenada", ataque: 3, dano: "1", veneno: { cd: 12, ahora: "1d6 PG", luego: "1d6 PG" } }, cable: { label: "Cable trampa", salva: "agilidad", nota: "Si falla, suele activar otra trampa." },
  cepo: { label: "Cepo", salva: "agilidad", dano: "1d6+2", nota: "Escapar pide una prueba Difícil de Fuerza." }, filo: { label: "Filo pendular", ataque: 6, dano: "2d8" }, pinchos: { label: "Foso con pinchos", ataque: 3, dano: "1d6", veces: "1d6", nota: "La caída va aparte: 1d6 por cada 10'." },
  techo: { label: "Techo inestable", salva: "agilidad", dano: "4d6", mitad: true }, flechas: { label: "Trampa de flechas", ataque: 4, dano: "1d6+2", veces: "1d6+2", nota: "Suele tener 3 o 4 recargas." }
};
/** Separados de la compañía: «A través de ramas y arbustos» (62). */
export const RAMAS = [[2, "Las fieras y las aves dieron cuenta de él."], [3, "Se perdió en la espesura y no dejó rastro."], [4, "Lo encontraron con la razón perdida."], [5, "Cayó en manos de saqueadores, o de algo peor. Habrá que liberarlo."], [7, "Lo hallaron vivo al pie de los glaciares, sin nada encima."], [8, "Vagó herido mucho tiempo, pero llegó a su destino."], [9, "Vuelve con un lugar extraño en la memoria."], [99, "Regresa sano y salvo al punto de partida."]];
export const TIPOS_ITEM = { habilidad: "Habilidad", aptitud: "Aptitud", conjuro: "Conjuro", arma: "Arma", armadura: "Armadura", equipo: "Equipo", estado: "Estado" };
export const LUGARES_EQUIPO = { equipado: "Equipado", guardado: "Guardado", montura: "Montura" };

registraDatos({ CARACTERISTICAS, SALVACIONES, CD, CLASES, ESPECIALIDADES, APTITUDES_VAGABUNDO, PUEBLOS, FES, HABILIDADES, ARTESANIAS, CIENCIAS, VIRTUDES, ACTOS, GRUPOS, ESTADOS, MODS, PALOS, ESPECIALES, AYUDA_DIABLO, VIAJE, CLIMA, LUGARES, TIPOS_ENCUENTRO, JOYAS, MAGICOS, COMPONENTES, VENENO, TRAMPAS, RAMAS, TIPOS_ITEM, LUGARES_EQUIPO });
