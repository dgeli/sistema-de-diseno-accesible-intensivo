# El contrato de accesibilidad (`<Nombre>.a11y.json`)

Es la especificación de accesibilidad de la componente. Reúne Figma (la componente y su ficha) y la APG. Se escribe **antes** del código, la persona lo aprueba y desde ese momento manda:
- `auditar` comprueba que el código, las historias y la documentación lo cumplen.
- La página MDX enseña sus tablas.
- Va en el pull request, así que se revisa como cualquier otro archivo.

## Forma

```jsonc
{
  "figma": {
    "fileKey": "OUjThXVPzo0oHoNTt2yRTE",
    "nodeId": "101:134",                         // COMPONENT_SET o COMPONENT en 00
    "nombre": "Paso / Casilla y etiqueta",       // nombre exacto en Figma
    "ficha": { "id": "230:313", "nombre": "04 · Checkbox · Ficha completa" }, // null si la persona decidió seguir sin ficha
    "sinFicha": null,                            // si ficha es null: quién lo decidió y por qué
    "propiedades": { "Número": "numero", "Texto": "texto", "Estado": "marcado, deshabilitado y pseudoclases" },
    "variantes": ["Marcado", "Sin marcar", "…"] // valores exactos: cada uno será una historia
  },
  "apg": {
    "patron": "Checkbox",                        // null si no hay patrón
    "url": "https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/",
    "ejemplos": [{ "nombre": "Checkbox (Two-State)", "url": "…/examples/checkbox/" }],
    "consultado": "2026-12-13",                  // fecha en que se leyó
    "actualizado": "2025-08-12",                 // «Page last updated», si la página la tiene
    "sinPatron": null,                           // si patron es null: por qué
    "partes": []                                 // si patron es null: [{ "parte", "patron", "url" }]
  },
  "html": {
    "elemento": "<input type=\"checkbox\"> con <label for>",
    "estructura": "Cada paso es un <li> de un <ol> que pone la pantalla."
  },
  "nombreAccesible": {
    "origen": "Texto de la etiqueta visible (prop texto), asociada con id/for.",
    "excluye": ["El número del paso"]
  },
  "teclado": [
    { "tecla": "Tab", "efecto": "Mueve el foco a la casilla.", "fuente": "APG", "historia": "SinMarcar" },
    { "tecla": "Espacio", "efecto": "Alterna marcado/sin marcar. El foco no se mueve.", "fuente": "APG y ficha", "historia": "SinMarcar" }
  ],
  "foco": "Doble anillo: 2 px de semantic/color/surface junto al control y anillo exterior de semantic/color/focus. No se recorta.",
  "atributos": [
    { "atributo": "type=\"checkbox\"", "donde": "input", "motivo": "Rol checkbox nativo.", "fuente": "APG" }
  ],
  "wcag": [
    { "criterio": "2.4.7", "nombre": "Foco visible", "como": "…" }
  ],
  "noAplica": [
    { "punto": "aria-checked", "motivo": "El input nativo ya expone el estado; añadirlo sería redundante." }
  ],
  "tokensQueFaltan": [
    { "valor": "11px", "uso": "Separación entre número, casilla y etiqueta", "propuesta": "Crear «space/11» o usar «space/12»" }
  ],
  "preguntas": [
    { "pregunta": "…", "fuentes": "Descripción de Figma frente a ficha 04", "recomendacion": "…" }
  ],
  "pruebasManuales": [
    "NVDA + Firefox y VoiceOver + Safari: se anuncia nombre, rol y estado; al pulsar Espacio se anuncia el nuevo estado."
  ],
  "aprobado": null                               // { "por": "…", "fecha": "AAAA-MM-DD", "notas": "…" }
}
```

## Cómo rellenar cada campo

- **`teclado`**: una fila por tecla o combinación. Incluye Tab (y Shift+Tab si el orden importa) y todas las teclas de la APG que apliquen. `tecla` usa este vocabulario, porque `auditar` busca en las historias la llamada que le corresponde:

  | `tecla` | Llamada que debe aparecer en la `play` de `historia` |
  | --- | --- |
  | `Tab` | `userEvent.tab()` |
  | `Shift+Tab` | `userEvent.tab({ shift: true })` |
  | `Espacio` | `userEvent.keyboard(' ')` o `userEvent.keyboard('[Space]')` |
  | `Enter` | `userEvent.keyboard('{Enter}')` |
  | `Escape` | `userEvent.keyboard('{Escape}')` |
  | `Flecha arriba` / `abajo` / `izquierda` / `derecha` | `{ArrowUp}` / `{ArrowDown}` / `{ArrowLeft}` / `{ArrowRight}` |
  | `Inicio` / `Fin` | `{Home}` / `{End}` |
  | `Clic` | `userEvent.click(` (para el puntero: clic en la etiqueta, por ejemplo) |

  `historia` es el nombre **exportado** de la historia (`SinMarcar`), no su `name`.
- **`atributos`**: cada `role` y cada `aria-*` que vaya en el `.tsx`, y además los atributos nativos que dan la semántica (`type`, `for`, `disabled`). `auditar` falla si el `.tsx` usa un `role` o un `aria-*` que no esté aquí.
- **`wcag`**: los criterios WCAG 2.2 AA que afectan a la componente. Casi siempre son 1.3.1, 1.4.1, 1.4.3, 1.4.11, 1.4.10, 1.4.12, 2.1.1, 2.4.7, 2.4.11, 2.5.8 y 4.1.2. En cada uno, cómo se cumple aquí.
- **`noAplica`**: lo que la APG o la ficha mencionan pero no se aplica, con el motivo. Por ejemplo, el estado `mixed` en una casilla de dos estados o `aria-checked` en un input nativo. Así se ve que se ha leído y se ha descartado a propósito.
- **`tokensQueFaltan`** y **`preguntas`**: todo lo que necesita una decisión de la persona. Antes de aprobar el contrato tienen que quedar vacíos, con las respuestas ya aplicadas en el resto del contrato. Si aun así algo queda pendiente, va a `aprobado.notas`.
- **`pruebasManuales`**: lo que ninguna prueba automática garantiza, adaptado a la componente. Lector de pantalla (NVDA, VoiceOver), zoom al 200 % y al 400 %, reflujo a 320 CSS px, espaciado de texto (1.4.12), modo de contraste forzado de Windows y foco no tapado (2.4.11).
- **`aprobado`**: lo rellena el agente **solo** cuando la persona ha dicho que sí en el chat.

`auditar --fase contrato` comprueba la forma. Sin `--fase`, además exige `aprobado` y que `tokensQueFaltan` y `preguntas` estén vacíos.
