# Nombres: de Figma a código

La regla del proyecto es usar los mismos nombres que en Figma. Como un identificador de código no puede llevar espacios, `/` ni tildes en todos los sitios, se convierten así. El nombre exacto de Figma se conserva siempre en el contrato (`figma.nombre`) y en el título de la página de documentación.

| En Figma | En código | Ejemplo |
| --- | --- | --- |
| Componente `Categoría / Nombre` | Carpeta `src/componentes/<Categoría>/<Nombre>/`, con cada parte en PascalCase, sin espacios y sin tildes | `Paso / Casilla y etiqueta` → `src/componentes/Paso/CasillaYEtiqueta/` |
| Nombre de la componente React | La última parte en PascalCase | `CasillaYEtiqueta` |
| Propiedad de texto o booleana (`Texto#101:7`) | Prop en camelCase, sin tildes y sin el sufijo `#id` | `Número` → `numero`, `Texto` → `texto` |
| Propiedad de variante que es un dato (`Tipo`) | Prop con el mismo nombre y sus valores tal cual (tipo unión) | `tipo: 'Primario' \| 'Secundario'` |
| Propiedad `Estado` | **No es una prop.** Se separa en lo que es dato (`marcado`, `deshabilitado`, `expandido`) y lo que es interacción (hover, foco, presionado), que hacen las pseudoclases CSS. Las palabras salen de los valores de Figma. | `Marcado con foco` → `marcado` + `:focus-visible` |
| `Nombre accesible · handoff` | No se convierte en `aria-label` automáticamente. Si el contrato pide un nombre distinto del texto visible, prop `nombreAccesible`. | — |
| Variante de Figma | `name` de la historia, idéntico | `name: 'Sin marcar con hover'` |
| Atributos HTML y eventos nativos (`id`, `name`, `onChange`) | Se dejan con su nombre HTML/React, porque no son propiedades de Figma | `onChange` |
| Clases CSS | `retomo-<nombre-en-kebab>` y `__parte` para las partes | `.retomo-casilla-y-etiqueta__casilla` |

El título que Storybook saca de la ruta (`Componentes/Paso/CasillaYEtiqueta`) se queda como está: `write-stories` pide no poner `title`. El nombre de Figma aparece como título de la página MDX.

Si una conversión no está clara (dos props que acabarían con el mismo nombre, una variante que mezcla dato e interacción de forma rara), va a `preguntas` del contrato.
