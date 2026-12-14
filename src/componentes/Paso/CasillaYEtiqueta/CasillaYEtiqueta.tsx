import { useId, type ChangeEvent } from 'react';
import './CasillaYEtiqueta.css';

// Figma: «Paso / Casilla y etiqueta» (101:134). Contrato: CasillaYEtiqueta.a11y.json.
// Patrón APG Checkbox con <input type="checkbox"> nativo: Tab y Espacio los da el navegador.

export interface CasillaYEtiquetaProps {
  /** Figma «Número». Se ve, pero no forma parte del nombre accesible: la posición la da el `<ol>`. */
  numero: string;
  /** Figma «Texto». Etiqueta visible y nombre accesible de la casilla. */
  texto: string;
  /** Estado marcado controlado. Si lo pasas, pasa también `onChange`. */
  marcado?: boolean;
  /** Estado marcado inicial cuando la casilla no está controlada. */
  marcadoInicial?: boolean;
  /** Saca la casilla del orden de Tab y la anuncia como no disponible. */
  deshabilitado?: boolean;
  /** `id` del input. Si no se pasa, se genera uno. */
  id?: string;
  /** `name` del input, para formularios. */
  name?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

/**
 * Un paso de la lista de pasos: número, casilla y etiqueta.
 * Es un `<li>`: va dentro del `<ol>` que pone la pantalla.
 */
export function CasillaYEtiqueta({
  numero,
  texto,
  marcado,
  marcadoInicial = false,
  deshabilitado = false,
  id,
  name,
  onChange,
}: CasillaYEtiquetaProps) {
  const idGenerado = useId();
  const idCasilla = id ?? `casilla-${idGenerado}`;
  const controlado = marcado !== undefined;

  return (
    <li className="retomo-casilla-y-etiqueta">
      <span className="retomo-casilla-y-etiqueta__numero" aria-hidden="true">
        {numero}
      </span>
      <span className="retomo-casilla-y-etiqueta__control">
        <input
          className="retomo-casilla-y-etiqueta__casilla"
          type="checkbox"
          id={idCasilla}
          name={name}
          checked={controlado ? marcado : undefined}
          defaultChecked={controlado ? undefined : marcadoInicial}
          disabled={deshabilitado}
          onChange={onChange}
        />
        <span className="retomo-casilla-y-etiqueta__marca" aria-hidden="true">
          ✓
        </span>
      </span>
      <label className="retomo-casilla-y-etiqueta__etiqueta" htmlFor={idCasilla}>
        {texto}
      </label>
    </li>
  );
}
