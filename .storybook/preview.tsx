import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonPseudoStates from 'storybook-addon-pseudo-states';
// Tokens de Figma y fuentes (Inter e IBM Plex Mono) para todas las historias y páginas de documentación.
import '../src/index.css';

export default definePreview({
  // addonPseudoStates: las variantes de Figma Hover, Foco y Presionado se muestran
  // forzando :hover, :focus-visible y :active con `parameters.pseudo`.
  addons: [addonA11y(), addonDocs(), addonPseudoStates()],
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
