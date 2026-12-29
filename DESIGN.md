# Dirección visual

**El objeto.** El propio manual. La ventana es la cubierta (azul noche y amarillo) y el contenido, una de sus páginas: tinta negra sobre blanco, orla de xilografía, títulos `~ Combate ~` y grabados de la época.

**La pieza protagonista.** La regla de la Virtud: el demonio de Callot a la izquierda, su iglesia a la derecha y su compañía de jinetes sobre la cifra, del 1 al 21. Al cambiar, cabalgan. La acompaña la lámina de la clase.

| Uso | Valor |
|---|---|
| Página y tinta | `#fff` y `#111` |
| Cubierta y botón principal | `#151d2e` con texto `#fbc707` |
| Al señalar, activo y foco | `#fbc707` |
| Fallo, aviso, sobrecarga | `#a80f22` |

**Tipos.** Besley Condensed Bold para títulos, etiquetas y cifras; IM Fell DW Pica para leer. Las cifras dentro del texto son de Besley Condensed: en la Fell el 1 parece una I y el 0, una o. Ningún texto baja de 12 px.

**Composición.** Cabecera y Virtud a todo el ancho; debajo, la lámina con PG y CA fija a la izquierda y el resto en una columna. Las casillas siguen la hoja oficial: total = [ base ] + [ bonif. ]. Por debajo de 760 px la lámina se tumba y por debajo de 560 px todo va a una columna.

**Reglas.**
- Filetes negros de 1 px, esquinas rectas, sin sombras ni grises de relleno. Las barras son tramas de líneas.
- Las órdenes menores van entre corchetes: `[ Compendio ]`. Un solo botón azul por zona.
- Iconos de una sola familia: negro en cartela blanca; monstruos, al revés.
- La inicial grabada, una por ficha y solo si el texto empieza por letra.
- El movimiento se reserva para la compañía y las barras, y se apaga con «reducir movimiento».
- Del manual se toma la estructura, no el arte: los grabados son piezas de museo en CC0 y la orla está dibujada para el sistema (`tools/grabados.py`).
