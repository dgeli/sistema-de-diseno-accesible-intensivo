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

## Lo que no hacen las historias

- No desactives reglas de axe (`parameters.a11y`) sin el visto bueno de la persona. Si lo da, escríbelo en `noAplica` del contrato con el motivo.
- No pruebes con un lector de pantalla: eso es manual y está en `pruebasManuales`.
- `tags: ['!autodocs']` en el `meta`, porque la documentación es la página MDX.
