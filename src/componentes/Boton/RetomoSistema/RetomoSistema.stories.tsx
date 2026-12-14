import { expect, fn } from 'storybook/test';
import preview from '../../../../.storybook/preview';
import { Boton } from './RetomoSistema';

// Una historia por variante de Figma (mismo nombre) y una prueba por tecla del
// contrato (RetomoSistema.a11y.json). Hover, foco y presionado se fuerzan con el addon
// de pseudoestados, solo en el botón.

const BOTON = '.retomo-boton';

const meta = preview.meta({
  component: Boton,
  tags: ['!autodocs'],
  args: { etiqueta: 'Retomar', tipo: 'Primario', onClick: fn() },
});

export const PrimarioNormal = meta.story({
  name: 'Tipo=Primario, Estado=Normal',
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Retomar' });
    await expect(boton).toHaveAttribute('type', 'button');

    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
    await expect(boton).toHaveFocus();
  },
});

export const PrimarioHover = meta.story({
  name: 'Tipo=Primario, Estado=Hover',
  parameters: { pseudo: { hover: BOTON } },
});

export const PrimarioFoco = meta.story({
  name: 'Tipo=Primario, Estado=Foco',
  parameters: { pseudo: { focusVisible: BOTON } },
});

export const PrimarioPresionado = meta.story({
  name: 'Tipo=Primario, Estado=Presionado',
  parameters: { pseudo: { active: BOTON } },
  play: async ({ canvas }) => {
    // Presionado es momentáneo: no es un conmutador.
    await expect(canvas.getByRole('button')).not.toHaveAttribute('aria-pressed');
  },
});

export const PrimarioDeshabilitado = meta.story({
  name: 'Tipo=Primario, Estado=Deshabilitado',
  args: { deshabilitado: true },
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Retomar' });
    await expect(boton).toBeDisabled();
    await userEvent.tab();
    await expect(boton).not.toHaveFocus();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const SecundarioNormal = meta.story({
  name: 'Tipo=Secundario, Estado=Normal',
  args: { tipo: 'Secundario', etiqueta: 'Elige una actividad' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Elige una actividad' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

export const SecundarioHover = meta.story({
  name: 'Tipo=Secundario, Estado=Hover',
  args: { tipo: 'Secundario', etiqueta: 'Elige una actividad' },
  parameters: { pseudo: { hover: BOTON } },
});

export const SecundarioFoco = meta.story({
  name: 'Tipo=Secundario, Estado=Foco',
  args: { tipo: 'Secundario', etiqueta: 'Elige una actividad' },
  parameters: { pseudo: { focusVisible: BOTON } },
});

export const SecundarioPresionado = meta.story({
  name: 'Tipo=Secundario, Estado=Presionado',
  args: { tipo: 'Secundario', etiqueta: 'Retomar' },
  parameters: { pseudo: { active: BOTON } },
});

export const SecundarioDeshabilitado = meta.story({
  name: 'Tipo=Secundario, Estado=Deshabilitado',
  args: { tipo: 'Secundario', etiqueta: 'Elige una actividad', deshabilitado: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
  },
});

export const ConNombreAccesible = meta.story({
  name: 'Con nombre accesible',
  args: { etiqueta: 'Buscar', nombreAccesible: 'Buscar actividades', type: 'submit' },
  play: async ({ canvas }) => {
    // El nombre empieza por la etiqueta visible (2.5.3).
    const boton = canvas.getByRole('button', { name: 'Buscar actividades' });
    await expect(boton).toHaveTextContent('Buscar');
    await expect(boton).toHaveAttribute('type', 'submit');
  },
});

export const EtiquetaLarga = meta.story({
  name: 'Etiqueta larga',
  args: { etiqueta: 'Guardar los pasos marcados y volver a la lista de actividades' },
  decorators: [(Story) => <div style={{ maxInlineSize: 'calc(var(--size-control-md) * 5)' }}><Story /></div>],
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button');
    await expect(boton.scrollWidth).toBeLessThanOrEqual(boton.clientWidth);
  },
});
