// Comprueba que el indicador de foco se ve (WCAG 2.4.7) y es el de Figma. Lo usan las `play` de las
// historias de foco: que el control tenga el foco (toHaveFocus) no dice si se ve.
import { expect } from 'storybook/test';

type Paso = (nombre: string, hacer: () => Promise<void>) => Promise<void> | void;

/** El indicador, escrito como en el CSS de la componente: con los tokens. */
type Indicador = Partial<Record<'outline' | 'outlineOffset' | 'boxShadow' | 'border' | 'borderColor', string>>;

interface Opciones {
  /** El control al que se ha llegado con Tab. */
  control: Element;
  /** Dónde se pinta el indicador, si no es en el control (la tarjeta del acordeón). */
  donde?: Element;
  indicador: Indicador;
  step: Paso;
}

/** El foco del Botón. También lo comprueban las componentes que lo llevan dentro. */
export const FOCO_BOTON: Indicador = {
  outline: 'var(--border-width-focus-control) solid var(--semantic-color-focus)',
  outlineOffset: 'var(--focus-control-offset)',
  boxShadow: '0 0 0 var(--focus-control-offset) var(--semantic-color-surface)',
};

/** El foco de base.css, para lo que no tiene uno propio, como los enlaces. */
export const FOCO_BASE: Indicador = {
  outline: 'var(--space-4) solid var(--semantic-color-focus)',
  outlineOffset: 'var(--space-4)',
};

/** Lo que el navegador calcula para `indicador` en un elemento suelto: los tokens, ya resueltos. */
function calcular(indicador: Indicador) {
  const muestra = document.createElement('div');
  document.body.append(muestra);
  const estilo = getComputedStyle(muestra);
  // Color de texto propio: si no, un borde sin color heredaría el del texto, que es el mismo que el del foco.
  const poner = (declaraciones: Record<string, string>) => {
    muestra.removeAttribute('style');
    Object.assign(muestra.style, { color: 'transparent', ...declaraciones });
  };
  try {
    const esperado: Record<string, string> = {};
    for (const [nombre, valor] of Object.entries(indicador)) {
      poner({ [nombre]: valor });
      const props = [...muestra.style].filter((p) => p !== 'color');
      const con = Object.fromEntries(props.map((p) => [p, estilo.getPropertyValue(p)]));
      poner({});
      // Un token mal escrito deja el valor por defecto, y la prueba pasaría sin mirar nada.
      if (!props.some((p) => estilo.getPropertyValue(p) !== con[p]))
        throw new Error(`El indicador «${nombre}: ${valor}» no pinta nada: revisa los tokens.`);
      Object.assign(esperado, con);
    }
    return esperado;
  } finally {
    muestra.remove();
  }
}

/**
 * Llega antes al control con `userEvent.tab()`. Si la ventana de Storybook no está activa, el navegador
 * no pinta :focus-visible: salvo que la historia lo fuerce con `parameters.pseudo`, queda un paso que lo
 * dice. En la CLI y la CI (modo «test») se comprueba siempre, para que no pase sin haberse hecho.
 */
export async function comprobarFocoVisible({ control, donde = control, indicador, step }: Opciones) {
  await expect(control).toHaveFocus();
  const real = document.hasFocus() || import.meta.env.MODE === 'test';
  const forzado = control.matches('.pseudo-focus-visible, .pseudo-focus-visible-all *');
  if (real) await expect(control.matches(':focus-visible')).toBe(true);
  else if (!forzado) {
    await step('Foco visible SIN COMPROBAR: la ventana no está activa. Haz clic en la historia y repítela.', async () => {});
    return;
  }
  const esperado = calcular(indicador);
  const estilo = getComputedStyle(donde);
  await expect(Object.fromEntries(Object.keys(esperado).map((p) => [p, estilo.getPropertyValue(p)]))).toEqual(esperado);
}
