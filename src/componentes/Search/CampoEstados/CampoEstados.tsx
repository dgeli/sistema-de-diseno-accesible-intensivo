import { useId, useState, type FormEvent, type Ref } from 'react';
import { Boton } from '../../Boton/RetomoSistema/RetomoSistema';
import './CampoEstados.css';

// Figma: «Search / Campo · estados» (112:127) y ficha 03. Contrato: CampoEstados.a11y.json.
// Patrón completo de la ficha: form role="search" con nombre, label, input type="search"
// con ayuda (aria-describedby), botón «Buscar» (submit) y una región role="status"
// siempre presente. Escribir no cambia nada: la búsqueda se ejecuta al enviar.

export interface SearchProps {
  /** Etiqueta visible del campo. */
  etiqueta?: string;
  /** Instrucción permanente bajo el campo. */
  ayuda?: string;
  /** Etiqueta del botón de envío. */
  textoBoton?: string;
  /** Nombre de la región de búsqueda (aria-label del form). */
  nombreRegion?: string;
  /** Figma «Contenido»: valor inicial del campo. */
  contenidoInicial?: string;
  /** Se llama al enviar (Enter o «Buscar») con la consulta sin espacios sobrantes. */
  onBuscar?: (consulta: string) => void;
  /**
   * Mensaje de la región de estado. Lo pone la pantalla. Que incluya lo buscado, p. ej.
   * «1 actividad encontrada para “plantas”»: si el texto no cambia entre dos búsquedas, el lector
   * de pantalla no anuncia la segunda.
   */
  mensajeResultados?: string;
  /** Solo cuando de verdad no se puede buscar. */
  deshabilitado?: boolean;
  /** Base de los id. Si no se pasa, se genera una. */
  id?: string;
  /** Ref al campo, para devolverle el foco (p. ej. tras «Mostrar todas las actividades»). */
  ref?: Ref<HTMLInputElement>;
}

/** Search de Retomo: etiqueta, campo, ayuda, botón «Buscar» y región de estado. */
export function Search({
  etiqueta = 'Busca una actividad',
  ayuda = 'Puedes buscar por palabras clave o por el nombre de una actividad.',
  textoBoton = 'Buscar',
  nombreRegion = 'Buscar actividades',
  contenidoInicial = '',
  onBuscar,
  mensajeResultados = '',
  deshabilitado = false,
  id,
  ref,
}: SearchProps) {
  const idGenerado = useId();
  const idBase = id ?? `search-${idGenerado}`;
  const [contenido, setContenido] = useState(contenidoInicial);

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    onBuscar?.(contenido.trim());
  };

  return (
    <div className="retomo-search" data-con-texto={contenido !== '' || undefined}>
      <form role="search" aria-label={nombreRegion} className="retomo-search__formulario" onSubmit={enviar}>
        <label htmlFor={`${idBase}-campo`} className="retomo-search__etiqueta">
          {etiqueta}
        </label>
        <div className="retomo-search__fila">
          <input
            ref={ref}
            id={`${idBase}-campo`}
            type="search"
            className="retomo-search__campo"
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
            aria-describedby={`${idBase}-ayuda`}
            disabled={deshabilitado}
          />
          <Boton etiqueta={textoBoton} type="submit" deshabilitado={deshabilitado} />
        </div>
        <p id={`${idBase}-ayuda`} className="retomo-search__ayuda">
          {ayuda}
        </p>
      </form>
      <p role="status" aria-atomic="true" className="retomo-search__estado">
        {mensajeResultados}
      </p>
    </div>
  );
}
