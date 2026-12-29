---
name: crear-componente-codigo
description: Receta para pasar una componente del sistema de diseño Retomo de Figma a código React con Storybook, accesible y documentada. Antes de escribir código busca su patrón en la APG (WAI-ARIA Authoring Practices), redacta un contrato de accesibilidad (teclado, roles, estados, nombre accesible) y espera el visto bueno de la persona. Luego implementa con tokens, escribe una historia por variante de Figma con pruebas de teclado y una página de documentación cuidada. Úsala cuando pidan «crea una componente en Storybook», «pasa a código», «implementa en React» o «lleva de Figma a código» una componente de Retomo. Es la inversa de crear-componente-figma.
---

# Crear una componente en código desde Figma (Retomo)

Archivo de Figma: `https://www.figma.com/design/OUjThXVPzo0oHoNTt2yRTE/Retomo` · `fileKey` `OUjThXVPzo0oHoNTt2yRTE` · página «Sistema de diseño» (`34:2`). Las componentes están en el marco `00 / Base de componentes de Retomo` y cada una tiene su ficha `NN · <Nombre> · Ficha completa`.

Cada componente se entrega con cinco archivos en `src/componentes/<Categoría>/<Nombre>/`:

| Archivo | Qué es |
| --- | --- |
| `<Nombre>.a11y.json` | **Contrato de accesibilidad**: patrón APG, teclado, semántica y pruebas. Se aprueba antes de escribir código. |
| `<Nombre>.tsx` | La componente React. |
| `<Nombre>.css` | Sus estilos, solo con tokens. |
| `<Nombre>.stories.tsx` | Una historia por variante de Figma y una prueba por tecla del contrato. |
| `<Nombre>.mdx` | La página de documentación. |

Ejemplo completo: `src/componentes/Paso/CasillaYEtiqueta/` (el Checkbox).

## Reglas que no se saltan

- **La accesibilidad va antes que el código.** No se escribe `.tsx`, `.css` ni historias hasta que el contrato existe y la persona lo ha aprobado (`aprobado` relleno). `auditar` falla si no lo está.
- **Figma es la fuente de verdad.** Si Figma, la ficha y la APG no coinciden, **para y pregunta**. No elijas tú. Que Figma mande no quiere decir que tenga razón: la recomendación de cada pregunta explica qué le pasa a la persona usuaria con cada opción y recomienda la que es accesible, aunque no sea la de Figma ([patron-apg.md](references/patron-apg.md)).
- **No añadas lo que nadie ha pedido.** Ni props, ni opciones, ni comportamientos que Figma y la ficha no definan (por ejemplo, un texto alternativo opcional para una ilustración que la ficha da como decorativa). Si crees que hace falta, va a `preguntas`.
- **Primero HTML nativo.** La APG dice qué comportamiento y qué semántica debe tener la componente. Sus ejemplos no son código de producción. Si existe un elemento nativo (`button`, `input`, `details`, `dialog`…), se usa ese y no se añade ARIA que repita su semántica (nada de `aria-checked` en un `input type="checkbox"`). Sin ARIA es mejor que con ARIA mal puesto.
- **Solo tokens.** Ningún color, medida, radio, borde ni tipografía en crudo. Si falta un token, **para y pregunta**: el token se crea en Figma y se regenera con `npm run tokens`. No edites `tokens.css` a mano.
- **Mismos nombres que Figma**, con las conversiones de [nombres.md](references/nombres.md).
- **Axe en modo error.** `.storybook/preview.tsx` tiene `a11y: { test: 'error' }`. No lo bajes a `todo` ni lo desactives en una historia sin el visto bueno de la persona, que debe quedar escrito en el contrato.
- **Quien construye no se audita a sí mismo.** El contrato y la componente terminada los revisa el subagente `auditor-accesibilidad`, con contexto limpio y sin poder escribir ([Auditoría independiente](#auditoría-independiente)).
- **Sé honesto con lo que no se automatiza.** Los tests no sustituyen las pruebas con lector de pantalla, zoom y reflujo. Quedan listadas como pendientes en el contrato y en la documentación.
- Escribe en español, con el mismo tono que las fichas de Figma.

## Pasos

### 0. Skills de Storybook (AGENTS.md)
Invoca `/component-docs` y `/write-stories` antes de editar nada y sigue lo que digan. Reutiliza las componentes que ya existen (por ejemplo, un botón) en lugar de duplicarlas.

### 1. Leer Figma (solo lectura)
1. `create_session` con el `fileKey`. Carga la skill de Figma `figma-design-to-code` (`get_figma_skill`) y pon `resource:figma-design-to-code` en `skillNames`.
2. Localiza la componente en `00` con `use_figma` (solo lectura): `id`, `name`, `description`, `componentPropertyDefinitions` y las variantes con sus ids.
3. `get_design_context` del set (con captura) para medidas, variables y estilos de texto. Trátalo como un prototipo visual: lo conviertes a CSS con tokens, nunca copias el Tailwind.
4. Lee la ficha: `figma/fichas/NN-nombre.json` si existe; si no, los textos de la ficha en Figma con `use_figma`. Los apartados de **Desarrollo** y **QA** son la especificación que el código debe cumplir.
5. Si la componente **no tiene ficha**, para y dale a la persona a elegir entre dos caminos:
   - **Hacer primero la ficha** con `/crear-componente-figma` (recomendado: la ficha es la especificación de Desarrollo y QA).
   - **Seguir sin ficha**, con la descripción, las propiedades y las variantes de Figma como especificación.

   Decide la persona, no tú. Si elige seguir, en el contrato `figma.ficha` es `null` y `figma.sinFicha` dice quién lo decidió y por qué. No pongas otro nodo en `ficha` para pasar la auditoría.
6. Anota cada valor del diseño que no tenga token y cada contradicción entre la descripción, la ficha y las variantes. Van al contrato como `preguntas`.

### 2. Buscar el patrón en la APG
Sigue [patron-apg.md](references/patron-apg.md):
1. Elige el patrón en el índice `https://www.w3.org/WAI/ARIA/apg/patterns/`.
2. **Lee en directo** la página del patrón y la de cada ejemplo que aplique (con WebFetch o el agente `web-fetch`). De los ejemplos interesan «Keyboard Support» y «Role, Property, State, and Tabindex Attributes».
3. Si ningún patrón encaja (una tarjeta, una etiqueta informativa), escribe por qué y qué patrón aplica a cada parte interactiva (por ejemplo, Button para su acción), además de la semántica de estructura que use (lista, encabezados, landmarks).
4. Coteja la APG con la ficha. Lo que la APG pida y la ficha no diga, o al revés, va a `preguntas`.

### 3. Escribir el contrato y pedir el visto bueno — BARRERA
1. Escribe `<Nombre>.a11y.json` con el formato de [contrato-accesibilidad.md](references/contrato-accesibilidad.md), con `aprobado: null`.
2. Ejecuta `auditar` con `--fase contrato`. Debe fallar solo por `aprobado`.
3. **Auditoría independiente del contrato.** Lanza el subagente `auditor-accesibilidad` como se explica en [Auditoría independiente](#auditoría-independiente), con la fase `contrato`. Corrige los hallazgos que sean errores tuyos y vuelve a lanzarlo hasta que no queden bloqueantes ni importantes que puedas arreglar tú. Lo que el auditor deje como pregunta pasa a `preguntas` del contrato.
4. **Para.** Enséñale a la persona el informe del auditor tal cual y un resumen legible del contrato: patrón y enlaces de la APG, elemento HTML, nombre accesible, tabla de teclado, atributos, criterios WCAG, lo que no aplica y por qué, y **todas las `preguntas`** (tokens que faltan, contradicciones, decisiones de API). Pídele que lo apruebe o lo corrija.
5. Con su visto bueno, rellena `aprobado` (`{ "por": "<nombre>", "fecha": "AAAA-MM-DD", "notas": "…" }`), vacía `preguntas` con las respuestas aplicadas y sigue. Sin visto bueno, no hay código.

### 4. Implementar la componente
- Elemento nativo del contrato, en una componente React con props tipadas ([nombres.md](references/nombres.md)).
- CSS en `<Nombre>.css`, importado desde el `.tsx`. Solo `var(--…)`. Los colores van por su rol (`--semantic-color-…`) siempre que lo haya, aunque la capa de Figma esté enlazada a la paleta: `npm run lint:tokens` lo comprueba. Si no hay rol, usa el color de la paleta y díselo a la persona. Los estados visuales van con pseudoclases reales (`:hover`, `:focus-visible`, `:active`, `:checked`, `:disabled`), **nunca con props de estado visual**. Así el addon de pseudoestados puede forzarlos en las historias.
- El foco visible tiene que coincidir con Figma, tener contraste de 3:1 y no quedar recortado (`overflow`).
- Objetivo de al menos 24 × 24 CSS px (2.5.8), o la excepción anotada en el contrato. Se recomienda 44 × 44 (`size/target-min`, 2.5.5) para los controles principales y táctiles: si la componente no llega, no es un error, pero el contrato dice por qué.
- Los textos largos ocupan varias líneas: nada de alturas fijas ni `white-space: nowrap` en textos.
- Si Figma dibuja un icono con un carácter de texto (estilos `Retomo / Icon / …`, como ✓ o ↩), comprueba en el navegador que se pinta con Inter y no con otra fuente. `src/inter-simbolos.css` carga los símbolos de Inter que no trae `@fontsource`. Si el carácter cae fuera de sus `unicode-range`, amplía el rango ahí.
- Cada `role` y cada `aria-*` que pongas en el `.tsx` tiene que estar en `atributos` del contrato. `auditar` lo comprueba.

### 5. Escribir las historias
Sigue [historias.md](references/historias.md) y las reglas de `/write-stories` (CSF Factories, `play` con `canvas`):
- **Una historia por variante de Figma**, con `name` igual al valor de `Estado` (o de la propiedad que la defina). Los estados de interacción se fuerzan con `parameters.pseudo`.
- **Una prueba por cada fila de `teclado`** del contrato, en la historia que diga `historia`, con la tecla de verdad (`userEvent.tab()`, `userEvent.keyboard(' ')`…), comprobando el resultado y el foco.
- **Una prueba de que el foco se ve en cada historia de foco**: llega con `userEvent.tab()` y compara el borde, la sombra o el contorno con los tokens, con `comprobarFocoVisible` ([historias.md](references/historias.md#que-el-foco-se-ve)). `toHaveFocus()` no basta: sigue en verde aunque el indicador desaparezca. `auditar` lo comprueba.
- Pruebas de semántica: nombre accesible (`getByRole(rol, { name })`), estado (`toBeChecked`, `toHaveAttribute('aria-expanded', …)`), y que lo que no forma parte del nombre no está en él.
- Una historia con texto largo y una en una pantalla estrecha (reflujo).

### 6. Escribir la documentación
Sigue [documentacion-mdx.md](references/documentacion-mdx.md): una página MDX enlazada a las historias, con los bloques de Fundamentos (`Banner`, `RuleGrid`) y estos apartados: uso, anatomía, variantes, propiedades, accesibilidad (patrón APG, teclado, semántica, criterios y pruebas manuales pendientes) y enlace a Figma.

### 7. Verificar
1. `node .claude/skills/crear-componente-codigo/scripts/auditar.mjs src/componentes/<Categoría>/<Nombre>` → tiene que dar `ok: true`.
2. `npx tsc -b`, `npm run lint` y `npm test`: los tests de la skill pasan `auditar` por todas las componentes de `src/componentes`.
3. **Librería y documentación del paquete.** Exporta la componente y su tipo de props en `src/index.ts` (`auditar` lo comprueba), y en «Uso en código» del MDX importa desde `@dgeli/retomo`. Después `npm run build:lib && npm run docs`: genera su ficha en `docs/componentes/<Nombre>.md` y falla si un bloque del MDX no se puede traducir o si un ejemplo deja fuera props obligatorias (por eso los `args` de las historias van uno a uno, sin `...objeto`).
4. `npx storybook tools test run --changed` (axe en modo error y las `play`). Si una regla de axe falla, se arregla la componente; no se desactiva la regla.
5. Compara la historia con la captura de Figma: arranca Storybook (`preview_start`) y haz una captura de cada variante.
6. **Auditoría independiente final.** Con Storybook abierto, lanza el subagente `auditor-accesibilidad` con la fase `final` ([Auditoría independiente](#auditoría-independiente)). Arregla cada hallazgo bloqueante e importante y vuelve a lanzarlo, con un subagente nuevo cada vez, hasta que dé **APTA** o **APTA CON CAMBIOS** solo por cosas que tiene que decidir la persona.
7. Resume a la persona: el último informe del auditor tal cual, archivos creados, patrón APG, qué tecla prueba cada historia, lo que queda **pendiente de prueba manual** (lector de pantalla, zoom al 400 %, reflujo a 320 px, espaciado de texto) y lo que se haya preguntado o decidido. Recuérdale: «Usa la skill /ui-review para ver las componentes cambiadas en Storybook».

## Auditoría independiente

Quien construye la componente no es quien la audita. El subagente `auditor-accesibilidad` (`.claude/agents/auditor-accesibilidad.md`) empieza con el contexto limpio, solo puede leer (archivos, la APG en línea y Storybook en el navegador) y no puede escribir, editar ni ejecutar nada.

Para que la revisión no herede tu sesgo:
- Lánzalo con la herramienta `Agent` y `subagent_type: "auditor-accesibilidad"`. Nunca uses `fork`, que copiaría esta conversación.
- El mensaje lleva **solo** la carpeta y la fase, por ejemplo: «Audita `src/componentes/Paso/CasillaYEtiqueta` en fase final». Si Storybook está abierto, añade su dirección. No le cuentes qué has hecho, qué crees que está bien, qué has comprobado ni qué decisiones has tomado: eso lo lee él en los archivos.
- Cada nueva ronda es un subagente nuevo, no una continuación del anterior.
- No descartes un hallazgo por tu cuenta. Si crees que el auditor se equivoca, enséñale a la persona el hallazgo y tu motivo, y que decida ella.
- Enséñale a la persona el informe completo, sin resumirlo ni filtrarlo.

## Checklist final

Automática (`auditar` → `ok: true`):
- [ ] Están los cinco archivos y el contrato tiene la forma correcta y está **aprobado**.
- [ ] El contrato enlaza un patrón APG (o justifica que no hay) y dice cuándo se consultó.
- [ ] Cada variante de Figma tiene una historia con el mismo nombre.
- [ ] Cada tecla del contrato se prueba en su historia con la tecla real.
- [ ] Cada historia de foco llega con Tab y comprueba que el indicador se ve.
- [ ] Cada `role` y `aria-*` del `.tsx` está justificado en el contrato.
- [ ] El CSS no tiene valores en crudo.
- [ ] El MDX tiene los apartados obligatorios y enlaza la APG y Figma.

Auditor independiente (`auditor-accesibilidad`):
- [ ] El contrato se auditó antes de enseñárselo a la persona.
- [ ] La auditoría final da APTA, o APTA CON CAMBIOS solo por decisiones de la persona, y ella ha visto el informe completo.

A mano:
- [ ] Las historias se parecen a la captura de Figma en cada variante, foco incluido.
- [ ] `npx storybook tools test run` pasa sin fallos de axe.
- [ ] Las pruebas manuales pendientes están listadas en el contrato y en la documentación, y se las has dicho a la persona.
