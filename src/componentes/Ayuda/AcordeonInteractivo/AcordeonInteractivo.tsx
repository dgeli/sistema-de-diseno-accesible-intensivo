import { useId, useState, type ReactNode } from 'react';
import './AcordeonInteractivo.css';

// Figma: «Ayuda / Acordeón interactivo» (101:170). Contrato: AcordeonInteractivo.a11y.json.
// Patrón APG Accordion: encabezado que contiene solo un <button> con aria-expanded y
// aria-controls; el panel va fuera y se oculta con hidden. Enter y Espacio los da el botón nativo.

export interface AcordeonInteractivoProps {
  /** Figma «Pregunta». Nombre accesible del botón y texto del encabezado. */
  pregunta: string;
  /** Figma «Respuesta». Texto o contenido (párrafos, enlaces) del panel. */
  respuesta: ReactNode;
  /** Estado expandido controlado. Si lo pasas, pasa también `alCambiar`. */
  expandido?: boolean;
  /** Estado expandido inicial cuando no está controlado. */
  expandidoInicial?: boolean;
  /** Se llama con el nuevo estado al activar la pregunta. */
  alCambiar?: (expandido: boolean) => void;
  /** Nivel del encabezado según la página. En «¿Necesitas ayuda?» (h2) es 3. */
  nivelEncabezado?: 2 | 3 | 4 | 5 | 6;
  /** Base de los id del botón y del panel. Si no se pasa, se genera una. */
  id?: string;
}

/** Un elemento del acordeón de ayuda: pregunta y respuesta. Cada uno es independiente. */
export function AcordeonInteractivo({
  pregunta,
  respuesta,
  expandido,
  expandidoInicial = false,
  alCambiar,
  nivelEncabezado = 3,
  id,
}: AcordeonInteractivoProps) {
  const idGenerado = useId();
  const idBase = id ?? `acordeon-${idGenerado}`;
  const [expandidoInterno, setExpandidoInterno] = useState(expandidoInicial);
  const abierto = expandido ?? expandidoInterno;
  const Encabezado = `h${nivelEncabezado}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  const alternar = () => {
    const nuevo = !abierto;
    if (expandido === undefined) setExpandidoInterno(nuevo);
    alCambiar?.(nuevo);
  };

  return (
    <div className="retomo-acordeon">
      <Encabezado className="retomo-acordeon__encabezado">
        <button
          type="button"
          id={`${idBase}-pregunta`}
          className="retomo-acordeon__boton"
          aria-expanded={abierto}
          aria-controls={`${idBase}-respuesta`}
          onClick={alternar}
        >
          <span className="retomo-acordeon__pregunta">{pregunta}</span>
          <span className="retomo-acordeon__indicador" aria-hidden="true">
            {abierto ? '−' : '+'}
          </span>
        </button>
      </Encabezado>
      <div id={`${idBase}-respuesta`} className="retomo-acordeon__panel" hidden={!abierto}>
        {typeof respuesta === 'string' ? <p>{respuesta}</p> : respuesta}
      </div>
    </div>
  );
}
