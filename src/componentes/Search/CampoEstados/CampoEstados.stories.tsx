import { useEffect, useRef, useState } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../../.storybook/lector-pantalla/lector';
import preview from '../../../../.storybook/preview';
import { Boton } from '../../Boton/RetomoSistema/RetomoSistema';
import { Search } from './CampoEstados';

// Una historia por variante de «Estado» de Figma (mismo nombre) y una prueba por
// tecla del contrato (CampoEstados.a11y.json). Hover y foco se fuerzan con el addon
// de pseudoestados, solo en el campo; «Foco» además pone el foco de verdad, para que se vea el cursor.

const CAMPO = '.retomo-search__campo';
const ETIQUETA = 'Busca una actividad';

// Si la ventana de Storybook no está activa, el navegador mueve el foco sin lanzar «focus» ni pintar
// :focus-visible (ver .storybook/lector-pantalla/lector.ts). Que la prueba no dependa de eso.
const ventanaActiva = () => document.hasFocus();

type Paso = (nombre: string, hacer: () => Promise<void>) => Promise<void> | void;

/**
 * El foco se ve. Con la ventana inactiva no se puede comprobar: en Storybook queda un paso que lo dice;
 * en la CLI y la CI (modo «test») la prueba falla, para que no pase sin haberse hecho.
 */
async function comprobarFocoVisible(elemento: Element, step: Paso) {
  if (ventanaActiva() || import.meta.env.MODE === 'test') await expect(elemento.matches(':focus-visible')).toBe(true);
  else await step('Foco visible SIN COMPROBAR: la ventana no está activa. Haz clic en la historia y repítela.', async () => {});
}

/** Avisa del foco como haría el navegador con la ventana activa: sin ello, lo escrito no llega al campo. */
function avisarDelFoco(elemento: Element) {
  if (ventanaActiva()) return;
  elemento.dispatchEvent(new FocusEvent('focus'));
  elemento.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
}

const meta = preview.meta({
  component: Search,
  tags: ['!autodocs'],
  args: { onBuscar: fn() },
  // El ancho de la pantalla «Elige una actividad».
  decorators: [(Story) => <div style={{ maxInlineSize: 'calc(var(--size-control-md) * 20)' }}><Story /></div>],
});

export const Normal = meta.story({
  name: 'Normal',
  play: async ({ canvas, userEvent, args, step }) => {
    const region = canvas.getByRole('search', { name: 'Buscar actividades' });
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    const boton = canvas.getByRole('button', { name: 'Buscar' });
    await expect(region).toContainElement(campo);
    await expect(campo).toHaveAccessibleDescription('Puedes buscar por palabras clave o por el nombre de una actividad.');
    await expect(campo).not.toHaveAttribute('placeholder');
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();

    // Orden: campo, botón; y de vuelta. El foco se ve en los dos recorridos.
    await userEvent.tab();
    await expect(campo).toHaveFocus();
    await comprobarFocoVisible(campo, step);
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await comprobarFocoVisible(boton, step);
    await userEvent.tab({ shift: true });
    await expect(campo).toHaveFocus();
    await comprobarFocoVisible(campo, step);

    // Campo vacío: búsqueda sin criterio.
    await userEvent.keyboard('{Enter}');
    await expect(args.onBuscar).toHaveBeenCalledWith('');
  },
});

export const Hover = meta.story({
  name: 'Hover',
  parameters: { pseudo: { hover: CAMPO } },
});

export const Foco = meta.story({
  name: 'Foco',
  parameters: { pseudo: { focusVisible: CAMPO } },
  // Foco real: el navegador muestra el cursor de inserción, como en la variante de Figma.
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('searchbox', { name: ETIQUETA })).toHaveFocus();
  },
});

export const ConTexto = meta.story({
  name: 'Con texto',
  args: { contenidoInicial: 'carpeta' },
  play: async ({ canvas, userEvent, args }) => {
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    await expect(campo).toHaveValue('carpeta');

    // Enter en el campo y clic, Enter o Espacio en «Buscar» hacen lo mismo; el foco se queda donde estaba.
    await userEvent.click(campo);
    await userEvent.keyboard('{Enter}');
    await expect(args.onBuscar).toHaveBeenLastCalledWith('carpeta');
    await expect(campo).toHaveFocus();

    const boton = canvas.getByRole('button', { name: 'Buscar' });
    await userEvent.click(boton);
    await expect(args.onBuscar).toHaveBeenCalledTimes(2);
    await expect(args.onBuscar).toHaveBeenLastCalledWith('carpeta');
    await expect(boton).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await expect(args.onBuscar).toHaveBeenCalledTimes(3);
    await expect(args.onBuscar).toHaveBeenLastCalledWith('carpeta');
    await expect(boton).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onBuscar).toHaveBeenCalledTimes(4);
    await expect(args.onBuscar).toHaveBeenLastCalledWith('carpeta');
    await expect(boton).toHaveFocus();
  },
});

export const Deshabilitado = meta.story({
  name: 'Deshabilitado',
  args: { deshabilitado: true },
  // Un control delante, para probar que Tab se salta el campo y el botón. En la documentación no hace falta.
  decorators: [
    (Story, { viewMode }) => (
      <>
        {viewMode !== 'docs' && (
          <p style={{ margin: 0, paddingBlockEnd: 'var(--space-18)' }}>
            <Boton etiqueta="Control anterior" tipo="Secundario" />
          </p>
        )}
        <Story />
      </>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    const boton = canvas.getByRole('button', { name: 'Buscar' });
    await expect(campo).toBeDisabled();
    await expect(boton).toBeDisabled();

    const anterior = canvas.getByRole('button', { name: 'Control anterior' });
    await userEvent.tab();
    await expect(anterior).toHaveFocus();
    await userEvent.tab();
    await expect(anterior).not.toHaveFocus();
    await expect(campo).not.toHaveFocus();
    await expect(boton).not.toHaveFocus();
  },
});

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: {
    etiqueta: 'Busca una actividad entre todas las que has empezado, las que tienes pendientes y las que ya terminaste durante este curso',
    ayuda:
      'Puedes buscar por palabras clave o por el nombre de una actividad. Si no recuerdas el nombre completo, escribe solo la parte que recuerdes, como «carpeta», «plantas» o «receta», y revisa la lista de resultados.',
    textoBoton: 'Buscar en todas las actividades de este curso',
    mensajeResultados: 'No hay actividades que coincidan con “https://ejemplo.com/actividadesdefotografiaparaprincipiantesyavanzados”. Prueba con otra palabra, con una más corta o muestra todas las actividades.',
  },
  play: async ({ canvas, canvasElement, args }) => {
    const documento = canvasElement.ownerDocument.documentElement;
    const campo = canvas.getByRole('searchbox', { name: args.etiqueta });
    const boton = canvas.getByRole('button', { name: args.textoBoton });
    const partes = [canvas.getByText(args.etiqueta!), canvas.getByText(args.ayuda!), boton, canvas.getByRole('status')];
    // A lo ancho de la pantalla y en 320 px: todo el texto se ve, dentro de su caja y sin desplazamiento horizontal.
    const search = canvasElement.querySelector<HTMLElement>('.retomo-search')!;
    for (const ancho of ['', 'calc(var(--size-control-md) * 6)']) {
      search.style.maxInlineSize = ancho;
      for (const parte of partes) {
        await expect(parte.scrollHeight).toBeLessThanOrEqual(parte.clientHeight);
        await expect(parte.scrollWidth).toBeLessThanOrEqual(parte.clientWidth);
        await expect(parte.getBoundingClientRect().right).toBeLessThanOrEqual(search.getBoundingClientRect().right + 1);
      }
      await expect(documento.scrollWidth).toBeLessThanOrEqual(documento.clientWidth);
    }
    // En estrecho, el botón queda debajo del campo, sin taparlo.
    await expect(boton.getBoundingClientRect().top).toBeGreaterThanOrEqual(campo.getBoundingClientRect().bottom);
    search.style.maxInlineSize = '';
  },
});

// Pantalla de ejemplo: lista de actividades, contador en la región de estado y
// «Mostrar todas las actividades» cuando no hay coincidencias.
const ACTIVIDADES = ['Preparar materiales', 'Organizar fotos', 'Cuidado de plantas', 'Guardar receta'];

// El mensaje incluye lo buscado: dos búsquedas con el mismo número de resultados dan textos distintos
// y el lector de pantalla anuncia las dos. Con la consulta vacía, solo la cantidad.
const mensaje = (n: number, consulta: string) => {
  if (n === 0) return `No hay actividades que coincidan con “${consulta}”.`;
  const cantidad = n === 1 ? '1 actividad encontrada' : `${n} actividades encontradas`;
  return consulta ? `${cantidad} para “${consulta}”` : cantidad;
};

function PantallaDeEjemplo({ contenidoInicial = '' }: { contenidoInicial?: string }) {
  const campo = useRef<HTMLInputElement>(null);
  const [consulta, setConsulta] = useState<string | null>(null);
  const [vuelta, setVuelta] = useState(0);
  // Si la región de estado está en la página y vacía cuando llega el mensaje, se anuncia.
  const [regionLista, setRegionLista] = useState(true);
  const resultado = ACTIVIDADES.filter((a) => a.toLowerCase().includes((consulta ?? '').toLowerCase()));

  // Tras «Mostrar todas las actividades», el campo vuelve vacío y recibe el foco. El Search se
  // vuelve a montar (key) para vaciar el campo, y con él su región de estado: primero aparece
  // vacía y luego se escribe el mensaje. Si naciera ya con el mensaje, los lectores no lo dirían.
  useEffect(() => {
    if (vuelta === 0) return;
    campo.current?.focus();
    setRegionLista(true);
  }, [vuelta]);

  return (
    <>
      <Search
        key={vuelta}
        ref={campo}
        contenidoInicial={vuelta === 0 ? contenidoInicial : ''}
        onBuscar={setConsulta}
        mensajeResultados={consulta === null || !regionLista ? '' : mensaje(resultado.length, consulta)}
      />
      {/* La separación de Figma entre el mensaje y la lista. Deja sitio al anillo de foco del botón. */}
      <div style={{ marginBlockStart: 'var(--space-20)' }}>
        {consulta !== null && resultado.length === 0 ? (
          <Boton
            etiqueta="Mostrar todas las actividades"
            tipo="Secundario"
            onClick={() => {
              setConsulta('');
              setRegionLista(false);
              setVuelta((v) => v + 1);
            }}
          />
        ) : (
          <ul aria-label="Actividades">
            {resultado.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export const Resultados = meta.story({
  name: 'Resultados',
  render: () => <PantallaDeEjemplo />,
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    const estado = canvas.getByRole('status');

    // Escribir no cambia ni la lista ni la región de estado.
    await userEvent.click(campo);
    avisarDelFoco(campo);
    await userEvent.keyboard('fotos');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    await expect(estado).toBeEmptyDOMElement();

    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    await expect(estado.textContent).toBe('1 actividad encontrada para “fotos”');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);

    // Otra búsqueda con el mismo número de resultados. Al escribir, el mensaje sigue siendo el de la
    // búsqueda hecha; al buscar, cambia en la misma región y hay algo nuevo que anunciar.
    await userEvent.clear(campo);
    await userEvent.type(campo, 'plantas');
    await expect(estado.textContent).toBe('1 actividad encontrada para “fotos”');
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    await expect(estado.textContent).toBe('1 actividad encontrada para “plantas”');
    await expect(canvas.getByRole('status')).toBe(estado);
    await expect(canvas.getByRole('listitem')).toHaveTextContent('Cuidado de plantas');

    // Borrar y buscar vacío descarta la búsqueda anterior.
    await userEvent.clear(campo);
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    await expect(estado.textContent).toBe('4 actividades encontradas');
  },
});

export const SinCoincidencias = meta.story({
  name: 'Sin coincidencias',
  render: () => <PantallaDeEjemplo contenidoInicial="bicicleta" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('No hay actividades que coincidan con “bicicleta”.');

    // El anillo de foco del botón sobresale 7 px: no llega al mensaje.
    const mostrarTodas = canvas.getByRole('button', { name: 'Mostrar todas las actividades' });
    const mensajeAbajo = canvas.getByRole('status').getBoundingClientRect().bottom;
    await expect(mostrarTodas.getBoundingClientRect().top - mensajeAbajo).toBeGreaterThan(7);

    await userEvent.click(mostrarTodas);
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    await expect(campo).toHaveValue('');
    await expect(campo).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('4 actividades encontradas');
  },
});

// Con teclado, Enter en «Mostrar todas las actividades» hace lo mismo que el clic. Va aparte y con el
// campo ya relleno: escribir de forma simulada en el campo recién creado falla si la ventana no tiene el foco.
export const SinCoincidenciasConTeclado = meta.story({
  name: 'Sin coincidencias con teclado',
  render: () => <PantallaDeEjemplo contenidoInicial="bicicleta" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('searchbox', { name: ETIQUETA })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('No hay actividades que coincidan con “bicicleta”.');

    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Mostrar todas las actividades' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    // Search se vuelve a montar: el campo es otro elemento.
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    await expect(campo).toHaveValue('');
    await expect(campo).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('4 actividades encontradas');
  },
});

export const Reflujo = meta.story({
  name: 'Reflujo a 320 px',
  args: { contenidoInicial: 'carpeta' },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvasElement }) => {
    const search = canvasElement.querySelector('.retomo-search') as HTMLElement;
    await expect(search.scrollWidth).toBeLessThanOrEqual(search.clientWidth);
  },
});

// Lo que anunciaría un lector de pantalla (pestaña «Lector de pantalla»). Sigue la prueba manual del
// contrato con NVDA y VoiceOver; el lector virtual dice los roles en inglés.
export const LectorDePantalla = meta.story({
  name: 'Lector de pantalla',
  render: () => <PantallaDeEjemplo />,
  play: async (contexto) => {
    const lector = await iniciarLector(contexto);
    const ayuda = 'Puedes buscar por palabras clave o por el nombre de una actividad.';
    // El lector lee el campo con su valor, si tiene: «searchbox, etiqueta, valor, ayuda».
    const campo = (valor = '') => ['searchbox', ETIQUETA, valor, ayuda].filter(Boolean).join(', ');

    // La región de búsqueda con su nombre (lista de regiones, D en NVDA).
    await expect(await lector.siguienteRegion()).toEqual(['search, Buscar actividades']);
    // El campo: etiqueta, rol y ayuda.
    await expect(await lector.tab()).toEqual([campo()]);
    // Escribir no anuncia resultados: la búsqueda se hace al enviar.
    await expect(await lector.escribir('fotos')).toEqual([]);
    // Al buscar, la región de estado anuncia el número de resultados una sola vez, sin mover el foco.
    await expect(await lector.tecla('{Enter}')).toEqual(['polite: 1 actividad encontrada para “fotos”']);
    await expect(await lector.anunciarFoco()).toEqual([campo('fotos')]);

    // Otra búsqueda con un solo resultado: también se anuncia, porque el mensaje dice lo buscado.
    await lector.paso('Borrar el campo y escribir «plantas»', async () => {
      await contexto.userEvent.clear(contexto.canvas.getByRole('searchbox'));
      await contexto.userEvent.keyboard('plantas');
    });
    await expect(await lector.tecla('{Enter}')).toEqual(['polite: 1 actividad encontrada para “plantas”']);

    // Sin coincidencias: se anuncia, y «Mostrar todas las actividades» devuelve el foco al campo.
    await lector.paso('Borrar el campo y escribir «bicicleta»', async () => {
      await contexto.userEvent.clear(contexto.canvas.getByRole('searchbox'));
      await contexto.userEvent.keyboard('bicicleta');
    });
    await expect(await lector.tecla('{Enter}')).toEqual([
      'polite: No hay actividades que coincidan con “bicicleta”.',
    ]);
    await lector.tab();
    await expect(await lector.tab()).toEqual(['button, Mostrar todas las actividades']);
    // Se anuncian el campo y el número de actividades. El orden depende de si la ventana tiene el
    // foco (CLI o Storybook abierto), así que no se comprueba.
    const alVolver = await lector.tecla('{Enter}');
    await expect(alVolver).toHaveLength(2);
    await expect(alVolver).toEqual(expect.arrayContaining([campo(), 'polite: 4 actividades encontradas']));
  },
});
