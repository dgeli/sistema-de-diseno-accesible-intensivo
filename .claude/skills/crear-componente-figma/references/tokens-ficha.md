# Tokens de la ficha

Qué variable o estilo usa cada pieza. Las fichas 03–05 se hicieron con valores en crudo; esta tabla da el equivalente en tokens (entre paréntesis, el valor antiguo para comparar). Los scripts ya aplican esta tabla.

## Textos

| Pieza | Estilo de texto | Color |
| --- | --- | --- |
| Título del encabezado | `Retomo / H1` (Inter Bold 38) | `surface/white` |
| Título de bloque (Diseño, Desarrollo, QA) | `Retomo / Library / Title` (Bold 30) | `semantic/color/body-text` |
| Título de apartado | `Retomo / Heading / Compact` (Bold 20) | `semantic/color/body-text` |
| Párrafo y listas | `Retomo / Body / Introduction` (Regular 17) | `semantic/color/body-text` |
| Título de un ejemplo | `Retomo / Body / Emphasis` (Bold 16) | `semantic/color/body-text` |
| Leyenda de un ejemplo y celdas de tabla | `Retomo / Body` (Regular 16) | `semantic/color/body-text` |
| Cabecera de tabla | `Retomo / Body / Emphasis` (Bold 16) | `semantic/color/body-text` |
| Nombre de variante en los ejemplos | `Retomo / Body / Emphasis` (Semi Bold 16) | `semantic/color/body-text` |
| Nombre de archivo en el bloque de código | `Retomo / Body / Emphasis` | `semantic/color/body-text` |
| Lenguaje en el bloque de código | `Retomo / Label` (Regular 15) | `semantic/color/subtle-text` |
| Código | `Retomo / Code` (IBM Plex Mono Regular 16, interlineado 23) | `semantic/color/body-text` |
| Enlaces de navegación | `Retomo / Label / Large` (Regular 18) | `semantic/color/action-default` |

## Rellenos y bordes

| Pieza | Variable |
| --- | --- |
| Fondo de la ficha y del contenido | `semantic/color/surface` |
| Encabezado violeta | `brand/violet` |
| Fondo de un ejemplo visual | `semantic/color/info-surface` (#F7F7F7) |
| Tarjeta de cada variante | `semantic/color/surface` |
| Cabecera de tabla | `surface/lavender` (#F2F2F5) |
| Fondo del bloque de código | `semantic/color/info-surface` (#F9F9FA) |
| Encabezado del bloque de código | `brand/violet-light` (#EBEBF0) |
| Botón de navegación | `semantic/color/surface` (es un enlace de texto, sin borde) |

## Espaciado

| Pieza | Variables |
| --- | --- |
| Encabezado violeta | padding vertical `space/40`, horizontal `space/45` (43/50); gap `space/6` |
| Contenido editorial | padding superior `space/32`, resto `space/45` (32/50/50/50); gap `space/24` (25) |
| Bloque Diseño y uso | gap `space/30` |
| Bloque Desarrollo | gap `space/24` (25) |
| Bloque QA | gap `space/28` |
| Apartado `Sección · …` | gap `space/12` |
| Ejemplo visual | padding `space/16`/`space/18`; gap `space/14` |
| Fila de ejemplos | gap `space/18` |
| Tarjeta de variante | padding `space/14` (15); gap `space/10` |
| Fila de tabla | padding `space/10`/`space/12` |
| Encabezado de código | padding `space/10`/`space/16` (11/16); gap `space/18` |
| Texto de código | padding `space/16` |
| Navegación de la ficha | padding vertical `space/8`; gap `space/18` |
| Botón de navegación | padding `space/12`/`space/18` |

## Excepciones

Se permiten sin token, porque son medidas del lienzo de documentación y no de la componente:

- El ancho de la ficha (1600) y los anchos de columna de las tablas.
- La posición x/y de la ficha y de la sección en `00`.

Todo lo demás necesita token. Si falta alguno (por ejemplo `Retomo / Code`, creado en diciembre de 2026 para el código), los scripts se detienen: pregunta a la persona antes de seguir.
