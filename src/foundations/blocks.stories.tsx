import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import { ColorPalette, MeasureTable, RoleTable, RuleGrid, TypeScale } from './blocks';

// Bloques que componen las páginas de Fundamentos. Cada historia comprueba que
// el bloque muestra los tokens de Figma con su nombre exacto.

const meta = preview.meta({
  component: ColorPalette,
  tags: ['!autodocs'],
});

export const PaletaMarca = meta.story({
  name: 'Paleta · Marca',
  args: { family: 'brand' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: /Marca \(brand\) · 3/ })).toBeVisible();
    await expect(canvas.getByText('brand/violet')).toBeVisible();
    await expect(canvas.getByText('--brand-violet')).toBeVisible();
  },
});

export const PaletaBordes = meta.story({
  name: 'Paleta · Bordes (alias)',
  args: { family: 'border' },
  play: async ({ canvas }) => {
    // 9 alias en la familia border: 8 de border/default y border/focus → text/primary
    await expect(canvas.getAllByText(/Alias de:/)).toHaveLength(9);
    // Ya no quedan bordes base con el mismo valor sin ser alias
    await expect(canvas.queryAllByText(/Mismo valor que:/)).toHaveLength(0);
  },
});

export const PaletaEstados = meta.story({
  name: 'Paleta · Estados',
  args: { family: 'status' },
  play: async ({ canvas }) => {
    // status/none-border es alias de border/default; ya no repite el valor de status/none-text
    await expect(canvas.getAllByText(/Alias de:/)).toHaveLength(1);
    await expect(canvas.queryAllByText(/Mismo valor que:/)).toHaveLength(0);
  },
});

export const Roles = meta.story({
  render: () => <RoleTable />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(12);
    await expect(canvas.getByRole('rowheader', { name: /^semantic\/color\/focus/ })).toBeVisible();
  },
});

export const Tipografia = meta.story({
  name: 'Tipografía',
  render: () => <TypeScale />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: /^Retomo \/ H1--/ })).toBeVisible();
    await expect(canvas.getByRole('rowheader', { name: /^Retomo \/ Code--/ })).toBeVisible();
    await expect(canvas.getAllByRole('row')).toHaveLength(29);
  },
});

export const Espaciado = meta.story({
  render: () => <MeasureTable group="space" />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(24);
  },
});

export const Radios = meta.story({
  render: () => <MeasureTable group="radius" />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(13);
  },
});

export const Tamanos = meta.story({
  name: 'Tamaños',
  render: () => <MeasureTable group="size" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: /^size\/target-min/ })).toBeVisible();
  },
});

export const Grosores = meta.story({
  render: () => <MeasureTable group="grosor" />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(7);
    await expect(canvas.getByRole('rowheader', { name: /^focus\/ring-width/ })).toBeVisible();
  },
});

export const Reglas = meta.story({
  render: () => (
    <RuleGrid
      rules={[
        { title: 'Foco visible', text: 'Indicador de foco claramente distinguible.', owners: 'Diseño, QA' },
        { title: 'Color', text: 'Colección «Retomo / Color».' },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Foco visible' })).toBeVisible();
    await expect(canvas.getByText('Responsables: Diseño, QA')).toBeVisible();
  },
});
