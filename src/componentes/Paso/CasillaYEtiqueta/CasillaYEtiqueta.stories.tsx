import { expect, fn } from 'storybook/test';
import preview from '../../../../.storybook/preview';
import { CasillaYEtiqueta } from './CasillaYEtiqueta';

// Una historia por variante de «Estado» de Figma (mismo nombre) y una prueba por
// tecla del contrato (CasillaYEtiqueta.a11y.json). Hover y foco se fuerzan con el
// addon de pseudoestados: la componente no tiene props de estado visual.

// Los pseudoestados se fuerzan solo en la casilla: con `true` se aplicarían a todo
// (también al foco global de index.css en la lista).
const CASILLA = '.retomo-casilla-y-etiqueta__casilla';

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
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Preparar el cuaderno' })).toBeChecked();
  },
});

export const SinMarcarConFoco = meta.story({
  name: 'Sin marcar con foco',
  args: { numero: '3.', texto: 'Encontrar la carpeta con las hojas' },
  parameters: { pseudo: { focusVisible: CASILLA } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Encontrar la carpeta con las hojas' })).not.toBeChecked();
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
