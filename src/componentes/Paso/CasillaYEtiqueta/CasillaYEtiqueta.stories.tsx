import { expect, fn } from 'storybook/test';
import { comprobarFocoVisible } from '../../../../.storybook/foco-visible';
import { iniciarLector } from '../../../../.storybook/lector-pantalla/lector';
import preview from '../../../../.storybook/preview';
import { CasillaYEtiqueta } from './CasillaYEtiqueta';

// Una historia por variante de «Estado» de Figma (mismo nombre) y una prueba por
// tecla del contrato (CasillaYEtiqueta.a11y.json). Hover y foco se fuerzan con el
// addon de pseudoestados: la componente no tiene props de estado visual.

// Los pseudoestados se fuerzan solo en la casilla: con `true` se aplicarían a todo
// (también al foco global de index.css en la lista).
const CASILLA = '.retomo-casilla-y-etiqueta__casilla';

// Doble anillo: borde blanco junto a la casilla y anillo exterior. El outline transparente solo se ve
// en el modo de contraste forzado, donde box-shadow no se pinta.
const FOCO = {
  border: 'var(--border-width-strong) solid var(--semantic-color-surface)',
  boxShadow: '0 0 0 var(--focus-ring-width) var(--semantic-color-focus)',
  outline: 'var(--border-width-strong) solid transparent',
};

const meta = preview.meta({
  component: CasillaYEtiqueta,
  tags: ['!autodocs'],
  args: { numero: '1.', texto: 'Preparar el cuaderno', onChange: fn() },
  // La componente es un <li>: va dentro del <ol> que pone la pantalla.
  decorators: [
    (Story) => (
      <ol role="list" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <Story />
      </ol>
    ),
  ],
});

export const Marcado = meta.story({
  name: 'Marcado',
  args: { marcadoInicial: true },
  play: async ({ canvas, userEvent, args }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' });
    await expect(casilla).toBeChecked();
    // Desmarcar siempre es posible, con Espacio y sin mover el foco.
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(casilla).not.toBeChecked();
    await expect(casilla).toHaveFocus();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
});

export const SinMarcar = meta.story({
  name: 'Sin marcar',
  args: { numero: '3.', texto: 'Encontrar la carpeta con las hojas' },
  play: async ({ canvas, userEvent, args }) => {
    // El nombre es solo el texto: el número «3.» no forma parte de él.
    const casilla = canvas.getByRole('checkbox', { name: 'Encontrar la carpeta con las hojas' });
    await expect(casilla).not.toBeChecked();
    await userEvent.tab();
    await expect(casilla).toHaveFocus();
    await expect(casilla).not.toBeChecked();
    await userEvent.keyboard(' ');
    await expect(casilla).toBeChecked();
    await expect(casilla).toHaveFocus();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
});

export const MarcadoConFoco = meta.story({
  name: 'Marcado con foco',
  args: { marcadoInicial: true },
  parameters: { pseudo: { focusVisible: CASILLA } },
  play: async ({ canvas, userEvent, step }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' });
    await expect(casilla).toBeChecked();
    await userEvent.tab();
    await comprobarFocoVisible({ control: casilla, indicador: FOCO, step });
  },
});

export const SinMarcarConFoco = meta.story({
  name: 'Sin marcar con foco',
  args: { numero: '3.', texto: 'Encontrar la carpeta con las hojas' },
  parameters: { pseudo: { focusVisible: CASILLA } },
  play: async ({ canvas, userEvent, step }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Encontrar la carpeta con las hojas' });
    await expect(casilla).not.toBeChecked();
    await userEvent.tab();
    await comprobarFocoVisible({ control: casilla, indicador: FOCO, step });
  },
});

export const SinMarcarConHover = meta.story({
  name: 'Sin marcar con hover',
  parameters: { pseudo: { hover: CASILLA } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' })).not.toBeChecked();
  },
});

export const MarcadoConHover = meta.story({
  name: 'Marcado con hover',
  args: { marcadoInicial: true },
  parameters: { pseudo: { hover: CASILLA } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' })).toBeChecked();
  },
});

export const SinMarcarDeshabilitado = meta.story({
  name: 'Sin marcar · deshabilitado',
  args: { deshabilitado: true },
  play: async ({ canvas, userEvent }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' });
    await expect(casilla).toBeDisabled();
    await expect(casilla).not.toBeChecked();
    // Tab se la salta: no hay nada más que pueda recibir el foco.
    await userEvent.tab();
    await expect(casilla).not.toHaveFocus();
  },
});

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: {
    numero: '2.',
    texto:
      'Revisar con calma todas las hojas de la carpeta, ordenarlas por fecha y apartar las que ya no hagan falta para la actividad',
  },
  play: async ({ canvas, userEvent }) => {
    const casilla = canvas.getByRole('checkbox', { name: /^Revisar con calma/ });
    // Un clic en la etiqueta, aunque ocupe varias líneas, alterna la casilla.
    await userEvent.click(canvas.getByText(/apartar las que ya no hagan falta/));
    await expect(casilla).toBeChecked();
  },
});

export const ListaDePasos = meta.story({
  name: 'Lista de pasos',
  render: (args) => (
    <>
      <CasillaYEtiqueta {...args} numero="1." texto="Preparar el cuaderno" marcadoInicial />
      <CasillaYEtiqueta {...args} numero="2." texto="Encontrar la carpeta con las hojas" />
      <CasillaYEtiqueta {...args} numero="3." texto="Escribir el resumen" />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    const [primera, segunda, tercera] = canvas.getAllByRole('checkbox');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    // El orden de Tab es el de la lista, en los dos sentidos.
    await userEvent.tab();
    await expect(primera).toHaveFocus();
    await userEvent.tab();
    await expect(segunda).toHaveFocus();
    await userEvent.tab();
    await expect(tercera).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(segunda).toHaveFocus();
    // Cada paso es independiente.
    await userEvent.keyboard(' ');
    await expect(segunda).toBeChecked();
    await expect(primera).toBeChecked();
    await expect(tercera).not.toBeChecked();
  },
});

export const Reflujo = meta.story({
  name: 'Reflujo a 320 px',
  args: { texto: 'Encontrar la carpeta con las hojas de la actividad anterior y llevarla a la mesa' },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas }) => {
    const paso = canvas.getByRole('listitem');
    // Sin desplazamiento horizontal: la etiqueta pasa a varias líneas.
    await expect(paso.scrollWidth).toBeLessThanOrEqual(paso.clientWidth);
  },
});

// Lo que anunciaría un lector de pantalla (pestaña «Lector de pantalla»). Sigue la prueba manual del
// contrato con NVDA y VoiceOver; el lector virtual dice los roles en inglés.
export const LectorDePantalla = meta.story({
  name: 'Lector de pantalla',
  render: (args) => (
    <>
      <CasillaYEtiqueta {...args} numero="1." texto="Preparar el cuaderno" />
      <CasillaYEtiqueta {...args} numero="2." texto="Encontrar la carpeta con las hojas" marcadoInicial />
    </>
  ),
  play: async (contexto) => {
    const lector = await iniciarLector(contexto);
    // Modo exploración: la posición de cada paso en la lista. El número «1.» no se lee aparte.
    await expect(await lector.siguiente()).toEqual(['listitem, level 1, position 1, set size 2']);
    await expect(await lector.siguiente()).toEqual(['checkbox, Preparar el cuaderno, not checked']);

    // Con Tab: nombre (sin el número), rol y estado; Espacio cambia el estado.
    await expect(await lector.tab()).toEqual(['checkbox, Preparar el cuaderno, not checked']);
    await lector.tecla(' ');
    // Limitación del lector virtual (versión 0.33): lee el atributo HTML «checked» y no el estado
    // real de la casilla, así que tras Espacio sigue diciendo «not checked». NVDA y VoiceOver leen
    // el estado real («marcada»): eso queda en las pruebas manuales del contrato. Aquí se comprueba
    // el estado en el DOM.
    await expect(contexto.canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' })).toBeChecked();
    await expect(await lector.tab()).toEqual(['checkbox, Encontrar la carpeta con las hojas, checked']);
    await expect(contexto.args.onChange).toHaveBeenCalledOnce();
  },
});
