import { fileURLToPath } from 'node:url';
import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    // Sin remark-gfm, las tablas escritas con barras en los .mdx salen como un párrafo.
    {
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "storybook-addon-pseudo-states"
  ],
  "framework": "@storybook/react-vite",
  // Storybook se abre en la primera página del menú: la introducción.
  storySorts: [
    {
      order: [
        'Fundamentos',
        ['Introducción', 'Color', 'Tipografía', 'Medidas'],
        'componentes',
        ['*', 'docs'],
        '*',
      ],
    },
  ],
  features: { componentsManifest: true },
  // Pestaña «Lector de pantalla»: el lector virtual usa la misma copia de user-event que las
  // historias (ver lector-pantalla/user-event.ts). El lector no se preempaqueta: si Vite lo
  // empaquetara, metería dentro otra copia de storybook/test y volvería el problema.
  viteFinal: (config) => ({
    ...config,
    optimizeDeps: {
      ...config.optimizeDeps,
      exclude: [...(config.optimizeDeps?.exclude ?? []), '@guidepup/virtual-screen-reader'],
      include: [
        ...(config.optimizeDeps?.include ?? []),
        '@guidepup/virtual-screen-reader > dom-accessibility-api',
        '@guidepup/virtual-screen-reader > html-aria',
      ],
    },
    resolve: {
      ...config.resolve,
      alias: [
        ...(Array.isArray(config.resolve?.alias)
          ? config.resolve.alias
          : Object.entries(config.resolve?.alias ?? {}).map(([find, replacement]) => ({ find, replacement }))),
        {
          find: /^@testing-library\/user-event$/,
          replacement: fileURLToPath(new URL('./lector-pantalla/user-event.ts', import.meta.url)),
        },
      ],
    },
  }),
});
