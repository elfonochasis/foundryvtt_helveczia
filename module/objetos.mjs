/** Armas, armaduras y equipo del manual (34-36, 175-180, 182). Precios en groschen: 1 tá = 10 pfg = 100 gr. */
import { icono, slug } from "./config.mjs";
const P = t => { const m = String(t).match(/^(\d+)(ta|pfg|gr)$/); return m ? Number(m[1]) * { ta: 100, pfg: 10, gr: 1 }[m[2]] : 0; };

/**
 * nombre | precio | daño | crítico desde | multiplicador | manos (1, 2 o 12) | grupo | marcas | glifo
 * marcas: pc (+2 a pruebas de combate), nl (no letal), nl? (puede serlo), ap (ignora armadura), ca2, carga (doble contra quien carga), form (+2 CA en formación), lanza (arrojadiza), sobre (sobrecarga)
 */
const CC = `
Bastón|3pfg|1d4|20|2|12|romas|nl?|wood-stick
Bayoneta en arma larga|7pfg|1d8|20|3|2|asta|carga form|bayonet
Bayoneta en mano|7pfg|1d4|18|2|1|dagas|lanza|plain-dagger
Cayado pesado, con hierro|3pfg|1d8|20|2|2|romas||bo
Goedendag|3pfg|1d8|20|2|2|asta|carga form|spiked-mace
Cayado, palo|-|1d6|20|2|2|romas||wood-stick
Daga de parada (main-gauche)|8pfg|1d4|19|2|1|dagas|ca2|dagger-rose
Daga|5pfg|1d4|18|2|1|dagas|lanza|plain-dagger
Stiletto|10pfg|1d4|18|2|1|dagas|lanza ap|stiletto
Espada corta (ropera, pequeña, spadroon)|3ta|1d6|18|2|1|espadas|pc|saber-slash
Espada a dos manos (zweihänder, espadón)|6ta|2d6|19|2|2|espadas|carga ca2|two-handed-sword
Espada larga (de caballero, bastarda, kriegsmesser)|5ta|1d10|19|2|2|espadas|pc|broadsword
Espada medieval (ancha, degen, katzbalger)|2ta|1d6|19|2|1|espadas||broadsword
Estoque|4ta|1d6|19|2|1|espadas|ap|stiletto
Sable (karabela, chafarote, yatagán)|2ta|1d6|18|2|1|espadas||saber-slash
Garrote|-|1d6|20|2|12|romas|nl?|wood-club
Hacha de pastor (fokos)|6pfg|1d6|20|3|12|hachas||wood-axe
Hacha de verdugo|2ta|1d12|20|3|2|hachas|sobre|battle-axe
Horca, guadaña recta|6pfg|1d6|20|3|2|asta|carga form|trident
Pica|4pfg|1d8|20|3|2|asta|carga form|spears
Lanza de caballería|4pfg|1d8|20|3|12|asta|carga form lanza|stone-spear
Látigo|5pfg|1d3|20|2|1|otras|pc nl|whip
Lucha libre (sin restricciones)|-|1d6|20|2|2|otras|pc nl?|fist
Martillo|1ta|1d8|20|2|2|romas|sobre|warhammer
Mazo|6pfg|1d8|20|2|12|romas||flanged-mace
Pico|6pfg|1d6|20|4|2|hachas||war-pick
Pico de jinete|1ta|1d6|20|3|12|hachas|ap|war-pick
Puño|-|1d4|20|2|1|otras|nl|fist
Arma improvisada pequeña|-|1d4|20|2|1|otras|nl|table
Arma improvisada (taburete, sartén, banco)|-|1d6|20|2|2|otras|nl|table`;
/** nombre | precio | daño | crítico | mult | alcance (m; FUE = según Fuerza) | recarga en medias rondas | grupo | marcas | munición | glifo. marcas: falla (con 1), area, garrote */
const DIST = `
Arco de caza|2ta|1d6|20|3|30|0|proyectil||flecha|high-shot
Ballesta de caza|4ta|1d10|19|2|25|2|proyectil||virote|crossbow
Bomba|5ta|4d6+|20|2|0|6|fuego|falla area||unlit-bomb
Cañón|50ta|3d10+|20|3|0|6|fuego|falla area|bala|cannon
Granada|6pfg|2d6+|20|2|FUE|3|fuego|falla area||grenade
Arcabuz|7ta|2d6+|20|2|10|3|fuego|falla area|bala|blunderbuss
Carabina (o más reciente)|8ta|1d10+|20|3|15|2|fuego|falla|bala|winchester-rifle
Mosquete (o anterior)|4ta|1d10+|20|3|25|3|fuego|falla area|bala|musket
Pistola|4ta|1d10+|20|3|10|2|fuego|falla|bala|crossed-pistols
Barril de pólvora|12ta|6d6+|20|2|0|0|fuego|area||powder-bag`;
const filas = t => t.trim().split("\n").map(l => l.split("|"));
const arma = (n, precio, dano, critico, mult, x) => ({ name: n, type: "arma", img: icono(`arma-${slug(n)}`), system: { precio: P(precio), dano, critico: Number(critico), mult: Number(mult), pagina: 34, ...x } });
const marca = m => k => m.split(" ").includes(k);
export const ARMAS = [
  ...filas(CC).map(([n, p, d, c, m, manos, grupo, marcas]) => { const t = marca(marcas); return arma(n, p, d, c, m, { manos, grupo, pc: t("pc") ? 2 : 0, noLetal: t("nl"), puedeNoLetal: t("nl?"), perforante: t("ap"), ca: t("ca2") ? 2 : 0, contraCarga: t("carga"), formacion: t("form"), arrojadiza: t("lanza"), sobrecarga: t("sobre"), natural: ["Puño", "Lucha libre (sin restricciones)"].includes(n), porEspacio: /^(Daga|Stiletto)$/.test(n) ? 5 : 1 }); }),
  ...filas(DIST).map(([n, p, d, c, m, alcance, rec, grupo, marcas, municion]) => { const t = marca(marcas); return arma(n, p, d, c, m, { distancia: true, alcance: Number(alcance) || 0, alcanceFue: alcance === "FUE", recarga: Number(rec), grupo, falla: t("falla"), area: t("area"), municion, manos: ["Pistola", "Granada", "Bomba"].includes(n) ? "1" : "2", consumible: ["Granada", "Bomba", "Barril de pólvora"].includes(n) }); })
];
export const GLIFO_ARMA = Object.fromEntries([...filas(CC).map(f => [f[0], f[8]]), ...filas(DIST).map(f => [f[0], f[10]])]);

const arm = (n, precio, ca, x = {}) => ({ name: n, type: "armadura", img: icono(`prot-${slug(n)}`), system: { precio: P(precio), ca, pagina: 34, ...x } });
export const ARMADURAS = [
  arm("Tela, uniforme", "3pfg", 1), arm("Chaleco, dolmán, abrigo o casaca", "5pfg", 2), arm("Cuera, pelliza o abrigo de piel", "2ta", 3), arm("Cota de malla", "5ta", 4), arm("Coraza", "15ta", 5),
  arm("Arnés de placa (medio)", "40ta", 7, { pesada: true }), arm("Arnés de placa (completo)", "80ta", 8, { pesada: true }),
  arm("Brazales", "3pfg", 2, { complemento: true }), arm("Rodela", "9pfg", 2, { complemento: true, escudo: true })
];
export const GLIFO_ARMADURA = ["cloak", "leather-vest", "fur-shirt", "chain-mail", "breastplate", "lamellar", "armor-vest", "bracers", "round-shield"];

/** Equipo: grupo | glifo | nombre=precio[;por espacio | #espacios] */
const EQ = `
Pertrechos|swap-bag|Aceite, 1 frasco=1pfg,Agua bendita=2pfg,Almanaque=1ta,Anillo, sello=8pfg,Antorcha=1gr,Baraja de cartas=2pfg,Barril pequeño=2pfg,Biblia=1ta,Bolsa de cinto=1pfg,Bota de vino=1pfg,Botella de arcilla=1gr,Botella de cristal=2pfg,Cadena, 3 m=5pfg,Carcaj=2pfg,Cera para sellar=1pfg,Cerradura excelente=2ta,Clavos, caja=1pfg,Cofre de hierro pequeño=9pfg,Cofre de hierro grande=3ta,Cofre de madera pequeño=2pfg,Cofre de madera grande=5pfg,Cerradura simple=2pfg,Cubo=5gr,Cuerda, 15 m=1pfg,Dados, par=1pfg,Espejo=4pfg,Folleto=5gr,Frasco de ácido=2ta,Gancho de escalada=3pfg,Impreso=1ta,Incienso=2pfg,Indulgencia=5ta,Instrumento musical=5pfg,Jabón=5gr,Juego de ajedrez=8pfg,Lápiz de carpintero=2ta,Libro normal=3ta,Libro pequeño=1ta,Libro, códice=5ta,Linterna de ladrón=7pfg,Linterna simple=1pfg,Manta=2gr,Mochila=2pfg,Morral=1pfg,Pala=1pfg,Palanca=2pfg,Panfleto=2pfg,Papel, 1 hoja=1gr,Perfume=5pfg,Pergamino, 1 hoja=4gr,Pico de cavar=6pfg,Pipa y tabaco=2pfg,Pluma y tinta=1pfg,Ración de viaje, 1 día=5gr;4,Rapé, caja=5pfg,Red de pescador=4pfg,Reloj de bolsillo=6ta,Rosario=1pfg,Saco=1gr,Tetera=1pfg,Tienda=1ta,Tiza=1gr,Tubo de pergamino=5pfg,Vela=1gr,Vial=1pfg,Yesca y pedernal=1gr
Ropa|robin-hood-hat|Abrigo de piel=2ta,Botas elegantes=5pfg,Chaqueta=5pfg,Gola=5pfg,Gola hispánica=2ta,Máscara=2pfg,Pantalones elegantes=2ta,Pelliza=2ta,Peluca empolvada=2ta,Peluquín=6ta,Puños de encaje=2pfg,Ropa de artesano=2pfg,Ropa cálida=8pfg,Casaca=5pfg,Estola=5pfg,Ropa de estudiante=2pfg,Ropa de noble=8ta,Ropa de plebeyo=1pfg,Ropa de viaje=1pfg,Sombrero con pluma=5pfg,Sombrero con pluma elegante=2ta
Objetos especiales|spyglass|Balanza=2pfg,Bolsa de medicinas=2ta,Cuerno de pólvora=15pfg,Gafas=4ta,Globo terráqueo o lunar=15ta,Laboratorio alquímico grande=30ta,Laboratorio alquímico de viaje=5ta,Llaves falsas=3ta,Lupa=2ta,Prensa de imprenta y equipamiento=25ta,Relicario de oro=15ta,Reloj de arena=5pfg,Salvoconducto de viaje=1ta,Telescopio=10ta
Animales|horse-head|Burro, mula o pony=15pfg,Caballo=3ta,Caballo ligero de guerra=6ta,Caballo pesado de guerra=12pfg,Cerdo=3pfg,Halcón=4ta,Perro de caza=2ta,Perro de guerra=3ta,Toro=3ta
Vehículos|old-wagon|Barca=5ta,Bote=5ta,Bote de pesca pequeño=8ta,Bote de pesca grande=15ta,Carreta pequeña=2ta,Carreta grande=6ta,Carreta de cuatro bueyes=8ta,Carro=1ta,Diligencia=10ta,Galeón pequeño=300ta,Galeón=600ta,Navío comercial pequeño=200ta,Navío comercial grande=400ta
Edificios|house|Castillo pequeño=300ta,Casa de madera=10ta,Casa de piedra=30ta,Casa rica=200ta,Choza=5ta,Palacio pequeño=400ta,Pabellón=3ta,Torre de guardia=50ta
Servicios|shaking-hands|Alojamiento pobre=5gr,Alojamiento normal=1pfg,Alojamiento bueno=2pfg,Barco, 1 lg=1pfg,Diligencia, 1 lg=15gr,Ferry=3gr,Administrador, 1 mes=1ta,Doncella, 1 mes=4pfg,Heraldo, 1 mes=1ta,Lacayo, 1 mes=1ta,Marino, 1 mes=1ta,Mayordomo, 1 mes=5ta,Mercenario, hombre normal, 1 mes=1ta,Mercenario de nivel 1, 1 mes=2ta,Mercenario de nivel 2, 1 mes=3ta,Mercenario de nivel 3, 1 mes=4ta,Mercenario especialista, 1 mes=0gr,Trabajador, 1 mes=5pfg`;
export const NOTAS_EQUIPO = {
  "Burro, mula o pony": "Carga 3 #.", "Caballo": "Carga 3 #.", "Caballo ligero de guerra": "Carga 3 #. Nivel 3+1.", "Caballo pesado de guerra": "Carga 3 #. Nivel 4+2. El manual pone 12 pfg.", "Carreta pequeña": "Carga 6 #.", "Carreta grande": "Carga 12 #.", "Carreta de cuatro bueyes": "Carga 16 #.", "Carro": "Carga 3 #.",
  "Biblia": "Una vez por aventura con baja Virtud, dos con media y tres con alta (58).", "Baraja de cartas": "Hace falta para pedir ayuda al Diablo (58).", "Indulgencia": "5 tá o más. Redime un pecado concreto: 1d3+2 de Virtud (41).", "Salvoconducto de viaje": "De 1 a 3 tá (61).", "Mercenario especialista, 1 mes": "Cuesta como cinco hombres.", "Pergamino, 1 hoja": "Caben 2 niveles de conjuros.", "Panfleto": "Caben 2 niveles de conjuros.", "Libro pequeño": "Caben 4 niveles de conjuros.", "Libro normal": "Caben 10 niveles de conjuros.", "Libro, códice": "Caben 21 niveles de conjuros."
};
const equipo = (name, precio, grupo, x = {}) => ({ name, type: "equipo", img: icono(`eq-${slug(name)}`), system: { precio, grupo, pagina: 35, ...x } });
const glifoGrupo = {};
export const EQUIPO = EQ.trim().split("\n").flatMap(l => {
  const [grupo, glifo, resto] = l.split("|"); glifoGrupo[grupo] = glifo;
  return [...resto.matchAll(/(.+?)=(\d+(?:ta|pfg|gr))(?:;(\d+))?(?:,|$)/g)].map(([, n, p, por]) => equipo(n, P(p), grupo, { descripcion: NOTAS_EQUIPO[n] ?? "", porEspacio: Number(por) || 1, ...(["Objetos especiales", "Animales", "Vehículos", "Edificios"].includes(grupo) ? { pagina: 36 } : {}) }));
});
EQUIPO.push(...[["Pólvora y balas", 30, "bala", 20, 35], ["Flechas", 10, "flecha", 20, 34], ["Virotes", 10, "virote", 20, 34]].map(([n, p, m, por, pagina]) => equipo(n, p, "Munición", { municion: m, cantidad: 10, lote: 10, porEspacio: por, pagina })));
glifoGrupo["Munición"] = "bullets";

/** Botiquín medicinal (175-177), miscelánea mágica (178-180) y curiosidades (182), resumidos. nombre | tá o precio | glifo | efecto | cura */
const BOT = `
Agua avispa|7ta|drop|Los filos hacen +2 al daño durante 1d3 combates; luego vuelven a lo normal.|
Ajo de barba del Dr. Theodore|2ta|garlic|Hace crecer una barba poblada enseguida. Con dos dientes daría para una cuerda en un cuarto de hora.|
Esencia de Tokaj|25ta|wine-bottle|Recupera 3d6+3 PG y da +2 al daño en la batalla. O tres sorbos, cada uno como una botella de Tokaj normal.|3d6+3
Esencia vital del Dr. Kiesow|6ta|health-potion|Sube a 1 los PG negativos. Con Bravura, además recupera 1d6 puntos de característica.|
Gotas estomacales de Mariazell|6ta|drop|Para el estómago. Una botella entera permite repetir la salvación contra un veneno.|
Granada curativa|2ta|shiny-apple|Fruta que cura 1d3+1 PG en diez minutos.|1d3+1
Granada Púrpura de Salamanca|6ta|shiny-apple|Fruta que cura 1d3+3 PG. Muy rara fuera de su patria.|1d3+3
Huevo de basilisco|6ta|egg-clutch|Lanzado, explota por 2d6+. El hedor pide Bravura o una ronda sin moverse y -2 a las tiradas un cuarto de hora.|
Lino de gota|15pfg|bandage-roll|Venda con la que cualquiera puede hacer una prueba de Medicina. A quien ya sabe le da +2 a la tirada y a los PG sanados.|
Mandrágora|25ta|root-tip|Raíz peligrosa de sacar. Veneno terrible (Difícil, 3d6 PG / 4d6 PG y delirio) y alucinógeno. Se guarda a oscuras.|
Parche cloqueante|2gr|chicken|Quien se lo ponga cacarea y aletea como una gallina.|
Parche curador|4ta|sticking-plaster|Cura 1d6 PG más con un sueño reparador.|1d6
El parche de la dama|3ta|rose|Da atractivo y ardor, y se dice que evita los hijos.|
Parche de purificación|6ta|sticking-plaster|Permite repetir una salvación contra veneno o enfermedad.|
Petardo de papel|2pfg|firework-rocket|1d3 no letal si da a alguien; 1/6 de que arda. Sobre todo, asusta.|
Poción de amor|4ta|heart-bottle|Quien la bebe se enamora de la primera persona que vea, o de la dueña del pelo o las uñas añadidos.|
Polvo pulmonar del Dr. Gölis|8ta|lungs|En gran cantidad permite sobrevivir un día bajo el agua.|
Polvo somnífero|3ta|sleepy|En agua o comida: Bravura o sueño profundo.|
Pomeranz|1ta|orange|Naranja que cura 1d3 PG.|1d3
Rapé de tempestad|6ta|wind-slap|Un estornudo que derriba (Fuerza Difícil; a caballo, Normal). Más de una vez al día: Bravura o 3d6+6 de daño a quien lo usa.|
Sal bendita|5pfg|salt-shaker|Protege contra el mal. Con diez dosis, un hombre pío desvía un conjuro maligno con Tentación enfrentada. Un solo uso.|
La sustancia d'Alfieri|4ta|medicines|Tónico contra las consecuencias del exceso amoroso.|
Tinta invisible|1ta|quill-ink|Se lee al calentarla. La que se revela con una solución alcalina cuesta 55 tá.|
Ungüento de brujas|4ta|witch-flight|Los amigos del Diablo vuelan y toman forma de animales pequeños. A los demás los envenena (Normal, 1d6 PG / 1d6 PG); con la rima mal dicha, caen (Agilidad, 2d6).|
Vino Tokaj|8ta|wine-bottle|Recupera 1d6 PG y puede dar +1 al daño en la batalla.|1d6`;
const MAG = `
El amuleto del dolor negro|45ta|gem-necklace|Vuelve melancólico a quien lo lleva y le quita 1 PG permanente por semana hasta que alguien lo haga feliz.
Amuleto protector|75ta|gem-necklace|Una vez al día protege a la compañía de un tipo de enemigo (1d8): Bravura o huyen. Tras usarlo, 1/6 de quemarse; 1/3 a la segunda y seguro a la tercera. Tipos: 1 brujas, estudiantes y garaboncios; 2 bestias maravillosas; 3 espíritus y no muertos; 4 diablos; 5 paganos; 6 hadas; 7 bestias; 8 conjuros (Tentación enfrentada).
Botas de marcha|15ta|boots|Suenan como una guarnición entera en marcha.
Las cartas del tarot|33ta|card-pick|Una carta por aventura. Prueba Normal para cambiarla; Difícil para sacar dos y Heroica, tres. Perder la baraja: -2 a las tiradas hasta arrastrar a alguien a una calamidad.
Espejo encantado|120ta|mirror-mirror|Una vez por semana muestra, en enigmas, el pasado o lo que puede ocurrir.
El excelente abrigo de viaje|25ta|cloak|Cambia de aspecto a su capricho cada vez que se le da la vuelta. Acaba por romperse.
Girabellino|50ta|gears|Autómata que guía hacia un lugar, pero 2/3 de las veces solo va donde quiere. Ocupa 4 espacios.
Los impertinentes de inspección profunda|60ta|spectacles|Permiten ver y coger objetos muy lejanos. Sin aceite de amapola cada día (3 pfg) se quiebran.
El mantel maravilloso|30ta|table|Sirve un banquete para dos; para más, peor. La mitad de las veces lo saca de despensas cercanas.
Metrónomo|30ta|metronome|Ordena el turno de los combatientes a voluntad, con 2 puntos entre uno y otro. Si se abusa, el muelle salta.
Molinillo de pólvora|20ta|powder|Muele una docena de cartuchos o un cuerno de pólvora por semana. Repetir: 1/6, 1/3 y 1/2 de detonar por 3d6+.
La moneda de Mansfeld|35ta|coins|Al cuello, 1 punto menos de daño de armas. Detiene un crítico con 1/6, y entonces se parte.
El nido maravilloso|65ta|nest-eggs|Tejido en la ropa, da invisibilidad. Cada golpe tiene 1/6 de deshacerlo.
Pato mecánico|55ta|duck|Autómata (NV 1+2, CA 16). Cebado con munición la dispara: 3d6, con +0 al ataque.
La peluca mesmerística|60ta|hair-strands|Mueve pequeños metales (Tentación), aparta armas (-2 a golpear cerca) y una vez al día da una orden (Tentación enfrentada; si el objetivo resiste, puede costar la consciencia).
Semillas encantadas|30ta|plant-seed|2d6 en una bolsa. Plantadas y regadas, dan maravillas botánicas, o cosas horribles si están podridas.
Spiritus familiaris|60ta|bottled-shadow|Sabe mucho y una vez por aventura da +2 a una salvación o iniciativa. Quien muera sin haberlo entregado va al Infierno.
La terrible cítara|45ta|lyre|Quien la oiga: Bravura o huye; y aunque salve, -2 a todas las tiradas. Solo para músicos hábiles.
El topo de hierro|50ta|mole|Máquina excavadora (NV 2+3, CA 19, mordisco +5, 1d10+3). Si cava demasiado, duerme 1d12 semanas.
Varas de zahorí|35ta|wood-stick|Con Astrología: si hay algo importante en un hexágono y su dirección; Difícil, distancia y lugar; Heroica, su naturaleza. Descansan 1d3 días.
Varita de polimorfización|25ta|crystal-wand|25 tá por carga, 1d12+1 cargas. Bravura o bestia inofensiva hasta el alba. Con dos cargas, para siempre salvo obra piadosa.
Vela de cadáver|24ta|candle-flame|Dedo de un ladrón ahorcado: 1d3+1 veces abre cerraduras con la habilidad del ahorcado.
Zapatos de pisar fuerte|45ta|boot-stomp|Un pisotón derriba (Equilibrio); dos, 3d6 (Bravura ½); tres, tiran chozas. Siete veces, y luego hay que bailar con el Diablo.
El busto grotesco|300ta|stone-bust|Curiosidad. Responde preguntas, pero predice un destino terrible a uno de los presentes.
El corazón de relojería|300ta|clockwork|Curiosidad. Implantado antes de siete días (Medicina Difícil), devuelve a la vida con características 10, Virtud 10 y sin ganar experiencia.
El grial espectral|666ta|chalice-drops|Curiosidad. Cuesta 6 de Virtud. Los condenados lo obedecen y da cada día un conjuro de estudiante al azar por nivel, a cambio de una condena implacable.
El jugador de ajedrez|350ta|chess-king|Curiosidad. Autómata sabio que también espía y mata (NV 5+3). Si asesina, 1/3 de que siga por su cuenta.
El libro negro|400ta|evil-book|Curiosidad. Quien escribe su nombre y su muerte burla a la Muerte: se alza en siete días y otro la sufre.
La piedra filosofal|300ta|stone-block|Curiosidad. Convierte plata en 300 monedas de oro, o rejuvenece 15 años y cura todo.`;
const lineas = (t, grupo, pag) => t.trim().split("\n").map(l => { const [n, p, glifo, descripcion, cura = ""] = l.split("|"); return { glifo, d: equipo(n, P(p), grupo, { descripcion, cura, pagina: pag(n), ...(n === "Girabellino" ? { espacios: 4 } : {}) }) }; });
const orden = l => n => l.findIndex(x => n === x);
const bot = lineas(BOT, "Botiquín medicinal", () => 176), mag = lineas(MAG, "Miscelánea mágica", () => 179);
const pagMag = i => (i < 3 ? 178 : i < 12 ? 179 : i < 23 ? 180 : 182), pagBot = i => (i < 2 ? 175 : i < 18 ? 176 : 177);
bot.forEach((x, i) => { x.d.system.pagina = pagBot(i); }); mag.forEach((x, i) => { x.d.system.pagina = pagMag(i); if (i >= 23) x.d.system.grupo = "Gabinete de curiosidades"; });
export const BOTIQUIN = bot.map(x => x.d), MISCELANEA = mag.map(x => x.d);
export const ARMAS_MAGICAS = [
  ...[1, 2, 3].map(n => ({ name: `Coraza mágica +${n}`, type: "armadura", img: icono("prot-coraza"), system: { precio: 1500 + n * 7500, ca: 5, magia: n, pagina: 177, descripcion: `Suma +${n} a la CA y a las salvaciones de Bravura. Cuesta ${n * 75} tá más la armadura.` } })),
  { name: "Espada mágica +1", type: "arma", img: icono("arma-espada-larga-de-caballero-bastarda-kriegsmesser"), system: { ...ARMAS.find(a => a.name.startsWith("Espada larga")).system, precio: 10500, magia: 1, pagina: 177, descripcion: "+1 a la tirada, al ataque base (con lo que puede dar un segundo golpe) y al daño. Cuesta 100 tá más el arma." } },
  { name: "Camisa protectora", type: "armadura", img: icono("prot-camisa-protectora"), system: { precio: 10000, ca: 6, pagina: 179, descripcion: "Lino bordado que protege como un arnés de placas, sin sus inconvenientes." } }
];
export const GLIFO_EQUIPO = { ...Object.fromEntries(EQUIPO.map(e => [e.name, glifoGrupo[e.system.grupo]])), ...Object.fromEntries([...bot, ...mag].map(x => [x.d.name, x.glifo])),
  "Biblia": "holy-symbol", "Baraja de cartas": "card-random", "Antorcha": "torch", "Rosario": "prayer-beads", "Cuerda, 15 m": "rope-coil", "Mochila": "backpack", "Morral": "knapsack", "Ración de viaje, 1 día": "sliced-bread", "Bota de vino": "waterskin", "Botella de cristal": "square-bottle", "Libro normal": "book-cover", "Libro pequeño": "book-cover", "Libro, códice": "spell-book", "Linterna simple": "lantern-flame", "Linterna de ladrón": "lantern-flame", "Dados, par": "dice-twenty-faces-twenty", "Instrumento musical": "lyre", "Pala": "spade", "Palanca": "crowbar", "Pipa y tabaco": "smoking-pipe", "Reloj de bolsillo": "pocket-watch", "Vela": "candle-light", "Llaves falsas": "lockpicks", "Telescopio": "spyglass", "Salvoconducto de viaje": "wax-seal", "Agua bendita": "holy-water", "Saco": "swap-bag", "Tienda": "camping-tent", "Bolsa de medicinas": "medical-pack-alt", "Pluma y tinta": "quill-ink", "Indulgencia": "tied-scroll", "Espejo": "mirror-mirror", "Incienso": "incense", "Cuerno de pólvora": "powder" };

export const itemHabilidad = (h, x = {}) => ({ name: x.foco ? `${h.nombre} (${x.foco})` : h.nombre, type: "habilidad", img: icono(`hab-${slug(h.nombre)}`), system: { clave: h.nombre, car: h.car, texto: h.texto, pagina: 27, ...x } });
export const itemAptitud = (clave, a) => ({ name: a.label, type: "aptitud", img: icono(`apt-${clave}`), system: { clave, texto: a.texto, pagina: 22 } });
/** Estados que crean conjuros y reglas. */
export const ESTADOS_ITEM = {
  bendicion: ["Bendición", { todo: 1 }, "El siguiente apuro", "holy-symbol", "+1 a todas las pruebas. En batalla, cámbialo por +2 al daño.", 66], amargo: ["Alimento amargo", {}, "Un día por nivel", "poison-bottle", "+2 a las salvaciones contra venenos: súmalo en el diálogo.", 65],
  armaduraVirtud: ["Armadura de la Virtud", {}, "Un cuarto de hora", "angel-wings", "La CA y las salvaciones salen de la Virtud.", 66], cimiento: ["Sostenido por la Virtud", { ca: 3 }, "Un cuarto de hora", "angel-wings", "+3 a la CA para los de alta Virtud.", 69], peonza: ["Peonza", { ca: 4 }, "Tres rondas", "spinning-top", "+4 a la CA, o +2 a Agilidad a elegir.", 70],
  deusVult: ["Deus vult", { ataque: 1, dano: 1, ca: 1 }, "2 rondas y una más por nivel", "templar-shield", "+2 con Virtud alta y +3 con 21.", 71], escudoFausto: ["Escudo del Dr. Fausto", { ca: 4 }, "Siete golpes o siete horas", "skull-shield", "+4 a la CA. Cuenta los golpes: desaparece tras siete.", 72],
  hercules: ["Fuerza de Hércules", {}, "Media hora", "strong-man", "Fuerza 18.", 74, { fue: 18 }], heroismo: ["Heroísmo", {}, "Media hora", "laurel-crown", "18 en todas las características.", 75, { fue: 18, des: 18, con: 18, int: 18, sab: 18, car: 18 }], rectitud: ["Rectitud del inocente", {}, "Un día", "scales", "Carisma 18 para defender a un acusado.", 83, { car: 18 }],
  invisible: ["Invisible", {}, "De media a una hora", "invisible", "Termina si resulta herido.", 76], pentaculo: ["Maldición del pentáculo", { todo: -4 }, "Hasta aplastar el sigilo", "pentacle", "-4 a todas las tiradas.", 78], borbala: ["Tarde reposada", { ca: 2 }, "Unas tres horas", "bubble-field", "Solo lo atraviesan flechas y balas, con +2 a la CA.", 85], hedor: ["Hedor infernal", { todo: -2 }, "Un cuarto de hora", "gas-mask", "-2 a todas las tiradas.", 86],
  licor: ["Licor cosaco", {}, "Hasta el final de la escena", "square-bottle", "+2 a Bravura.", 19, null, { bravura: 2 }], vodka: ["Vodka o champán cosaco", {}, "Hasta el final de la escena", "square-bottle", "+3 a Bravura.", 19, null, { bravura: 3 }], resaca: ["Brebaje cosaco", { ataque: -2 }, "Rondas posteriores", "drink-me", "-2 al ataque y a las pruebas de Destreza.", 19],
  hambre: ["Hambre y sed", { todo: -2 }, "Hasta comer", "stomach", "-2 a todas las pruebas.", 111], fiebre: ["Enfermedad febril", { todo: -2 }, "Hasta curarse", "virus", "-2 a todas las pruebas. Solo se cura con oración o medicina.", 111], fiebreEstrige: ["Fiebres de estrige", { todo: -2 }, "1d3 semanas", "vampire-cape", "-2 a todas las tiradas. Sin cura, mata.", 156], sombra: ["Sombra del nachzehrer", { todo: -3 }, "1d3 semanas", "shadow-follower", "-3 a las tiradas.", 163], frio: ["Miedo gélido", { todo: -1 }, "La escena", "ghost", "-1 acumulativo por cada toque de aparición. Con -3, Bravura o huye.", 150]
};
export const itemEstado = k => { const [name, mods, duracion, , texto, pagina, fija, salva] = ESTADOS_ITEM[k]; return { name, type: "estado", img: icono(`est-${slug(name)}`), system: { clave: k, mods, duracion, texto, pagina, fija: fija ?? {}, salva: salva ?? {} } }; };
