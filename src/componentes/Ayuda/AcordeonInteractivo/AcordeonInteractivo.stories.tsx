import { expect, fn } from 'storybook/test';
import { comprobarFocoVisible, FOCO_BASE } from '../../../../.storybook/foco-visible';
import { iniciarLector } from '../../../../.storybook/lector-pantalla/lector';
import preview from '../../../../.storybook/preview';
import { AcordeonInteractivo } from './AcordeonInteractivo';

// Una historia por variante de «Estado» de Figma (mismo nombre) y una prueba por
// tecla del contrato (AcordeonInteractivo.a11y.json). El foco se fuerza con el addon
// de pseudoestados, solo en el botón.

const BOTON = '.retomo-acordeon__boton';

// El foco se pinta en la tarjeta: su borde pasa a 3 px. El outline transparente del botón solo se ve
// en el modo de contraste forzado, donde box-shadow no se pinta.
const FOCO_TARJETA = {
  borderColor: 'var(--semantic-color-focus)',
  boxShadow: 'inset 0 0 0 calc(var(--border-width-focus) - var(--border-width-default)) var(--semantic-color-focus)',
};
const FOCO_CONTRASTE_FORZADO = { outline: 'var(--border-width-focus) solid transparent' };

const PREGUNTA = '¿Cómo puedo continuar este paso?';
const RESPUESTA = 'Consulta la información del paso y los materiales que necesitas. Si lo completaste, marca su casilla.';

const meta = preview.meta({
  component: AcordeonInteractivo,
  tags: ['!autodocs'],
  args: { pregunta: PREGUNTA, respuesta: RESPUESTA, alCambiar: fn() },
  // Contexto de la pantalla: la sección «¿Necesitas ayuda?» con su h2, y el ancho de Figma.
  decorators: [
    (Story) => (
      <section aria-labelledby="necesitas-ayuda" style={{ maxInlineSize: 'calc(var(--size-control-md) * 6)' }}>
        <h2 id="necesitas-ayuda">¿Necesitas ayuda?</h2>
        <Story />
      </section>
    ),
  ],
});

export const Contraido = meta.story({
  name: 'Contraído',
  play: async ({ canvas, userEvent, args }) => {
    // Nombre exacto: el + no forma parte de él.
    const boton = canvas.getByRole('button', { name: PREGUNTA });
    await expect(canvas.getByRole('heading', { level: 3, name: PREGUNTA })).toBeVisible();
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByText(RESPUESTA)).not.toBeVisible();

    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await expect(boton).toHaveAttribute('aria-expanded', 'false');

    await userEvent.keyboard('{Enter}');
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText(RESPUESTA)).toBeVisible();
    await expect(boton).toHaveFocus();

    // Espacio hace lo mismo que Enter.
    await userEvent.keyboard('{Enter}');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard(' ');
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await expect(boton).toHaveFocus();
    await expect(args.alCambiar).toHaveBeenLastCalledWith(true);
  },
});

export const Expandido = meta.story({
  name: 'Expandido',
  args: { expandidoInicial: true },
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: PREGUNTA });
    const panel = canvas.getByText(RESPUESTA).parentElement!;
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await expect(boton).toHaveAttribute('aria-controls', panel.id);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).not.toBeVisible();
    await expect(boton).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(boton).toHaveFocus();
  },
});

export const ContraidoConFoco = meta.story({
  name: 'Contraído con foco',
  parameters: { pseudo: { focusVisible: BOTON } },
  play: async ({ canvas, userEvent, step }) => {
    const boton = canvas.getByRole('button', { name: PREGUNTA });
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await userEvent.tab();
    await comprobarFocoVisible({ control: boton, donde: boton.closest('.retomo-acordeon')!, indicador: FOCO_TARJETA, step });
    await comprobarFocoVisible({ control: boton, indicador: FOCO_CONTRASTE_FORZADO, step });
  },
});

export const ExpandidoConFoco = meta.story({
  name: 'Expandido con foco',
  args: { expandidoInicial: true },
  parameters: { pseudo: { focusVisible: BOTON } },
  play: async ({ canvas, userEvent, step }) => {
    const boton = canvas.getByRole('button', { name: PREGUNTA });
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await comprobarFocoVisible({ control: boton, donde: boton.closest('.retomo-acordeon')!, indicador: FOCO_TARJETA, step });
    await comprobarFocoVisible({ control: boton, indicador: FOCO_CONTRASTE_FORZADO, step });
  },
});

export const VariasPreguntas = meta.story({
  name: 'Varias preguntas',
  render: () => (
    <>
      <AcordeonInteractivo pregunta={PREGUNTA} respuesta={RESPUESTA} />
      <AcordeonInteractivo
        pregunta="¿Qué hago si me falta un material?"
        respuesta="Apunta lo que falta y sigue con los pasos que no lo necesitan."
      />
      <AcordeonInteractivo
        pregunta="¿Puedo dejarlo a medias?"
        respuesta="Sí. Al volver, Retomo te muestra los pasos que ya marcaste."
      />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    const [primera, segunda, tercera] = canvas.getAllByRole('button');
    await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(3);

    // Orden de Tab = orden de la página, en los dos sentidos.
    await userEvent.tab();
    await expect(primera).toHaveFocus();
    await userEvent.tab();
    await expect(segunda).toHaveFocus();
    await userEvent.tab();
    await expect(tercera).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(segunda).toHaveFocus();

    // Varias abiertas a la vez: expandir una no contrae las demás.
    await userEvent.click(primera);
    await userEvent.click(segunda);
    await expect(primera).toHaveAttribute('aria-expanded', 'true');
    await expect(segunda).toHaveAttribute('aria-expanded', 'true');
    await expect(tercera).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(primera);
    await expect(primera).toHaveAttribute('aria-expanded', 'false');
    await expect(segunda).toHaveAttribute('aria-expanded', 'true');
  },
});

export const RespuestaConEnlace = meta.story({
  name: 'Respuesta con enlace',
  args: {
    pregunta: '¿Dónde están los materiales?',
    respuesta: (
      <p>
        Están en la lista de la actividad. <a href="#materiales">Ver los materiales</a>
      </p>
    ),
  },
  play: async ({ canvas, userEvent, step }) => {
    const boton = canvas.getByRole('button', { name: '¿Dónde están los materiales?' });
    // Contraído: el enlace del panel no recibe el foco.
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await userEvent.tab();
    await expect(boton).not.toHaveFocus();
    await expect(canvas.queryByRole('link')).toBeNull();

    await userEvent.click(boton);
    await userEvent.tab();
    await comprobarFocoVisible({ control: canvas.getByRole('link', { name: 'Ver los materiales' }), indicador: FOCO_BASE, step });
  },
});

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: {
    pregunta: '¿Qué pasa con los pasos que marqué la última vez que abrí esta actividad en otro dispositivo?',
    respuesta:
      'Retomo guarda los pasos marcados cuando confirmas la actualización. Si los marcaste en otro dispositivo y confirmaste, aparecen aquí marcados; si no confirmaste, siguen pendientes.',
    expandidoInicial: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^¿Qué pasa con los pasos/ })).toBeVisible();
    await expect(canvas.getByText(/Retomo guarda los pasos marcados/)).toBeVisible();
  },
});

export const Reflujo = meta.story({
  name: 'Reflujo a 320 px',
  args: { expandidoInicial: true },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', { name: PREGUNTA });
    const tarjeta = boton.closest('.retomo-acordeon') as HTMLElement;
    await expect(tarjeta.scrollWidth).toBeLessThanOrEqual(tarjeta.clientWidth);
  },
});

// Lo que anunciaría un lector de pantalla (pestaña «Lector de pantalla»). Sigue la prueba manual del
// contrato con NVDA y VoiceOver; el lector virtual dice los roles en inglés.
export const LectorDePantalla = meta.story({
  name: 'Lector de pantalla',
  play: async (contexto) => {
    const lector = await iniciarLector(contexto);
    const boton = `button, ${PREGUNTA}, 1 control`;

    // Modo exploración: la pregunta está en la jerarquía de encabezados, como h3 bajo el h2.
    await expect(await lector.siguienteEncabezado()).toEqual(['heading, ¿Necesitas ayuda?, level 2']);
    await expect(await lector.siguienteEncabezado()).toEqual([`heading, ${PREGUNTA}, level 3`]);

    // Con Tab: nombre (sin el +), rol y estado.
    await expect(await lector.tab()).toEqual([`${boton}, not expanded`]);
    await lector.tecla('{Enter}');
    await expect(await lector.anunciarFoco()).toEqual([`${boton}, expanded`]);
    // En modo exploración, la respuesta se lee justo después de la pregunta.
    const leido = [];
    for (let i = 0; i < 5; i++) leido.push(...(await lector.siguiente()));
    await expect(leido).toEqual([
      PREGUNTA,
      `end of ${boton}, expanded`,
      `end of heading, ${PREGUNTA}, level 3`,
      'paragraph',
      RESPUESTA,
    ]);

    await lector.tecla(' ');
    await expect(await lector.anunciarFoco()).toEqual([`${boton}, not expanded`]);
    await expect(contexto.args.alCambiar).toHaveBeenLastCalledWith(false);
  },
});
