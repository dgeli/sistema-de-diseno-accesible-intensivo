# Buscar el patrón en la APG

La APG (WAI-ARIA Authoring Practices Guide, `https://www.w3.org/WAI/ARIA/apg/`) describe, para cada tipo de widget, qué teclas tiene que admitir y qué roles, estados y propiedades expone. Es una guía informativa, no una norma. Sus ejemplos avisan de que no son código de producción y de que el soporte varía entre navegadores y lectores de pantalla. Por eso:

1. La APG define **el comportamiento** (teclado, foco, qué se anuncia).
2. **El HTML nativo** lo implementa siempre que pueda. La primera regla de ARIA dice que, si hay un elemento nativo con esa semántica, se usa ese.
3. **WCAG 2.2 AA** es el nivel que hay que cumplir.

## Cómo consultarla

Lee siempre la versión en línea, con WebFetch o el agente `web-fetch`. No la cites de memoria. Para cada componente:

1. **Índice**: `https://www.w3.org/WAI/ARIA/apg/patterns/`. Elige el patrón por lo que **hace** la componente, no por su aspecto.
2. **Página del patrón** (`/patterns/<slug>/`): apartados «About This Pattern», «Keyboard Interaction» y «WAI-ARIA Roles, States, and Properties». Copia al contrato las teclas y los atributos, cada uno con su URL.
3. **Página de cada ejemplo que aplique** (`/patterns/<slug>/examples/<ejemplo>/`): apartados «Accessibility Features», «Keyboard Support» y «Role, Property, State, and Tabindex Attributes». Ahí están los detalles: qué pasa con Tab, dónde queda el foco y qué estados se anuncian.
4. Si hace falta, las prácticas generales: «Developing a Keyboard Interface» (`/practices/keyboard-interface/`), «Providing Accessible Names and Descriptions» (`/practices/names-and-descriptions/`), «Landmark Regions» y «Structural Roles».
5. Anota en el contrato la fecha de la consulta y, si la tiene, la fecha «Page last updated» de cada página.

## Patrones del índice

Comprobado en diciembre de 2026. Si al consultar el índice ves otro patrón, usa el índice.

| Patrón | Slug | Nativo que suele cubrirlo |
| --- | --- | --- |
| Accordion | `accordion` | `button` + `aria-expanded` dentro de un encabezado (`details`/`summary` solo si basta) |
| Alert | `alert` | `role="alert"` o región viva |
| Alert and Message Dialogs | `alertdialog` | `dialog` + `role="alertdialog"` |
| Breadcrumb | `breadcrumb` | `nav` + `ol` + `aria-current="page"` |
| Button | `button` | `button` |
| Carousel | `carousel` | — |
| Checkbox | `checkbox` | `input type="checkbox"` + `label`; grupos en `fieldset` + `legend` |
| Combobox | `combobox` | — (`select` si basta) |
| Dialog (Modal) | `dialog-modal` | `dialog` con `showModal()` |
| Disclosure (Show/Hide) | `disclosure` | `button` + `aria-expanded`, o `details`/`summary` |
| Feed | `feed` | — |
| Grid | `grid` | — |
| Landmarks | `landmarks` | `header`, `nav`, `main`, `aside`, `footer`, `section` con nombre |
| Link | `link` | `a href` |
| Listbox | `listbox` | `select` si basta |
| Menu and Menubar | `menubar` | — |
| Menu Button | `menu-button` | — |
| Meter | `meter` | `meter` |
| Radio Group | `radio` | `input type="radio"` en `fieldset` |
| Slider | `slider` | `input type="range"` |
| Slider (Multi-Thumb) | `slider-multithumb` | — |
| Spinbutton | `spinbutton` | `input type="number"` |
| Switch | `switch` | `button` + `aria-pressed`, o `input type="checkbox" role="switch"` |
| Table | `table` | `table` |
| Tabs | `tabs` | — |
| Toolbar | `toolbar` | — |
| Tooltip | `tooltip` | — |
| Tree View | `treeview` | — |
| Treegrid | `treegrid` | — |
| Window Splitter | `windowsplitter` | — |

## Componentes sin patrón

Muchas componentes de Retomo no son widgets: una tarjeta, una etiqueta de estado o un dato de actividad. En ese caso:

- `apg.patron` es `null` y `apg.sinPatron` explica por qué.
- `apg.partes` lista cada parte interactiva con su patrón (la acción «Retomar» de la tarjeta → Button).
- La semántica de estructura (lista, encabezado, `figure`, landmarks) va a `html` y `atributos`.
- Lo que **no** recibe foco también se escribe («La etiqueta de estado no recibe foco por Tab»).

## Cuando la APG y Figma no coinciden

Ejemplos: la APG pide Flecha abajo y la ficha no lo menciona, la ficha pide una tecla que la APG no recoge o la variante de Figma no tiene estado de foco. No elijas tú: ponlo en `preguntas` del contrato con las dos fuentes citadas y una recomendación.

La recomendación **no es «seguir Figma» por defecto**. Las descripciones de Figma también se equivocan. Por ejemplo, el indicador de progreso pedía una región `<nav>` y no es navegación, porque no tiene nada que se pueda elegir ni activar. En cada pregunta:

1. Di qué oye o qué puede hacer la persona usuaria con cada opción (lector de pantalla, teclado, zoom).
2. Recomienda la opción accesible, con su criterio WCAG o su apartado de la APG, aunque contradiga a Figma.
3. Si la persona elige cambiar lo que dice Figma, apunta en el contrato que hay que corregir la descripción o la ficha en Figma, para que la siguiente vez no vuelva el error.
