import type { StoryContext } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../../.storybook/lector-pantalla/lector';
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

// El anillo va separado del botón: pegado al violeta no se distinguiría (1,45:1).
const comprobarAnillo = async ({ canvas, userEvent }: Pick<StoryContext, 'canvas' | 'userEvent'>) => {
  const boton = canvas.getByRole('button');
  await userEvent.tab();
  await expect(boton).toHaveFocus();
  const estilo = getComputedStyle(boton);
  await expect(estilo.outlineStyle).toBe('solid');
  await expect(estilo.outlineWidth).toBe(estilo.getPropertyValue('--border-width-focus-control'));
  await expect(estilo.outlineOffset).toBe(estilo.getPropertyValue('--focus-control-offset'));
  await expect(estilo.boxShadow).not.toBe('none');
};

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
  play: comprobarAnillo,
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
  play: comprobarAnillo,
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

// Lo que anunciaría un lector de pantalla (pestaña «Lector de pantalla»). Sigue la prueba manual del
// contrato con NVDA y VoiceOver; el lector virtual dice los roles en inglés.
export const LectorDePantalla = meta.story({
  name: 'Lector de pantalla',
  render: (args) => (
    <>
      <Boton {...args} />
      <Boton etiqueta="Buscar" nombreAccesible="Buscar actividades" />
      <Boton etiqueta="Guardar los pasos" tipo="Secundario" deshabilitado />
    </>
  ),
  play: async (contexto) => {
    const lector = await iniciarLector(contexto);
    await expect(await lector.tab()).toEqual(['button, Retomar']);
    // Activarlo no cambia lo que se anuncia: no es un conmutador (sin aria-pressed).
    await lector.tecla('{Enter}');
    await expect(await lector.anunciarFoco()).toEqual(['button, Retomar']);
    await expect(contexto.args.onClick).toHaveBeenCalledOnce();
    // El nombre accesible empieza por la etiqueta visible.
    await expect(await lector.tab()).toEqual(['button, Buscar actividades']);
    // El deshabilitado no recibe el foco, pero se encuentra en modo exploración.
    await expect(await lector.siguiente()).toEqual(['Buscar']);
    await lector.siguiente();
    await expect(await lector.siguiente()).toEqual(['button, Guardar los pasos, disabled']);
  },
});
