import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import contratoJson from '../Paso/CasillaYEtiqueta/CasillaYEtiqueta.a11y.json';
import contratoTarjetaJson from '../Tarjeta/Actividad/Actividad.a11y.json';
import { CriteriosWcag, OrigenFigma, PruebasManuales, TablaAtributos, TablaTeclado, type Contrato } from './bloques';

// Bloques que pintan el contrato de accesibilidad en las páginas de componentes.
// Se prueban con el contrato del Checkbox.
const contrato = contratoJson as Contrato;

const meta = preview.meta({
  component: OrigenFigma,
  tags: ['!autodocs'],
  args: { contrato },
});

export const Origen = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Paso / Casilla y etiqueta' })).toHaveAttribute(
      'href',
      'https://www.figma.com/design/OUjThXVPzo0oHoNTt2yRTE/Retomo?node-id=101-134',
    );
    await expect(canvas.getByRole('link', { name: 'Checkbox' })).toHaveAttribute('href', contrato.apg.url);
  },
});

export const OrigenSinFicha = meta.story({
  name: 'Origen sin ficha',
  args: {
    contrato: {
      ...contrato,
      figma: { ...contrato.figma, ficha: null, sinFicha: 'La persona decidió seguir con la descripción de Figma.' },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Sin ficha. La persona decidió seguir con la descripción de Figma.')).toBeVisible();
    await expect(canvas.queryAllByRole('link', { name: /Ficha completa/ })).toHaveLength(0);
    await expect(canvas.getByRole('link', { name: 'Paso / Casilla y etiqueta' })).toBeVisible();
  },
});

export const OrigenSinPatron = meta.story({
  name: 'Origen sin patrón propio',
  args: { contrato: contratoTarjetaJson as unknown as Contrato },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Sin patrón propio/)).toBeVisible();
    // Cada parte enlaza su página de la APG.
    for (const { patron, url } of contratoTarjetaJson.apg.partes)
      await expect(canvas.getByRole('link', { name: patron })).toHaveAttribute('href', url);
  },
});

export const Teclado = meta.story({
  render: () => <TablaTeclado contrato={contrato} />,
  play: async ({ canvas }) => {
    // Una fila por tecla del contrato, más la cabecera.
    await expect(canvas.getAllByRole('row')).toHaveLength(contrato.teclado.length + 1);
    await expect(canvas.getAllByRole('rowheader', { name: 'Espacio' })).toHaveLength(2);
  },
});

export const Atributos = meta.story({
  render: () => <TablaAtributos contrato={contrato} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: 'type="checkbox"' })).toBeVisible();
    await expect(canvas.getByText(/El número del paso/)).toBeVisible();
  },
});

export const Criterios = meta.story({
  render: () => <CriteriosWcag contrato={contrato} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: '2.5.8' })).toBeVisible();
    await expect(canvas.getByRole('table', { name: /no se aplica/ })).toBeVisible();
  },
});

export const Manuales = meta.story({
  name: 'Pruebas manuales',
  render: () => <PruebasManuales contrato={contrato} />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(contrato.pruebasManuales.length);
  },
});
