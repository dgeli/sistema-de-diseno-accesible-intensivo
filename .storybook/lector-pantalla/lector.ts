// Pruebas con lector de pantalla dentro de las historias.
//
// Usa el lector de pantalla virtual de Guidepup (@guidepup/virtual-screen-reader): lee el árbol de
// accesibilidad del navegador como un lector y escribe lo que anunciaría. No es NVDA ni VoiceOver:
// los roles y estados salen en inglés («button», «not expanded») y no imita las diferencias entre
// lectores. Sirve para fijar qué se anuncia y detectar cambios en cada prueba; las pruebas con
// lectores reales siguen en «pruebasManuales» de cada contrato.
//
// Cada paso se manda a la pestaña «Lector de pantalla» de Storybook.
import { Virtual } from '@guidepup/virtual-screen-reader';
import { addons } from 'storybook/preview-api';
import { EVENTO_REGISTRO, type PasoLector, type RegistroLector } from './constantes';

interface ContextoHistoria {
  canvasElement: HTMLElement;
  id: string;
  userEvent: {
    tab: (opciones?: { shift?: boolean }) => Promise<void>;
    keyboard: (texto: string) => Promise<void>;
  };
}

/** Manda el registro a la pestaña. En la CLI (Vitest) no hay pestaña y no pasa nada. */
export function enviarRegistro(registro: RegistroLector) {
  try {
    if (addons.hasChannel()) addons.getChannel().emit(EVENTO_REGISTRO, registro);
  } catch {
    // Sin canal no hay pestaña que actualizar.
  }
}

/** Lectores abiertos por los play: se apagan al terminar la historia aunque la prueba falle. */
const activos = new Set<Virtual>();

export async function detenerLectores() {
  for (const virtual of activos) await virtual.stop();
  activos.clear();
}

/** Da tiempo a que el lector procese los cambios del DOM (regiones vivas, aria-expanded…). */
const esperar = () => new Promise((resolver) => setTimeout(resolver, 50));

/**
 * Arranca el lector sobre la historia. Uso en un play:
 *
 *   const lector = await iniciarLector(contexto);
 *   await expect(await lector.tab()).toEqual(['button, Retomar']);
 */
export async function iniciarLector({ canvasElement, id, userEvent }: ContextoHistoria) {
  const virtual = new Virtual();
  await virtual.start({ container: canvasElement });
  activos.add(virtual);
  await virtual.clearSpokenPhraseLog();
  const pasos: PasoLector[] = [];
  const enviar = () => enviarRegistro({ storyId: id, tipo: 'prueba', pasos: pasos.map((p) => ({ ...p })) });

  /** Hace una acción y devuelve lo que el lector anuncia a continuación. */
  async function paso(accion: string, hacer: () => Promise<unknown>): Promise<string[]> {
    await virtual.clearSpokenPhraseLog();
    const documento = canvasElement.ownerDocument;
    const focoAntes = documento.activeElement;
    let huboFocusin = false;
    const marcar = () => {
      huboFocusin = true;
    };
    canvasElement.addEventListener('focusin', marcar);
    try {
      await hacer();
    } finally {
      canvasElement.removeEventListener('focusin', marcar);
    }
    // Si la ventana de Storybook no está activa (estás en el panel, o en otra aplicación), el navegador
    // mueve el foco sin lanzar «focus» ni «focusin». Sin ellos el lector no anuncia el elemento y
    // userEvent no prepara el campo (React no recibiría lo que se escribe). Se lanzan a mano, como
    // haría el navegador con la ventana activa.
    const focoAhora = documento.activeElement;
    if (focoAhora && focoAhora !== focoAntes && !huboFocusin && canvasElement.contains(focoAhora)) {
      focoAhora.dispatchEvent(new FocusEvent('focus'));
      focoAhora.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    }
    await esperar();
    const frases = await virtual.spokenPhraseLog();
    pasos.push({ accion, frases });
    enviar();
    return frases;
  }

  return {
    paso,
    /** Tab o Mayús + Tab con el teclado: el lector anuncia el elemento que recibe el foco. */
    tab: (opciones?: { shift?: boolean }) => paso(opciones?.shift ? 'Mayús + Tab' : 'Tab', () => userEvent.tab(opciones)),
    /** Una tecla con el foco donde esté, en la sintaxis de userEvent: '{Enter}', ' ', '{Escape}'… */
    tecla: (tecla: string, nombre = tecla.trim() ? tecla.replace(/[{}]/g, '') : 'Espacio') =>
      paso(nombre, () => userEvent.keyboard(tecla)),
    /** Escribe texto en el campo que tiene el foco. */
    escribir: (texto: string) => paso(`Escribir «${texto}»`, () => userEvent.keyboard(texto)),
    /** Flecha abajo en modo exploración: el lector pasa al siguiente elemento sin mover el foco. */
    siguiente: () => paso('Siguiente elemento (Flecha abajo)', () => virtual.next()),
    anterior: () => paso('Elemento anterior (Flecha arriba)', () => virtual.previous()),
    /**
     * Repite el elemento que tiene el foco (NVDA + Tab, VoiceOver VO + F3). Hace falta tras Enter o
     * Espacio: el lector virtual no anuncia solo los cambios de estado (expandido, marcado), y NVDA
     * y VoiceOver sí. Así se comprueba el estado nuevo tal como lo leería el lector.
     */
    anunciarFoco: () =>
      paso('Repetir el elemento con foco (NVDA + Tab)', async () => {
        // El lector virtual anuncia el elemento al recibir «focusin». El foco no se mueve.
        const conFoco = canvasElement.ownerDocument.activeElement;
        conFoco?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      }),
    /** Salta al siguiente encabezado (H en NVDA, rotor en VoiceOver). */
    siguienteEncabezado: () =>
      paso('Siguiente encabezado (H)', () => virtual.perform(virtual.commands.moveToNextHeading)),
    /** Salta al siguiente punto de referencia (D en NVDA, rotor en VoiceOver). */
    siguienteRegion: () =>
      paso('Siguiente región (D)', () => virtual.perform(virtual.commands.moveToNextLandmark)),
  };
}

export type Lector = Awaited<ReturnType<typeof iniciarLector>>;

/** Límite del recorrido automático, para no quedarse en bucle si algo falla. */
const MAX_ELEMENTOS = 150;

/**
 * Recorre la historia de principio a fin en modo exploración (Flecha abajo una y otra vez) y
 * manda a la pestaña todo lo que se lee. Se ejecuta solo, después del play de cada historia.
 */
export async function leerHistoria(canvasElement: HTMLElement, storyId: string) {
  const virtual = new Virtual();
  try {
    await virtual.start({ container: canvasElement });
    await virtual.clearSpokenPhraseLog();
    const frases: string[] = [];
    for (let i = 0; i < MAX_ELEMENTOS; i++) {
      await virtual.next();
      const frase = await virtual.lastSpokenPhrase();
      // Al pasar del último elemento el lector vuelve al primero: ahí termina la lectura.
      if (i > 0 && frase === frases[0]) break;
      frases.push(frase);
    }
    enviarRegistro({
      storyId,
      tipo: 'lectura',
      pasos: [{ accion: 'Lectura completa en modo exploración (Flecha abajo)', frases }],
    });
  } finally {
    await virtual.stop();
  }
}
