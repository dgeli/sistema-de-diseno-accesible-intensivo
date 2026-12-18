import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonPseudoStates from 'storybook-addon-pseudo-states';
import { detenerLectores, enviarRegistro, leerHistoria } from './lector-pantalla/lector';
// Tokens de Figma y fuentes (Inter e IBM Plex Mono) para todas las historias y páginas de documentación.
import '../src/index.css';

export default definePreview({
  // addonPseudoStates: las variantes de Figma Hover, Foco y Presionado se muestran
  // forzando :hover, :focus-visible y :active con `parameters.pseudo`.
  addons: [addonA11y(), addonDocs(), addonPseudoStates()],
  // Pestaña «Lector de pantalla» (.storybook/manager.tsx): se vacía al empezar cada historia y,
  // al terminar su play, recibe la lectura completa de la historia en modo exploración.
  beforeEach: async ({ id }) => {
    await detenerLectores();
    enviarRegistro({ storyId: id, tipo: 'prueba', pasos: [] });
    enviarRegistro({ storyId: id, tipo: 'lectura', pasos: [] });
  },
  afterEach: async ({ canvasElement, id }) => {
    await detenerLectores();
    await leerHistoria(canvasElement, id);
  },
  parameters: {
    // Un fallo de axe hace fallar el test de la historia (y la CI). Con 'todo' solo avisaría.
    a11y: { test: 'error' },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
