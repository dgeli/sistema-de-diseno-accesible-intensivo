# La componente en `00 / Base de componentes de Retomo`

El marco `00` (`84:2`) **no** tiene auto-layout: cada sección se coloca a mano en x = 50, una debajo de otra. Sigue la guía de `figma-generate-library` para crear variantes y propiedades; aquí está lo propio de Retomo.

## Nombres

| Qué | Patrón | Ejemplo |
| --- | --- | --- |
| Componente | `Categoría / Nombre` | `Paso / Casilla y etiqueta`, `Filtro / Selección semántica` |
| Variante de estado | propiedad `Estado` | `Estado=Marcado con foco` |
| Variante de forma | propiedad `Tipo` | `Tipo=Primario, Estado=Hover` |
| Texto editable | propiedad de texto con nombre en español | `Etiqueta`, `Texto`, `Número`, `Título` |
| Metadato de handoff | propiedad de texto | `Nombre accesible · handoff` |
| Título de la sección en `00` | `Sección · <Nombre corto> · <uso>` | `Sección · Checkbox · actualización de pasos` |
| Rótulo bajo cada variante | `Etiqueta visible · <Nombre corto> · <Estado>` | `Etiqueta visible · Checkbox · Marcado` |

Estados habituales, en este orden: Normal, Hover, Foco, Presionado, Deshabilitado. Con selección: Sin marcar / Marcado y sus combinaciones («Marcado con foco», «Sin marcar con hover», «Sin marcar · deshabilitado»). Foco, hover y seleccionado son estados distintos y se ven distintos.

## Tokens

- Rellenos y bordes con `semantic/color/*` cuando exista el rol (`action-default`, `action-hover`, `body-text`, `subtle-text`, `surface`, `border-control`, `focus`, `info-surface`, `action-subtle`, `subtle-surface`, `subtle-border`); si no, la variable base de la paleta (`border/…`, `status/…`, `surface/…`).
- Radios con `radius/*`, espacios y padding con `space/*`, alto de controles con `size/control-md` y objetivo mínimo con `size/target-min`.
- Textos con estilos `Retomo / …`.
- El foco usa `semantic/color/focus` (`border/focus`) y no debe quedar recortado: deja margen o usa un trazo exterior.

## Colocación

`inspeccionar` devuelve `base.siguienteY` (fondo del último elemento + 130). Coloca:
1. El título `Sección · …` en x = 50, y = `siguienteY`, con `Retomo / Library / Title` y `semantic/color/body-text` (los títulos antiguos usan Inter 28 en crudo).
2. El `COMPONENT_SET` en x = 50, y = título + 58.
3. Los rótulos `Etiqueta visible · …` junto a cada variante, si la componente es interactiva, con `Retomo / Label / Large` y `semantic/color/body-text`.
4. Si el contenido sale del marco, amplía la altura de `00`.

## Validación

- Captura del `COMPONENT_SET` (`get_screenshot`).
- `auditar --raiz <id del COMPONENT_SET>`: tokens y descripción con sus 4 bloques.
- Comprueba que `componentPropertyDefinitions` (leída del set, no de una variante) tiene las propiedades acordadas.
