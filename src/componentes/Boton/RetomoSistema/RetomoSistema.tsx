import type { ButtonHTMLAttributes } from 'react';
import './RetomoSistema.css';

// Figma: «Botón / Retomo · sistema» (102:135). Contrato: RetomoSistema.a11y.json.
// Patrón APG Button con <button> nativo: Enter, Espacio, foco y función sin ARIA.
// Hover, foco y presionado son :hover, :focus-visible y :active.

export interface BotonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'disabled' | 'aria-label'> {
  /** Figma «Etiqueta». Texto visible y nombre accesible. */
  etiqueta: string;
  /** Figma «Tipo». */
  tipo?: 'Primario' | 'Secundario';
  /** Solo cuando la acción no es operable: el botón sale del orden de Tab. */
  deshabilitado?: boolean;
  /**
   * Figma «Nombre accesible · handoff». Solo si el texto visible no basta; debe
   * empezar por la etiqueta visible (WCAG 2.5.3), p. ej. «Buscar actividades».
   */
  nombreAccesible?: string;
  /** «button» por defecto, para no enviar formularios sin querer. */
  type?: 'button' | 'submit' | 'reset';
}

/** Botón del sistema Retomo. */
export function Boton({
  etiqueta,
  tipo = 'Primario',
  deshabilitado = false,
  nombreAccesible,
  type = 'button',
  className,
  ...resto
}: BotonProps) {
  if (import.meta.env.DEV && nombreAccesible && !nombreAccesible.startsWith(etiqueta)) {
    console.warn(`Boton: el nombre accesible «${nombreAccesible}» debe empezar por la etiqueta visible «${etiqueta}» (WCAG 2.5.3).`);
  }
  const clases = ['retomo-boton', `retomo-boton--${tipo === 'Primario' ? 'primario' : 'secundario'}`, className]
    .filter(Boolean)
    .join(' ');
  return (
    <button {...resto} type={type} className={clases} disabled={deshabilitado} aria-label={nombreAccesible}>
      {etiqueta}
    </button>
  );
}
