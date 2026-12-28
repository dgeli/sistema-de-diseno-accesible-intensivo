// Compila la librería @dgeli/retomo en dist/ (npm run build:lib).
// vite.config.ts sigue siendo el de la aplicación de pruebas y de los tests.
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Las fuentes no se empaquetan (Vite las metería en base64 dentro del CSS): se copian tal cual
// y el proyecto que instala la librería las resuelve desde sus dependencias (@fontsource, inter-ui).
const copiarFuentes = (): Plugin => ({
  name: 'retomo-copiar-fuentes',
  generateBundle() {
    for (const archivo of ['fuentes.css', 'inter-simbolos.css']) {
      this.emitFile({ type: 'asset', fileName: archivo, source: readFileSync(`src/${archivo}`, 'utf8') });
    }
  },
});

// index.ts no importa CSS (así los .d.ts quedan limpios); aquí se le añade base.css, que trae los tokens.
const estilosBase = (): Plugin => ({
  name: 'retomo-estilos-base',
  transform(codigo, id) {
    if (id.replaceAll('\\', '/').endsWith('/src/index.ts')) return `import './base.css';\n${codigo}`;
  },
});

export default defineConfig({
  plugins: [react(), estilosBase(), copiarFuentes()],
  // Los avisos de accesibilidad en desarrollo (p. ej. el del nombre accesible del botón) siguen
  // activos en el proyecto que instala la librería, mientras no compile para producción.
  define: {
    'import.meta.env.DEV': '(typeof process !== "undefined" && process.env.NODE_ENV !== "production")',
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    cssCodeSplit: false,
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      cssFileName: 'estilos',
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});
