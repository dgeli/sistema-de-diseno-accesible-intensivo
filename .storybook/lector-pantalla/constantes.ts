// Nombres compartidos entre la vista previa (donde corren las pruebas) y la interfaz de Storybook
// (donde está la pestaña «Lector de pantalla»).

export const ADDON_ID = 'retomo/lector-pantalla';
export const PANEL_ID = `${ADDON_ID}/panel`;

/** La vista previa manda el registro completo de una historia cada vez que cambia. */
export const EVENTO_REGISTRO = `${ADDON_ID}/registro`;

/** Un paso de la prueba: lo que hizo la persona y lo que diría el lector. */
export interface PasoLector {
  /** Lo que se hizo, en palabras: «Tab», «Enter», «Lectura de la historia»… */
  accion: string;
  /** Las frases que anuncia el lector tras esa acción, en orden. */
  frases: string[];
}

export interface RegistroLector {
  storyId: string;
  /** «prueba»: pasos escritos en el play de la historia. «lectura»: recorrido automático. */
  tipo: 'prueba' | 'lectura';
  pasos: PasoLector[];
}
