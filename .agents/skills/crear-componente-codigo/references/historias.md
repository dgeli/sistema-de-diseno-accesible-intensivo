# Historias de la componente

Primero, las reglas de `/write-stories` (`npx storybook skills write-stories`): CSF Factories con `import preview from '../../../../.storybook/preview'`, `preview.meta` / `meta.story`, sin `title`, y `play: async ({ canvas, userEvent }) => …` sin `within()`. Esto es lo que se añade por ser Retomo.

## Qué historias hay

1. **Una por variante de Figma**, en el orden de Figma y con `name` idéntico al valor (`name: 'Sin marcar con hover'`). El export es ese nombre en PascalCase sin tildes (`SinMarcarConHover`).
   - Los estados de **dato** (marcado, deshabilitado, expandido) van con `args`.
   - Los de **interacción** se fuerzan con el addon de pseudoestados, **siempre con el selector del elemento que recibe el estado**: `parameters: { pseudo: { focusVisible: '.retomo-x__casilla' } }` (lo mismo con `hover` y `active`). Con `true` el estado se fuerza en todo el lienzo, también en el foco global de `index.css`, y salen anillos de foco en contenedores que no los tienen.
   - Nunca una prop solo para pintar un estado (`estado="hover"`).
2. **Texto largo**: una etiqueta de varias líneas que no se corta.
3. **Reflujo**: la componente en una columna de 320 CSS px (`globals: { viewport: … }` si está configurado, o un `decorator` con un contenedor de `max-inline-size` hecho con tokens).
4. **Contexto**, si el contrato habla de estructura (por ejemplo, la casilla dentro de un `<ol>` con varios pasos), para probar el orden de Tab entre varias.

## Qué comprueban las `play`

- **Cada fila de `teclado` del contrato**, en la historia que indica, con la tecla real. Comprueba el efecto y dónde queda el foco:
  ```tsx
  play: async ({ canvas, userEvent }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' });
    await userEvent.tab();
    await expect(casilla).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(casilla).toBeChecked();
    await expect(casilla).toHaveFocus();
  },
  ```
- **Nombre, rol y estado** (4.1.2): búscala siempre por rol y nombre (`getByRole('checkbox', { name: … })`). Si el nombre tiene que ser exacto, pasa un `string`, no una regex. Así se comprueba también que el número no forma parte del nombre.
- **Deshabilitado**: `toBeDisabled()`. Además, que Tab se lo salta: pon otro control focusable delante y comprueba que el foco no llega al deshabilitado. Nunca hagas clic en un elemento deshabilitado.
- **Callbacks**: si la componente recibe `onChange` u otro evento, pásalo como `fn()` y comprueba si se ha llamado, y con qué.

## Que el foco se ve

`toHaveFocus()` dice que el control tiene el foco, no que se vea (2.4.7). Si alguien borra el anillo, las pruebas seguirían en verde. Por eso **cada historia de foco** llega con Tab y mira el estilo con `comprobarFocoVisible`, de `.storybook/foco-visible.ts`:

```tsx
import { comprobarFocoVisible } from '../../../../.storybook/foco-visible';

// El indicador de Figma, con los mismos tokens que el CSS.
const FOCO = {
  boxShadow: '0 0 0 var(--focus-ring-width) var(--semantic-color-focus)',
  outline: 'var(--border-width-strong) solid transparent',
};

export const SinMarcarConFoco = meta.story({
  name: 'Sin marcar con foco',
  parameters: { pseudo: { focusVisible: CASILLA } },
  play: async ({ canvas, userEvent, step }) => {
    await userEvent.tab();
    await comprobarFocoVisible({ control: canvas.getByRole('checkbox'), indicador: FOCO, step });
  },
});
```

- `indicador` lleva todo lo que pinta el foco en el CSS, con su color y su grosor: `outline`, `outlineOffset`, `boxShadow`, `border` o `borderColor`. También el `outline` transparente, que es el que se ve en el modo de contraste forzado de Windows.
- Si se pinta en otro elemento (la tarjeta del acordeón), pásalo en `donde`.
- Si la componente lleva dentro el Botón, usa `FOCO_BOTON`; si lleva un enlace sin foco propio, `FOCO_BASE`. Compruébalo también ahí: el foco puede perderse al meterlo en otra componente.
- Al terminar, quita a propósito el estilo de foco del CSS y mira que la prueba falla. Después, devuélvelo.
- La prueba compara con los tokens; no mide el contraste ni si algo tapa el indicador. Eso se revisa aparte.

## Lo que no hacen las historias

- No desactives reglas de axe (`parameters.a11y`) sin el visto bueno de la persona. Si lo da, escríbelo en `noAplica` del contrato con el motivo.
- No pruebes con un lector de pantalla: eso es manual y está en `pruebasManuales`.
- `tags: ['!autodocs']` en el `meta`, porque la documentación es la página MDX.
