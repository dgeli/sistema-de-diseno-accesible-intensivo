import { expect, fn } from 'storybook/test';
import preview from '../../../../.storybook/preview';
import { AcordeonInteractivo } from './AcordeonInteractivo';

// Una historia por variante de «Estado» de Figma (mismo nombre) y una prueba por
// tecla del contrato (AcordeonInteractivo.a11y.json). El foco se fuerza con el addon
// de pseudoestados, solo en el botón.

const BOTON = '.retomo-acordeon__boton';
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
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: PREGUNTA })).toHaveAttribute('aria-expanded', 'false');
  },
});

export const ExpandidoConFoco = meta.story({
  name: 'Expandido con foco',
  args: { expandidoInicial: true },
  parameters: { pseudo: { focusVisible: BOTON } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: PREGUNTA })).toHaveAttribute('aria-expanded', 'true');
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
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: '¿Dónde están los materiales?' });
    // Contraído: el enlace del panel no recibe el foco.
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await userEvent.tab();
    await expect(boton).not.toHaveFocus();
    await expect(canvas.queryByRole('link')).toBeNull();

    await userEvent.click(boton);
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Ver los materiales' })).toHaveFocus();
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
