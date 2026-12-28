import { useId } from 'react';
import { Boton } from '../../Boton/RetomoSistema/RetomoSistema';
import './Actividad.css';

// Figma: «Tarjeta / Actividad» (88:19). Contrato: Actividad.a11y.json.
// La tarjeta no es un widget: es un <article> con el nombre de su título. Solo «Retomar»
// (patrón APG Button, componente Boton) recibe el foco y se activa.

export interface TarjetaProps {
  /** Figma «Título». Encabezado, nombre de la tarjeta y parte del nombre accesible de «Retomar». */
  titulo: string;
  /** Figma «Descripción». Frase breve que recuerda en qué consiste la actividad. */
  descripcion: string;
  /** Figma «Ilustración · elegir». Dirección de la imagen. Es decorativa: lleva alt vacío. */
  ilustracion: string;
  /** Figma «Estado · componente». Progreso guardado de la actividad, como texto visible. */
  estado: 'Sin empezar' | 'En progreso' | 'Finalizada';
  /** Se llama al activar «Retomar». La pantalla abre la actividad y lleva el foco a su encabezado principal. */
  onRetomar: () => void;
  /** Nivel del encabezado según la página. En «Elige una actividad» (h1) es 2. */
  nivelEncabezado?: 2 | 3 | 4 | 5 | 6;
}

const CLASE_ESTADO = {
  'Sin empezar': 'sin-empezar',
  'En progreso': 'en-progreso',
  Finalizada: 'finalizada',
} as const;

/**
 * Una actividad de la lista, con su estado y la acción «Retomar».
 * Es un `<article>`: va dentro de un `<li>` de la lista de actividades.
 */
export function Tarjeta({ titulo, descripcion, ilustracion, estado, onRetomar, nivelEncabezado = 2 }: TarjetaProps) {
  const idTitulo = `tarjeta-${useId()}`;
  const Encabezado = `h${nivelEncabezado}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  return (
    <article className="retomo-tarjeta" aria-labelledby={idTitulo}>
      <img className="retomo-tarjeta__ilustracion" src={ilustracion} alt="" />
      <div className="retomo-tarjeta__contenido">
        <Encabezado id={idTitulo} className="retomo-tarjeta__titulo">
          {titulo}
        </Encabezado>
        <p className="retomo-tarjeta__descripcion">{descripcion}</p>
        <div className="retomo-tarjeta__pie">
          <p className={`retomo-tarjeta__estado retomo-tarjeta__estado--${CLASE_ESTADO[estado]}`}>{estado}</p>
          {/* Con varias tarjetas, el título distingue cada «Retomar» (2.4.6 y 2.5.3). */}
          <Boton etiqueta="Retomar" nombreAccesible={`Retomar: ${titulo}`} onClick={() => onRetomar()} />
        </div>
      </div>
    </article>
  );
}
