// Prueba de consumidor: empaqueta la librería como se publicaría, la instala en un proyecto vacío
// y comprueba lo que encontraría un agente de ese proyecto. Uso: npm run test:paquete
// Necesita dist/ y docs/ (npm run build:lib && npm run docs) y red para instalar React.
import { execSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const RAIZ = fileURLToPath(new URL('../..', import.meta.url));
const proyecto = mkdtempSync(join(tmpdir(), 'retomo-consumidor-'));
const paquete = join(proyecto, 'node_modules', '@dgeli', 'retomo');
const ejecutar = (orden: string, cwd = proyecto) => execSync(orden, { cwd, encoding: 'utf8', stdio: 'pipe' });

let archivos: string[] = [];

beforeAll(() => {
  for (const necesario of ['dist/index.js', 'docs/manifest.json']) {
    if (!existsSync(join(RAIZ, necesario))) throw new Error(`Falta ${necesario}: ejecuta npm run build:lib && npm run docs`);
  }
  const [informe] = JSON.parse(ejecutar(`npm pack --ignore-scripts --json --pack-destination "${proyecto}"`, RAIZ)) as {
    filename: string;
    files: { path: string }[];
  }[];
  archivos = informe.files.map((f) => f.path.replace(/\\/g, '/'));
  writeFileSync(join(proyecto, 'package.json'), JSON.stringify({ name: 'proyecto-vacio', private: true, type: 'module' }));
  ejecutar(`npm install "./${informe.filename}" react react-dom @types/react --no-audit --no-fund --ignore-scripts`);
}, 300_000);

afterAll(() => rmSync(proyecto, { recursive: true, force: true }));

describe('el paquete publicado', () => {
  it('lleva la librería, su documentación, la skill, la orden y el changelog', () => {
    for (const a of ['dist/index.js', 'dist/index.d.ts', 'dist/estilos.css', 'dist/fuentes.css', 'docs/llms.txt', 'docs/manifest.json', 'docs/tokens.json', 'docs/componentes/Boton.md', 'skills/retomo/SKILL.md', 'bin/retomo.mjs', 'CHANGELOG.md', 'README.md']) {
      expect(archivos).toContain(a);
    }
  });

  it('no lleva el código fuente, las historias ni Storybook', () => {
    expect(archivos.filter((a) => /^src\/|\.stories\.|\.storybook|\.a11y\.json$/.test(a))).toEqual([]);
  });

  it('los tipos señalan la ficha de cada componente', () => {
    const tipos = readFileSync(join(paquete, 'dist/componentes/Boton/RetomoSistema/RetomoSistema.d.ts'), 'utf8');
    const ficha = tipos.match(/^\/\/ Ficha de Boton .*: (.+)$/m)?.[1];
    expect(ficha).toBeDefined();
    expect(existsSync(join(paquete, 'dist/componentes/Boton/RetomoSistema', ficha!))).toBe(true);
  });
});

describe('npx retomo agentes en el proyecto', () => {
  it('escribe en AGENTS.md el índice de la versión instalada y enlaza CLAUDE.md', () => {
    writeFileSync(join(proyecto, 'AGENTS.md'), '# Proyecto vacío\n\nReglas propias.\n');
    ejecutar('npm exec --no -- retomo agentes');
    const agentes = readFileSync(join(proyecto, 'AGENTS.md'), 'utf8');
    const version = JSON.parse(readFileSync(join(paquete, 'package.json'), 'utf8')).version;
    expect(agentes).toContain('Reglas propias.');
    expect(agentes).toContain(`@dgeli/retomo ${version}`);
    expect(agentes).toContain('`node_modules/@dgeli/retomo/docs/llms.txt`');
    for (const nombre of ['AcordeonInteractivo', 'Boton', 'CasillaYEtiqueta', 'Search', 'Tarjeta']) {
      expect(agentes).toContain(`\`node_modules/@dgeli/retomo/docs/componentes/${nombre}.md\``);
      expect(existsSync(join(paquete, `docs/componentes/${nombre}.md`))).toBe(true);
    }
    expect(readFileSync(join(proyecto, 'CLAUDE.md'), 'utf8')).toBe('@AGENTS.md\n');
  });

  it('al repetirla no duplica nada, y --comprobar pasa', () => {
    const antes = readFileSync(join(proyecto, 'AGENTS.md'), 'utf8');
    ejecutar('npm exec --no -- retomo agentes');
    expect(readFileSync(join(proyecto, 'AGENTS.md'), 'utf8')).toBe(antes);
    expect(ejecutar('npm exec --no -- retomo agentes --comprobar')).toContain('tiene el índice');
  });

  it('--comprobar falla si el índice es de otra versión', () => {
    const archivo = join(proyecto, 'AGENTS.md');
    const bueno = readFileSync(archivo, 'utf8');
    writeFileSync(archivo, bueno.replace(/@dgeli\/retomo \d+\.\d+\.\d+/g, '@dgeli/retomo 0.0.1'));
    expect(() => ejecutar('npm exec --no -- retomo agentes --comprobar')).toThrow();
    writeFileSync(archivo, bueno);
  });
});

describe('usar la librería en el proyecto', () => {
  it('compila con TypeScript, importando las componentes y los estilos', () => {
    writeFileSync(join(proyecto, 'css.d.ts'), "declare module '*.css';\n");
    writeFileSync(
      join(proyecto, 'app.tsx'),
      [
        "import '@dgeli/retomo/fuentes.css';",
        "import '@dgeli/retomo/estilos.css';",
        "import { Boton, Tarjeta, type TarjetaProps } from '@dgeli/retomo';",
        '',
        "const actividad: Omit<TarjetaProps, 'onRetomar'> = { titulo: 'Leer', descripcion: 'Un capítulo.', ilustracion: '/leer.svg', estado: 'Sin empezar' };",
        'export const App = () => (',
        '  <>',
        '    <Boton etiqueta="Guardar" onClick={() => {}} />',
        '    <Tarjeta {...actividad} onRetomar={() => {}} />',
        '  </>',
        ');',
        '',
      ].join('\n'),
    );
    writeFileSync(
      join(proyecto, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { target: 'es2023', module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: false, types: [] }, files: ['app.tsx', 'css.d.ts'] }),
    );
    // El mismo compilador que usa la librería (npx tsc desde su raíz), con el proyecto vacío.
    expect(() => ejecutar(`npx --no -- tsc -p "${join(proyecto, 'tsconfig.json')}"`, RAIZ)).not.toThrow();
  }, 120_000);

  it('se puede importar en Node: el JavaScript no importa CSS', () => {
    writeFileSync(join(proyecto, 'comprobar.mjs'), "const m = await import('@dgeli/retomo');\nconsole.log(Object.keys(m).sort().join(','));\n");
    expect(ejecutar('node comprobar.mjs').trim()).toBe('AcordeonInteractivo,Boton,CasillaYEtiqueta,Search,Tarjeta');
  });
});
