import { useEffect, useRef, useState } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../../../../.storybook/preview';
import { Boton } from '../../Boton/RetomoSistema/RetomoSistema';
import { Search } from './CampoEstados';

// Una historia por variante de «Estado» de Figma (mismo nombre) y una prueba por
// tecla del contrato (CampoEstados.a11y.json). Hover y foco se fuerzan con el addon
// de pseudoestados, solo en el campo.

const CAMPO = '.retomo-search__campo';
const ETIQUETA = 'Busca una actividad';

const meta = preview.meta({
  component: Search,
  tags: ['!autodocs'],
  args: { onBuscar: fn() },
  // El ancho de la pantalla «Elige una actividad».
  decorators: [(Story) => <div style={{ maxInlineSize: 'calc(var(--size-control-md) * 20)' }}><Story /></div>],
});

export const Normal = meta.story({
  name: 'Normal',
  play: async ({ canvas, userEvent, args }) => {
    const region = canvas.getByRole('search', { name: 'Buscar actividades' });
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    const boton = canvas.getByRole('button', { name: 'Buscar' });
    await expect(region).toContainElement(campo);
    await expect(campo).toHaveAccessibleDescription('Puedes buscar por palabras clave o por el nombre de una actividad.');
    await expect(campo).not.toHaveAttribute('placeholder');
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();

    // Orden: campo, botón; y de vuelta.
    await userEvent.tab();
    await expect(campo).toHaveFocus();
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(campo).toHaveFocus();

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
});

export const ConTexto = meta.story({
  name: 'Con texto',
  args: { contenidoInicial: 'carpeta' },
  play: async ({ canvas, userEvent, args }) => {
    const campo = canvas.getByRole('searchbox', { name: ETIQUETA });
    await expect(campo).toHaveValue('carpeta');

    // Enter en el campo y clic en «Buscar» hacen lo mismo; el foco se queda donde estaba.
    await userEvent.click(campo);
    await userEvent.keyboard('{Enter}');
    await expect(args.onBuscar).toHaveBeenLastCalledWith('carpeta');
    await expect(campo).toHaveFocus();

    const boton = canvas.getByRole('button', { name: 'Buscar' });
    await userEvent.click(boton);
    await expect(args.onBuscar).toHaveBeenCalledTimes(2);
    await expect(args.onBuscar).toHaveBeenLastCalledWith('carpeta');
    await expect(boton).toHaveFocus();
  },
});

export const Deshabilitado = meta.story({
  name: 'Deshabilitado',
  args: { deshabilitado: true },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('searchbox', { name: ETIQUETA })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Buscar' })).toBeDisabled();
    await userEvent.tab();
    await expect(canvas.getByRole('searchbox', { name: ETIQUETA })).not.toHaveFocus();
  },
});

// Pantalla de ejemplo: lista de actividades, contador en la región de estado y
// «Mostrar todas las actividades» cuando no hay coincidencias.
const ACTIVIDADES = ['Preparar materiales', 'Organizar fotos', 'Cuidado de plantas', 'Guardar receta'];

const mensaje = (n: number) => (n === 1 ? '1 actividad encontrada' : `${n} actividades encontradas`);

function PantallaDeEjemplo({ contenidoInicial = '' }: { contenidoInicial?: string }) {
  const campo = useRef<HTMLInputElement>(null);
  const [consulta, setConsulta] = useState<string | null>(null);
  const [vuelta, setVuelta] = useState(0);
  const resultado = ACTIVIDADES.filter((a) => a.toLowerCase().includes((consulta ?? '').toLowerCase()));

  // Tras «Mostrar todas las actividades», el campo vuelve vacío y recibe el foco.
  useEffect(() => {
    if (vuelta > 0) campo.current?.focus();
  }, [vuelta]);

  return (
    <>
      <Search
        key={vuelta}
        ref={campo}
        contenidoInicial={vuelta === 0 ? contenidoInicial : ''}
        onBuscar={setConsulta}
        mensajeResultados={consulta === null ? '' : resultado.length ? mensaje(resultado.length) : 'No hay actividades que coincidan con tu búsqueda.'}
      />
      {consulta !== null && resultado.length === 0 ? (
        <Boton
          etiqueta="Mostrar todas las actividades"
          tipo="Secundario"
          onClick={() => {
            setConsulta('');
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
    await userEvent.type(campo, 'fotos');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    await expect(estado).toBeEmptyDOMElement();

    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    await expect(estado).toHaveTextContent('1 actividad encontrada');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);

    // Borrar y buscar vacío descarta la búsqueda anterior.
    await userEvent.clear(campo);
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    await expect(estado).toHaveTextContent('4 actividades encontradas');
  },
});

export const SinCoincidencias = meta.story({
  name: 'Sin coincidencias',
  render: () => <PantallaDeEjemplo contenidoInicial="bicicleta" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('No hay actividades que coincidan con tu búsqueda.');

    await userEvent.click(canvas.getByRole('button', { name: 'Mostrar todas las actividades' }));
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
