<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->

## Reglas del sistema de diseño

Archivo de Figma: https://www.figma.com/design/OUjThXVPzo0oHoNTt2yRTE/Retomo (página «Sistema de diseño»).

- El diseño es la fuente de verdad y está en Figma.
- Usamos siempre los mismos nombres que en Figma, tanto en los tokens como en los componentes y en sus propiedades.
  - En TypeScript (`src/tokens/tokens.ts`) los tokens llevan el nombre exacto de Figma, por ejemplo `brand/violet`.
  - En CSS (`src/tokens/tokens.css`) el nombre es el mismo cambiando `/` y espacios por `-` y en minúsculas, por ejemplo `--brand-violet` o `--retomo-h1-font-size`. Ese archivo se genera con `npm run tokens`; no se edita a mano.
- Solo se usan tokens: nada de valores en crudo ni medidas escritas a mano.
  - Se comprueba solo, con `scripts/comprobar-tokens.ts`. Revisa los `.css`, los estilos en línea (`style={{…}}`, `style="…"`, `<style>`) y las cadenas de color de `.tsx`/`.ts`/`.mdx` en `src/` y `.storybook/`. No admite colores (`#hex`, `rgb()`, `hsl()`, `oklch()`, nombres como `white`), ni medidas con unidad (`px`, `rem`, `em`, `%` en espaciados…), ni números en `style={{}}` (React los convierte en px), ni peso o interlineado escritos a mano. Sí admite `0`, `auto`, `transparent`, `currentColor`, `inherit` y multiplicadores como `calc(var(--size-control-md) * 6)`.
  - En las componentes (`src/componentes/`), los colores van por su rol: `var(--semantic-color-action-default)`, no `var(--brand-violet)`. Si el color de la paleta tiene rol, la comprobación falla y dice cuál usar, aunque en Figma esa capa siga enlazada a la paleta. Si no tiene rol, solo avisa: no inventes uno, se decide en Figma.
  - En Claude Code, los hooks de `.claude/settings.json` lo ejecutan tras cada edición, no dejan terminar con valores sin token y bloquean editar `src/tokens/tokens.css` a mano. Para el resto de agentes y personas, lo comprueban `npm run lint` y la CI.
  - Ejecútalo con `npm run lint:tokens`. El error dice qué token usar. Si no hay token para ese valor, no lo inventes ni busques cómo saltarte la regla: pregunta.
- Si el código y Figma no coinciden, pregunta antes de cambiar nada.
- Para crear una componente nueva en Figma, con su ficha de documentación, usa la skill `/crear-componente-figma`.
- Para pasar una componente de Figma a código (React, historias y documentación en Storybook), usa la skill `/crear-componente-codigo`. Antes de escribir código, busca su patrón en la APG y escribe el contrato de accesibilidad, que la persona tiene que aprobar.
- La accesibilidad la revisa siempre el subagente `auditor-accesibilidad` (`.claude/agents/auditor-accesibilidad.md`), nunca quien construye la componente. Empieza con el contexto limpio y solo puede leer. Lánzalo con `Agent` y `subagent_type: "auditor-accesibilidad"` (nunca `fork`), pasándole solo la carpeta y la fase (`contrato` o `final`).

## Documentación para agentes de otros proyectos

La librería se publica como `@dgeli/retomo` y lleva dentro su documentación, generada de lo que ya existe (MDX, contratos `.a11y.json`, props e historias del manifiesto de Storybook, tokens). No se escribe documentación aparte para agentes.

- `npm run docs` genera `docs/` (`llms.txt`, una ficha por componente, fundamentos, `tokens.json`, `manifest.json`) y `skills/retomo/SKILL.md`. No se editan a mano y no van en git; `prepack` los genera antes de empaquetar.
- Una componente entra en el paquete cuando se exporta en `src/index.ts`.
- `npm run test:paquete` empaqueta la librería, la instala en un proyecto vacío y prueba `npx retomo agentes`, que escribe el índice en el `AGENTS.md` de ese proyecto.
- Cada cambio que note quien usa la librería lleva un changeset (`npx changeset`): de ahí salen la versión y el `CHANGELOG.md` del paquete.
- La publicación en GitHub Packages está preparada pero no se hace sola: hay que lanzarla a mano y con permiso de la persona.
