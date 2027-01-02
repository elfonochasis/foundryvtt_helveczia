[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# Helvéczia para Foundry VTT

> **No oficial.** Sistema hecho por un aficionado, sin relación con la editorial. *Helvéczia* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas los manuales originales. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_helveczia?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_helveczia/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_helveczia/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_helveczia/releases)

Sistema no oficial para jugar a *Helvéczia*, el juego de rol de fantasía picaresca de Gabor Lux, en **Foundry VTT v14**, compatible con v13. Interfaz en español, según la edición de Outremer. Hace falta el manual.

![Hoja de personaje](docs/capturas/hoja.jpg)

## Instalación

En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_helveczia/releases/latest/download/system.json
```

Cada commit en `main` publica una versión nueva y Foundry avisa de la actualización.

La [wiki](https://github.com/elfonochasis/foundryvtt_helveczia/wiki) explica cómo se usa el sistema en Foundry: la hoja, las tiradas, las herramientas del director y los ajustes.

## Pasar un mundo del identificador antiguo

El sistema se llamaba `helveczia` por dentro. En el catálogo de Foundry hay otro sistema, de otro autor, con ese mismo identificador, y «Actualizar todo» podía instalarlo encima. Desde esta versión el identificador es `helveczia-es`.

1. Haz una copia de seguridad del mundo.
2. Instala esta versión con su manifiesto. Convive con la otra sin problema.
3. Con Foundry cerrado, abre `Data/worlds/<tu-mundo>/world.json` y cambia **todas** las apariciones de `"helveczia"` por `"helveczia-es"` (el sistema y, si los hay, los compendios del mundo).
4. Abre el mundo como DJ y acepta la mudanza: pasa rutas, enlaces, datos y ajustes del mundo, y recarga.

Si algo falla se puede repetir desde la consola con `game.helveczia.mudar()`. Las preferencias personales de cada jugador vuelven a su valor inicial.

## La hoja

Una página del manual, en tinta negra sobre blanco y con su orla de xilografía, dentro de una ventana azul noche como la cubierta. Las casillas siguen la hoja oficial: total = [ base ] + [ bonificador ]. La lámina de la clase, los PG y la CA quedan siempre a la vista. En la regla de la Virtud, del 1 al 21, la compañía cabalga entre el Diablo y la iglesia con cada pecado y cada buena obra. Las decisiones están en [`DESIGN.md`](DESIGN.md).

- **Clic** en una característica, salvación, habilidad, arma o conjuro para tirar. **Mayús+clic** tira sin diálogo.
- **PG, monedas y PX:** escribe `-5` para restar, `+5` para sumar o un número para fijarlos.
- Al pasar el ratón por la CA, una salvación o una habilidad se ve **de dónde sale cada punto**.
- **Comprar:** desde un objeto del compendio, paga su precio y lo guarda. Los servicios y edificios solo se pagan.
- **Arrastra** armas, habilidades, conjuros y objetos a la barra de macros.

![Creación](docs/capturas/creacion.jpg)

El **asistente de creación** tira características, Virtud, PG, dinero, oficios y conjuros, deja elegir lo que el manual deja elegir (clase, pueblo, fe, especialización, habilidades y armas) y monta la hoja.

## En la mesa

![Tarjetas de chat](docs/capturas/chat.jpg)

- **Pruebas:** dificultades, enfrentadas por 5 con botón para responder, habilidades sin entrenar, suerte del viajero antes o después de tirar y los rasgos de cada pueblo.
- **Combate:** críticos con confirmación y muerte instantánea, armas de fuego que explotan, fallan, gastan munición y piden recarga, ataque furtivo, segundo ataque, especializaciones de guerrero, pruebas de combate y estados de situación. El daño a monstruos y PNJ se aplica solo y se puede deshacer. El daño no letal se lleva aparte y se cura con unas horas de descanso.
- **Venenos:** el ataque de una criatura venenosa añade el botón de la salvación, y después el del efecto secundario.
- **Efectos por rondas:** los que tienen duración bajan solos y se quitan al acabar.
- **Magia:** espacios de memoria, conjuros extra, componentes, riesgo de fallar con Tentación, sanación y exorcismo de los clérigos, y límites por Virtud. Recuerda la última preparación, y el director anota el pecado de usar conjuros de estudiante con un botón.
- **Virtud:** obras, pecados y sacramentos de católicos, calvinistas y judíos.
- **La Biblia del Diablo:** las 32 cartas de la baraja, que solo ve el director; ayudas, trampas y la deuda en la encrucijada. Y la Santa Biblia, con sus usos por aventura.
- **Descanso y nivel:** recuperación diaria, subida de nivel y multiclase, con botones en el chat para elegir lo que toca en cada nivel.

![Diálogos](docs/capturas/dialogos.jpg)

## Almanaque del director

En los controles de token: estado de la compañía, peticiones de tirada, descanso de todos a la vez, reparto de experiencia, encuentros por terreno, clima, noches al raso, hexágonos, persecuciones, caídas, tesoros, trampas, venenos y nombres de tres naciones.

![Conjuros](docs/capturas/hoja-clerigo.jpg)
![Bestiario y objetos](docs/capturas/bestiario.jpg)

## Compendios

120 conjuros; habilidades, artesanías, ciencias y especializaciones; 201 armas, armaduras y objetos; 59 remedios, objetos mágicos y curiosidades; 100 monstruos y 43 personajes no jugadores; efectos y dolencias; tablas de encuentros, clima y tesoro; y una pantalla del director. Cada entrada indica su página. Los efectos están resumidos: el texto completo está en el manual.

## Textos, tablas y aventura de tu manual

El sistema no reparte la prosa del manual, sus tablas literarias, sus ilustraciones ni su aventura. Si tienes el PDF, en **Configurar ajustes → Helvéczia → Importar de tu manual** se sacan de él, en tu ordenador:

- el texto íntegro de conjuros, monstruos y objetos, que aparece en su ficha;
- diez tablas: la ociosidad, el tarot, posesiones, libros, aldeas, costumbres, la diligencia y las espesuras;
- «Los siete bribones», como diario, y si quieres el manual entero.

## Cómo resuelve el sistema lo que el manual deja abierto

- **Virtud:** baja de 1 a 7, media de 8 a 14 y alta de 15 a 21.
- **Críticos:** el dado tiene que caer en el rango del arma y acertar; una confirmación con 20 natural pide una tercera tirada para la muerte instantánea.
- **Encuentros en caminos:** la tabla pone «7-6» en Bestias salvajes; se lee 1-6.
- **Caracol gigante:** pone «2d44+3»; se lee 2d4+3.
- **Falsificar:** la lista dice DES y la descripción, INT; se usa INT.
- **Caballo pesado de guerra:** se deja en 12 pfg, como está impreso.
- **Caballo ligero de guerra:** 3+1 en el catálogo y 3+2 en la página 49; se usa el catálogo.
- **Waldgeist:** se respeta el «+2 a las salvaciones» contra el fuego, aunque parece una debilidad.
- **Aguacero malsano** no figura en la lista de conjuros: está en el compendio, pero no sale al azar en la creación.
- **Variantes sin estadísticas completas** (san bernardo, komondor, polilla lunar, topo de hierro, pato mecánico...): los valores que faltan salen de la regla de la página 147.
- **Monstruos sin perfil** (curiosum, fantasma, bruja, garaboncio, paria y algunas plantas) no tienen CA ni ataques: el manual los deja en manos del director.
- **Maestro de armas:** el manual pone tres ejemplos de tipos de arma; el reparto de las demás es del sistema.

## Traducir

Todo el texto del sistema está en `lang/es.json`. Para traducirlo, copia ese archivo como `lang/xx.json` (con el código del idioma), traduce los textos sin tocar las claves ni lo que va entre llaves, como `{nombre}`, y añádelo a `languages` en `system.json`. Los pasos y detalles están en la [wiki](https://github.com/elfonochasis/foundryvtt_helveczia/wiki/Traducir). Las traducciones son bienvenidas como *pull request*.

## Soporte y otros sistemas

En **Configurar ajustes → Helvéczia → Soporte y otros sistemas**, o en la sección **Soporte y comunidad** de la barra lateral:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/foundryvtt_helveczia/issues) o un correo con el diagnóstico ya relleno.
- **Más sistemas y módulos:** el catálogo del [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt).
- **Apoyar el proyecto** en [Ko-fi](https://ko-fi.com/elfonochasis).

## Desarrollo

- `npm install`, `npm run packs` y enlaza la carpeta como `Data/systems/helveczia-es`.
- Los datos de reglas están en `module/config.mjs` y `module/objetos.mjs`; conjuros y bestiario, en `tools/`. De ahí salen los compendios.
- `npm run check && npm test` comprueba los ficheros y juega una partida sobre un Foundry simulado. La acción de release no publica si algo falla.
- `npm run iconos`, `tools/grabados.py` y `tools/capturas.mjs` regeneran iconos y naipes, grabados y capturas.

## Licencias

Código bajo MIT. *Helvéczia* © Gabor Lux y sus editores. Iconos de game-icons.net (CC BY 3.0), grabados en dominio público y tipografías libres: ver [`assets/CREDITOS.md`](assets/CREDITOS.md) y [`LICENSE.txt`](LICENSE.txt).
