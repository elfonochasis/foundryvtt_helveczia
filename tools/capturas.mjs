// Pinta las plantillas reales con datos de los compendios y hace las capturas de docs/capturas/.
// Uso: node tools/capturas.mjs [carpeta]   (Playwright con Chromium; rutas opcionales en PLAYWRIGHT, CHROMIUM y FA (Font Awesome))
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { cargar, director, jugador, pintar, pulsar, sim } from "../tests/simulador.mjs";
import { PACKS, documentos } from "./contenido.mjs";

const raiz = path.resolve(new URL("..", import.meta.url).pathname);
const salida = path.resolve(process.argv[2] ?? `${raiz}/docs/capturas`);
fs.mkdirSync(salida, { recursive: true });
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)("playwright");
const B = await cargar();
const todo = PACKS.flatMap(documentos);
const de = (n, tipo) => { const { _id, _key, folder, ownership, effects, ...d } = structuredClone(todo.find(x => x.name === n && (!tipo || x.type === tipo)) ?? (() => { throw new Error(n); })()); return d; };

// Lo que el CSS de Foundry aplica a formularios y ventanas, para ver que las hojas aguantan.
const nucleo = `@layer core { *{box-sizing:border-box} body{margin:0;background:#3b3d40;font:14px Signika,sans-serif;color:#eee}
 button{display:flex;align-items:center;justify-content:center;gap:4px;height:32px;width:100%;padding:0 8px;background:#333;color:#eee;border:1px solid #777;border-radius:4px;font-size:14px;line-height:1}
 input[type=text],input[type=number],select{height:32px;width:100%;padding:0 8px;background:rgba(0,0,0,.2);color:#eee;border:1px solid #777;border-radius:4px}
 h1,h2,h3{margin:0 0 .5rem;font-weight:bold;border-bottom:1px solid #999} ul,ol{margin:.5em 0;padding-left:20px} li{margin-bottom:.5em} p{margin:.5em 0} img{border:1px solid #000;max-width:100%} table{border:1px solid #888;background:rgba(0,0,0,.1);width:100%;margin:.5rem 0} tr:nth-child(even){background:rgba(0,0,0,.1)} fieldset{border:1px solid #999;border-radius:4px;padding:8px}
 .application{display:flex;flex-direction:column;position:relative;border-radius:6px} .window-header{display:flex;align-items:center;height:36px;padding:0 8px;flex:none} .window-title{flex:1} .window-content{flex:1;display:flex;flex-direction:column;padding:16px;overflow:hidden;min-height:0} .form-footer{display:flex} prose-mirror{display:block}
 .chat{width:300px;display:grid;gap:10px;align-content:start} .chat-message{background:#e2ded1;color:#222;padding:8px;border-radius:4px;font-size:14px} }`;
const css = `<link rel="stylesheet" href="/styles/helveczia.css"><link rel="stylesheet" href="/fa/css/all.min.css">`;
const url = h => h.replaceAll("systems/helveczia-es/", "/");
const ventana = (clases, titulo, cuerpo, w, h) => `<div class="application helveczia ${clases}" style="width:${w}px;${h ? `height:${h}px` : ""}"><header class="window-header"><h4 class="window-title" style="margin:0">${titulo}</h4><button class="header-control" style="width:24px"><i class="fa-solid fa-xmark"></i></button></header><section class="window-content">${cuerpo}</section></div>`;
const parte = h => `<div data-application-part="hoja">${h}</div>`;
const dialogo = (o, w = 440) => ventana("dialog hz-dialogo", o.window.title, `<form class="dialog-form"><div class="dialog-content standard-form">${o.content}</div><footer class="form-footer">${o.buttons.map(b => `<button type="button"><i class="${b.icon ?? ""}"></i><span>${b.label}</span></button>`).join("")}</footer></form>`, w);
const servidor = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const f = u.startsWith("/fa/") ? path.join(process.env.FA ?? raiz, u.slice(3)) : u.startsWith("/_") ? salida + u : raiz + u;
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": { ".css": "text/css", ".svg": "image/svg+xml", ".html": "text/html", ".webp": "image/webp", ".woff2": "font/woff2" }[path.extname(f)] ?? "application/octet-stream" });
  r.end(fs.readFileSync(f));
}).listen(0);
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
async function foto(nombre, html, ancho, alto, antes) {
  const p = await nav.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1.5 });
  const f = `${salida}/_${nombre}.html`;
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${nucleo}</style>${css}<body>${url(html)}`);
  await p.goto(`http://127.0.0.1:${servidor.address().port}/_${nombre}.html`);
  await p.waitForTimeout(400);
  await antes?.(p);
  const malos = await p.evaluate(() => {
    const fuera = [...document.querySelectorAll(".helveczia *, .hz-chat *")].filter(e => e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== "inline" && !e.matches("select, .hz-paisaje, .hz-hitos li, .hz-lamina, .hz-titulo, .hz-pliego")).map(e => `${e.tagName}.${e.className}: ${String(e.value || e.textContent).trim().slice(0, 40)}`);
    const chicos = [...document.querySelectorAll(".helveczia *, .hz-chat *")].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => `letra pequeña: ${e.textContent.trim().slice(0, 20)}`);
    return [...fuera, ...chicos];
  });
  if (malos.length) console.log(nombre, "→", [...new Set(malos)].slice(0, 8));
  await p.screenshot({ path: `${salida}/${nombre}.jpg`, type: "jpeg", quality: 84, fullPage: true });
  await p.close(); fs.unlinkSync(f);
}

/* Personajes */
const crear = (name, clase, nivel, cars, x, items) => { const a = new B.HZActor({ name, type: "personaje", img: B.icono(`clase-${clase}`), items, system: { niveles: { [clase]: nivel }, caracteristicas: Object.fromEntries(["fue", "des", "con", "int", "sab", "car"].map((k, i) => [k, { value: cars[i] }])), creacion: false, ...x } }); a.dueno = jugador; return a; };
const con = (n, system, tipo) => { const d = de(n, tipo); return { ...d, system: { ...d.system, ...system } }; };
const hab = (...l) => l.map(n => de(n, "habilidad"));
const anselm = crear("Anselm von Rauhenstein", "vagabundo", 3, [11, 17, 12, 13, 9, 15], { pueblo: "aleman", virtud: 6, px: 7400, oficio: "relojero", pg: { value: 14, dados: 17 }, monedas: { ta: 13, pfg: 8, gr: 5 }, diablo: [{ id: "hoja-9", vista: false }, { id: "bellota-ober", vista: false }], pecados: [{ texto: "Dar de comer al hambriento", puntos: 1 }, { texto: "Robar", puntos: -1 }], aventura: { suerte: 1, suerteMax: 2 }, aspecto: "Cicatriz en la mejilla y sombrero de pluma verde." },
  [de("Espada corta (ropera, pequeña, spadroon)"), con("Pistola", { cargada: false }), con("Daga", { lugar: "guardado" }), de("Chaleco, dolmán, abrigo o casaca"), de("Rodela"), B.itemAptitud("furtivo", B.APTITUDES_VAGABUNDO.furtivo), B.itemAptitud("suerte", B.APTITUDES_VAGABUNDO.suerte), ...hab("Abrir cerraduras", "Disfraz", "Juego", "Notar", "Sigilo", "Artesanía (Relojero)"), de("Pólvora y balas"), de("Baraja de cartas"), de("Llaves falsas"), de("Cuerda, 15 m"), con("Antorcha", { cantidad: 4 }), de("Vino Tokaj"), de("Ropa de viaje"), con("Caballo", { lugar: "montura" }), B.itemEstado("bendicion")]);
const hoja = async (a, ed) => { const h = new B.HojaPersonaje(a); h._edicion = !!ed; return parte(pintar("templates/personaje.hbs", await h._prepareContext({}))); };
const baja = n => p => p.evaluate(y => { document.querySelector(".hz-pagina").scrollTop = y; }, n);
const deE = (c, n, i = 0) => todo.filter(d => d.type === "conjuro" && d.system.clase === c && d.system.nivel === n)[i].name;
game.user = jugador;
await foto("hoja", ventana("hz-hoja hz-personaje", anselm.name, await hoja(anselm), 940, 900), 940, 900);
await foto("hoja-abajo", ventana("hz-hoja hz-personaje", anselm.name, await hoja(anselm), 940, 900), 940, 900, baja(860));
await foto("hoja-final", ventana("hz-hoja hz-personaje", anselm.name, await hoja(anselm), 940, 900), 940, 900, baja(1700));
const agnes = crear("Hermana Agnes", "clerigo", 4, [9, 10, 13, 12, 18, 14], { pueblo: "frances", virtud: 18, px: 13100, pg: { value: 24, dados: 20 }, monedas: { ta: 6, pfg: 3, gr: 0 }, sanar: { 1: 1, 2: 0, 3: 0 } }, [de("Cayado pesado, con hierro"), con(deE("clerigo", 1), { memorizado: 1 }), con(deE("clerigo", 1, 3), { memorizado: 1 }), con(deE("clerigo", 2), { memorizado: 1 }), con(deE("clerigo", 2, 4), { extra: true }), con(deE("clerigo", 1, 5), {}), ...hab("Medicina", "Notar", "Ciencia (Teología)"), de("Biblia"), de("Rosario")]);
await foto("hoja-clerigo", ventana("hz-hoja hz-personaje", agnes.name, await hoja(agnes), 940, 900), 940, 900, baja(560));
await foto("hoja-virtuosa", ventana("hz-hoja hz-personaje", agnes.name, await hoja(agnes), 940, 620), 940, 620);
await foto("hoja-edicion", ventana("hz-hoja hz-personaje", anselm.name, await hoja(anselm, true), 940, 900), 940, 900, baja(1700));
await foto("media", ventana("hz-hoja hz-personaje", anselm.name, await hoja(anselm), 700, 900), 700, 900);
await foto("estrecha", ventana("hz-hoja hz-personaje", anselm.name, await hoja(anselm), 460, 900), 460, 900, baja(200));

/* Creación */
const c = new B.Creacion(new B.HZActor({ name: "Nuevo personaje", type: "personaje" })); await c.tirarTodo(); c.e.nombre = "Lisbeth Zumbrunn"; c.e.habs = ["Notar"];
const creacion = async () => ventana("hz-hoja hz-creacion", "Nuevo personaje", parte(pintar("templates/creacion.hbs", await c._prepareContext())), 780, 880);
await foto("creacion", await creacion(), 780, 880); await foto("creacion-abajo", await creacion(), 780, 880, baja(900));

/* Monstruos y objetos */
game.user = director;
const cri = async (n, ed) => { const a = new B.HZActor(de(n)), h = new B.HojaPnj(a); h._edicion = !!ed; return parte(pintar("templates/pnj.hbs", await h._prepareContext({}))); };
const obj = async n => parte(pintar("templates/objeto.hbs", await new B.HojaObjeto(new B.HZItem(de(n)))._prepareContext({})));
await foto("bestiario", `<div style="display:flex;gap:16px;align-items:start">${ventana("hz-hoja hz-pnj", "Krampus", await cri("Krampus"), 560, 860)}${ventana("hz-hoja hz-objeto", "Espada", await obj("Espada a dos manos (zweihänder, espadón)"), 520, 860)}</div>`, 1096, 860);
await foto("pnj-edicion", ventana("hz-hoja hz-pnj", "Mosquetero", await cri("Mosquetero", true), 560, 760), 560, 760);
await foto("conjuro", ventana("hz-hoja hz-objeto", "Conjuro", await obj("Bola de fuego"), 520, 620), 520, 620);

/* Chat */
const krampus = new B.HZActor(de("Krampus"));
const blanco = a => { for (const u of [director, jugador]) { u.targets.clear(); if (a) u.targets.add({ actor: a, name: a.name }); } };
const M = (n = 1) => game.messages.contents.at(-n), R0 = { rapido: true };
game.user = jugador; jugador.character = anselm; const arma = anselm.items.contents;
sim.dados.push(8); await B.tirar(anselm, "habilidad", "Sigilo", R0); const exito = M();
blanco(krampus); sim.dados.push(18, 14, 5); await B.atacar(anselm, arma[0], R0); const golpe = M(2);
blanco(null); sim.dados.push(1); await B.tirar(anselm, "salvacion", "tentacion", R0); const pifia = M();
sim.respuestas.push({ n: "2" }); await B.pedirAyuda(anselm); const diablo = M(2);
const mago = crear("Mago", "estudiante", 5, [9, 12, 10, 16, 10, 10], { virtud: 9, pg: { value: 9, dados: 20 } }, [con("Bola de fuego", { memorizado: 1, usos: 2 })]); await B.lanzar(mago, mago.items.contents[0], R0); const conj = game.messages.contents.findLast(m => m._source.content.includes("tarjeta-conjuro"));
game.user = director; await B.Almanaque.DEFAULT_OPTIONS.actions.encuentro.call({ e: { lugar: "espesura" } }); const enc = M();
const msg = m => { const li = document.createElement("li"); li.innerHTML = m._source.content; for (const b of li.querySelectorAll("[data-para=dj]")) b.remove(); return `<li class="chat-message hz-chat" style="list-style:none"><div class="message-content">${li.innerHTML}</div></li>`; };
await foto("chat", `<div style="display:flex;gap:18px;padding:16px;align-items:start">${[[exito, golpe], [pifia, diablo, enc], [conj]].map(l => `<ol class="chat" style="padding:0;margin:0">${l.map(msg).join("")}</ol>`).join("")}</div>`, 970, 640);

/* Diálogos */
sim.dialogos.length = 0; blanco(krampus); await B.recargar(anselm, arma[1]); game.user = director;
await B.atacar(anselm, arma[1]); await B.tirar(anselm, "salvacion", "agilidad"); await B.pedirAyuda(anselm); await B.virtud(anselm, "pecado");
const [d1, d2, d3, d4] = sim.dialogos;
await foto("dialogos", `<div style="display:flex;gap:18px;padding:16px;align-items:start">${dialogo(d1, 460)}<div style="display:grid;gap:18px">${dialogo(d2)}${dialogo(d4)}</div>${dialogo(d3)}</div>`, 1410, 720);

/* Almanaque */
for (const a of [anselm, agnes, mago]) a.dueno = jugador;
await foto("almanaque", ventana("hz-hoja hz-almanaque", "Almanaque del director", parte(pintar("templates/almanaque.hbs", await new B.Almanaque()._prepareContext())), 580, 900), 580, 900);
await nav.close(); servidor.close();
