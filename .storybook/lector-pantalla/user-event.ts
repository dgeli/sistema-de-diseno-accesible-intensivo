// El lector virtual importa @testing-library/user-event y, al arrancar, hace userEvent.setup() sobre
// el documento. Esa preparación choca con la de las historias (storybook/test): React deja de
// recibir lo que se escribe en los campos, también en las historias siguientes.
//
// main.ts redirige ese import aquí. Nuestras pruebas teclean con el userEvent de la historia y
// nunca con virtual.press() o virtual.type(), así que el setup del lector se aplaza hasta el primer
// uso real (que no llega) y el documento solo lo prepara storybook/test.
//
// Importar y exportar por separado: Storybook no reescribe bien «export { … } from 'storybook/test'».
import { userEvent as real } from 'storybook/test';

type Opciones = Parameters<typeof real.setup>[0];
type Instancia = ReturnType<typeof real.setup>;

export const userEvent = {
  setup(opciones?: Opciones): Instancia {
    let instancia: Instancia | undefined;
    const obtener = () => (instancia ??= real.setup(opciones));
    return new Proxy({} as Instancia, {
      get: (_, clave) => (...args: unknown[]) =>
        (obtener()[clave as keyof Instancia] as (...a: unknown[]) => unknown)(...args),
    });
  },
};
