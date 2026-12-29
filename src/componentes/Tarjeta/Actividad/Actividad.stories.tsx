import { expect, fn } from 'storybook/test';
import { comprobarFocoVisible, FOCO_BOTON } from '../../../../.storybook/foco-visible';
import { iniciarLector } from '../../../../.storybook/lector-pantalla/lector';
import preview from '../../../../.storybook/preview';
import { Tarjeta, type TarjetaProps } from './Actividad';
import cuidadoDePlantas from './ilustraciones/cuidado-de-plantas.svg';
import guardarReceta from './ilustraciones/guardar-receta.svg';
import organizarFotos from './ilustraciones/organizar-fotos.svg';
import prepararMateriales from './ilustraciones/preparar-materiales.svg';

// Una historia por estado de la ficha 06 (mismo nombre) y una prueba por tecla del contrato
// (Actividad.a11y.json). Hover, foco y presionado se fuerzan solo en el botón.

const BOTON = '.retomo-boton';
const TITULO = 'Preparar materiales para la clase';

// Las cuatro actividades de la pantalla «Elige una actividad» de Figma.
const ACTIVIDADES: Omit<TarjetaProps, 'onRetomar'>[] = [
  { titulo: TITULO, descripcion: 'Reunir los materiales para la próxima clase.', ilustracion: prepararMateriales, estado: 'En progreso' },
  { titulo: 'Organizar fotos en una carpeta', descripcion: 'Seguir organizando fotografías de una salida.', ilustracion: organizarFotos, estado: 'En progreso' },
  { titulo: 'Preparar el cuidado de las plantas', descripcion: 'Organizar los materiales para cuidar las plantas.', ilustracion: cuidadoDePlantas, estado: 'Sin empezar' },
  { titulo: 'Guardar una receta familiar', descripcion: 'Actividad ya terminada; puedes consultar lo realizado.', ilustracion: guardarReceta, estado: 'Finalizada' },
];

/** La lista la pone la pantalla: <ul> con un <li> por tarjeta. Avisa con el título de la que se retoma. */
const alRetomar = fn();
function Lista({ actividades }: { actividades: typeof ACTIVIDADES }) {
  return (
    <ul role="list" style={{ display: 'grid', gap: 'var(--space-14)', margin: 0, padding: 0, listStyle: 'none' }}>
      {actividades.map((actividad) => (
        <li key={actividad.titulo}>
          <Tarjeta {...actividad} onRetomar={() => alRetomar(actividad.titulo)} />
        </li>
      ))}
    </ul>
  );
}

const meta = preview.meta({
  component: Tarjeta,
  tags: ['!autodocs'],
  // Uno a uno (no «...ACTIVIDADES[0]»): así el código de cada ejemplo lleva todas las props obligatorias.
  args: {
    titulo: TITULO,
    descripcion: 'Reunir los materiales para la próxima clase.',
    ilustracion: prepararMateriales,
    estado: 'En progreso',
    onRetomar: fn(),
  },
  beforeEach: () => {
    alRetomar.mockClear();
  },
  // Contexto de la pantalla: su h1 y el ancho aproximado de Figma. En la página de documentación no
  // va el h1: se repetiría en cada ejemplo y estorbaría al navegar por encabezados.
  decorators: [
    (Story, { viewMode }) => (
      <div style={{ maxInlineSize: 'calc(var(--size-control-md) * 20)' }}>
        {viewMode !== 'docs' && (
          <h1 style={{ font: 'var(--retomo-h1-font-weight) var(--retomo-h1-font-size) / var(--retomo-h1-line-height) var(--retomo-h1-font-family)' }}>Elige una actividad</h1>
        )}
        <Story />
      </div>
    ),
  ],
});

export const SinEmpezar = meta.story({
  name: 'Sin empezar',
  args: { estado: 'Sin empezar' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Sin empezar')).toBeVisible();
  },
});

export const EnProgreso = meta.story({
  name: 'En progreso',
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    // Artículo y encabezado con el mismo nombre; la ilustración decorativa no se expone.
    await expect(canvas.getByRole('article', { name: TITULO })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: TITULO })).toBeVisible();
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByText('En progreso')).toBeVisible();

    // La tarjeta no es interactiva: solo responde el botón.
    const ilustracion = canvasElement.querySelector('img')!;
    for (const parte of [canvas.getByText(TITULO), canvas.getByText(args.descripcion), canvas.getByText('En progreso'), ilustracion])
      await userEvent.click(parte);
    await expect(args.onRetomar).not.toHaveBeenCalled();
    const boton = canvas.getByRole('button', { name: `Retomar: ${TITULO}` });
    await expect(boton).toHaveTextContent(/^Retomar$/);
    await userEvent.click(boton);
    await expect(args.onRetomar).toHaveBeenCalledTimes(1);
  },
});

export const Finalizada = meta.story({
  name: 'Finalizada',
  args: { estado: 'Finalizada' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Finalizada')).toBeVisible();
  },
});

export const RetomarHover = meta.story({
  name: 'Retomar · Hover',
  parameters: { pseudo: { hover: BOTON } },
});

export const RetomarFoco = meta.story({
  name: 'Retomar · Foco',
  parameters: { pseudo: { focusVisible: BOTON } },
  play: async ({ canvas, userEvent, step }) => {
    await userEvent.tab();
    await comprobarFocoVisible({ control: canvas.getByRole('button', { name: `Retomar: ${TITULO}` }), indicador: FOCO_BOTON, step });
  },
});

export const RetomarPresionado = meta.story({
  name: 'Retomar · Presionado',
  parameters: { pseudo: { active: BOTON } },
});

export const ListaDeActividades = meta.story({
  name: 'Lista de actividades',
  render: () => <Lista actividades={ACTIVIDADES} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(4);

    // Todos dicen «Retomar», pero cada uno tiene su propio nombre accesible.
    const botones = ACTIVIDADES.map(({ titulo }) => canvas.getByRole('button', { name: `Retomar: ${titulo}` }));
    await expect(new Set(botones).size).toBe(4);

    // Tab pasa solo por los botones, en el orden de la lista, y Shift+Tab vuelve.
    for (const boton of botones) {
      await userEvent.tab();
      await expect(boton).toHaveFocus();
    }
    await userEvent.tab({ shift: true });
    await expect(botones[2]).toHaveFocus();

    // Cada botón retoma su propia actividad, con Enter y con Espacio, y la tarjeta no mueve el foco.
    await userEvent.keyboard('{Enter}');
    await expect(alRetomar).toHaveBeenLastCalledWith(ACTIVIDADES[2].titulo);
    await expect(botones[2]).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(' ');
    await expect(alRetomar).toHaveBeenLastCalledWith(ACTIVIDADES[1].titulo);
    await expect(botones[1]).toHaveFocus();
    await expect(alRetomar).toHaveBeenCalledTimes(2);
  },
});

export const OtroNivelDeEncabezado = meta.story({
  name: 'Otro nivel de encabezado',
  args: { nivelEncabezado: 3 },
  decorators: [
    (Story) => (
      <section aria-labelledby="pendientes">
        <h2 id="pendientes">Actividades pendientes</h2>
        <Story />
      </section>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 3, name: TITULO })).toBeVisible();
  },
});

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: {
    titulo: 'Preparar todos los materiales, las fotocopias y las autorizaciones para la excursión de fin de curso al museo de ciencias naturales',
    descripcion:
      'Reunir los materiales de cada grupo, comprobar que no falta ninguna autorización firmada, imprimir las fichas de la visita y dejarlo todo en la mesa de la entrada la tarde anterior.',
  },
  play: async ({ canvas, args }) => {
    const titulo = canvas.getByRole('heading', { level: 2, name: args.titulo });
    const descripcion = canvas.getByText(args.descripcion);
    const boton = canvas.getByRole('button', { name: `Retomar: ${args.titulo}` });
    // El texto se ve entero y el botón queda debajo, sin taparlo.
    for (const texto of [titulo, descripcion]) await expect(texto.scrollHeight).toBeLessThanOrEqual(texto.clientHeight);
    await expect(boton.getBoundingClientRect().top).toBeGreaterThanOrEqual(descripcion.getBoundingClientRect().bottom);
  },
});

export const Reflujo = meta.story({
  name: 'Reflujo a 320 px',
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  // La página de documentación no cambia de ancho: ahí la lista ocupa lo que deja una pantalla de 320 px.
  decorators: [
    (Story, { viewMode }) => (
      <div style={viewMode === 'docs' ? { maxInlineSize: 'calc(var(--size-control-md) * 6)' } : undefined}>
        <Story />
      </div>
    ),
  ],
  render: () => <Lista actividades={ACTIVIDADES.slice(0, 2)} />,
  play: async ({ canvas, canvasElement }) => {
    const tarjeta = canvas.getByRole('article', { name: TITULO });
    const ilustracion = tarjeta.querySelector('img')!;
    const titulo = canvas.getByRole('heading', { level: 2, name: TITULO });
    const descripcion = canvas.getByText(ACTIVIDADES[0].descripcion);
    const estado = tarjeta.querySelector('.retomo-tarjeta__estado')!;
    const boton = canvas.getByRole('button', { name: `Retomar: ${TITULO}` });
    // Sin desplazamiento horizontal: ilustración, textos y, al final, el estado y el botón.
    const documento = canvasElement.ownerDocument.documentElement;
    await expect(documento.scrollWidth).toBeLessThanOrEqual(documento.clientWidth);
    await expect(titulo.getBoundingClientRect().top).toBeGreaterThanOrEqual(ilustracion.getBoundingClientRect().bottom);
    await expect(descripcion.getBoundingClientRect().top).toBeGreaterThanOrEqual(titulo.getBoundingClientRect().bottom);
    for (const parte of [estado, boton])
      await expect(parte.getBoundingClientRect().top).toBeGreaterThanOrEqual(descripcion.getBoundingClientRect().bottom);
  },
});

// Lo que anunciaría un lector de pantalla (pestaña «Lector de pantalla»). Sigue la prueba manual del
// contrato con NVDA y VoiceOver; el lector virtual dice los roles en inglés.
export const LectorDePantalla = meta.story({
  name: 'Lector de pantalla',
  render: () => <Lista actividades={ACTIVIDADES} />,
  play: async (contexto) => {
    const lector = await iniciarLector(contexto);

    // Por encabezados: el lector empieza en el h1 y cada salto lleva a una actividad.
    for (const { titulo } of ACTIVIDADES)
      await expect(await lector.siguienteEncabezado()).toEqual([`heading, ${titulo}, level 2`]);

    // Con Tab: cada «Retomar» dice de qué actividad es.
    for (const { titulo } of ACTIVIDADES)
      await expect(await lector.tab()).toEqual([`button, Retomar: ${titulo}`]);
    await lector.tecla('{Enter}');
    await expect(alRetomar).toHaveBeenLastCalledWith('Guardar una receta familiar');
  },
});
