# Instalación y primeros pasos

En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_helveczia/releases/latest/download/system.json
```

Cada commit en `main` publica una versión nueva y Foundry avisa de la actualización.

## Compatibilidad

Foundry VTT 13 a 14.

## Primeros pasos

1. Crea un mundo nuevo y elige **Helvéczia** como sistema.
2. Al entrar, el sistema muestra un aviso sobre los derechos del juego y los manuales. Puedes marcar «No volver a mostrar».
3. Crea los personajes desde la pestaña **Actores**. Tipos disponibles: Personaje, Monstruo o PNJ.
4. Los objetos del juego se crean en la pestaña **Objetos** (Habilidad, Aptitud, Conjuro, Arma, Armadura, Equipo, Estado) o se arrastran desde los compendios.


## Pasar un mundo del identificador antiguo

El sistema se llamaba `helveczia` por dentro. En el catálogo de Foundry hay otro sistema, de otro autor, con ese mismo identificador, y «Actualizar todo» podía instalarlo encima. Desde esta versión el identificador es `helveczia-es`.

1. Haz una copia de seguridad del mundo.
2. Instala esta versión con su manifiesto. Convive con la otra sin problema.
3. Con Foundry cerrado, abre `Data/worlds/<tu-mundo>/world.json` y cambia **todas** las apariciones de `"helveczia"` por `"helveczia-es"` (el sistema y, si los hay, los compendios del mundo).
4. Abre el mundo como DJ y acepta la mudanza: pasa rutas, enlaces, datos y ajustes del mundo, y recarga.

Si algo falla se puede repetir desde la consola con `game.helveczia.mudar()`. Las preferencias personales de cada jugador vuelven a su valor inicial.
