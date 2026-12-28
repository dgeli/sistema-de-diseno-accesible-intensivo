import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { codigoDeApoyo, comprobarEjemplo, componentesExportadas, mdxAMarkdown, type Contexto, type Historia } from './build-docs.ts';

const historia = (exportacion: string, codigo: string): Historia => ({ exportacion, nombre: exportacion, codigo });

describe('traducción de MDX a Markdown', () => {
  it('conserva la prosa y quita importaciones y <Meta>', () => {
    const md = mdxAMarkdown("import { Meta } from 'x';\n\n<Meta of={Historias} />\n\n## Cuándo usarlo\n\nPara una acción.\n", { archivo: 'a.mdx' });
    expect(md).toBe('## Cuándo usarlo\n\nPara una acción.\n');
  });

  it('cambia cada <Canvas> por el código de su historia', () => {
    const ctx: Contexto = { archivo: 'a.mdx', historias: new Map([['Normal', historia('Normal', 'const Normal = () => <Boton etiqueta="Hola" />;')]]) };
    expect(mdxAMarkdown('<Canvas of={Historias.Normal} />\n', ctx)).toContain('```tsx\nconst Normal = () => <Boton etiqueta="Hola" />;\n```');
  });

  it('para con un bloque que no sabe traducir, para no perder contenido', () => {
    expect(() => mdxAMarkdown('<Nuevo dato="x" />\n', { archivo: 'a.mdx' })).toThrow(/no sé traducir el bloque <Nuevo>/);
  });

  it('para con un enlace de Storybook que no tiene página en docs/', () => {
    expect(() => mdxAMarkdown('Ver [Boton](?path=/docs/otra--docs).\n', { archivo: 'a.mdx', enlaces: new Map() })).toThrow(/otra--docs/);
  });

  it('no toca los bloques de código', () => {
    const md = mdxAMarkdown('```tsx\n<Boton etiqueta="Hola" />\n```\n', { archivo: 'a.mdx' });
    expect(md).toContain('<Boton etiqueta="Hola" />');
  });

  it('traduce un RuleGrid de varias líneas a una lista', () => {
    const mdx = "<RuleGrid\n  rules={[\n    { title: 'Foco', text: 'Visible.', owners: 'QA' },\n  ]}\n/>\n";
    expect(mdxAMarkdown(mdx, { archivo: 'a.mdx' })).toBe('- **Foco** (QA): Visible.\n');
  });
});

describe('ejemplos', () => {
  const ctx: Contexto = {
    archivo: 'a.mdx',
    componente: 'Tarjeta',
    props: [
      { nombre: 'titulo', tipo: 'string', obligatoria: true, porDefecto: null, descripcion: '' },
      { nombre: 'nivel', tipo: 'number', obligatoria: false, porDefecto: '2', descripcion: '' },
    ],
  };

  it('rechaza un ejemplo al que le falta una prop obligatoria', () => {
    expect(() => comprobarEjemplo(historia('X', 'const X = () => <Tarjeta nivel={3} />;'), ctx)).toThrow(/no lleva titulo/);
  });

  it('acepta el ejemplo con todas, o con un «...objeto» explícito', () => {
    expect(() => comprobarEjemplo(historia('X', 'const X = () => <Tarjeta titulo="Hola" />;'), ctx)).not.toThrow();
    expect(() => comprobarEjemplo(historia('X', 'const X = () => <Tarjeta {...a} />;'), ctx)).not.toThrow();
  });

  it('copia el código de apoyo con sus dependencias e importaciones', () => {
    const historias = [
      "import { useState } from 'react';",
      "import { fn } from 'storybook/test';",
      "import foto from './foto.svg';",
      "const DATOS = ['a'];",
      'const avisar = fn();',
      'function Pantalla() {',
      '  const [x] = useState(DATOS);',
      '  return <Boton etiqueta={x[0]} onClick={() => avisar(1)} icono={foto} />;',
      '}',
      'export const Ejemplo = meta.story({});',
    ].join('\n');
    const apoyo = codigoDeApoyo(historias, ['const Ejemplo = () => <Pantalla />;'], new Set(['Boton']), '@dgeli/retomo');
    expect(apoyo).toContain("import { Boton } from '@dgeli/retomo';");
    expect(apoyo).toContain("import { useState } from 'react';");
    expect(apoyo).toContain("import foto from './foto.svg';");
    expect(apoyo).toContain("const DATOS = ['a'];");
    expect(apoyo).toContain('const avisar = (..._args: unknown[]) => {};');
    expect(apoyo).toMatch(/function Pantalla\(\) \{[\s\S]*\n\}$/);
    expect(apoyo).not.toContain('storybook');
  });
});

// La documentación generada (npm run docs). En la CI es obligatoria (RETOMO_DOCS=obligatoria).
const DOCS = new URL('../docs/', import.meta.url);
const hayDocs = existsSync(new URL('manifest.json', DOCS));

describe.runIf(hayDocs || process.env.RETOMO_DOCS === 'obligatoria')('documentación generada (docs/)', () => {
  const leer = (ruta: string) => readFileSync(new URL(ruta, DOCS), 'utf8');

  it('existe (ejecuta `npm run docs`)', () => {
    expect(hayDocs).toBe(true);
  });

  for (const { nombre, archivo } of componentesExportadas()) {
    describe(nombre, () => {
      const base = archivo.replace(/\.tsx$/, '');
      const contrato = JSON.parse(readFileSync(new URL(`../${base}.a11y.json`, import.meta.url), 'utf8')) as {
        teclado: { tecla: string; efecto: string }[];
        wcag: { criterio: string }[];
      };

      it('tiene ficha, enlazada desde llms.txt y la skill', () => {
        expect(leer('llms.txt')).toContain(`(componentes/${nombre}.md)`);
        expect(readFileSync(new URL('../skills/retomo/SKILL.md', import.meta.url), 'utf8')).toContain(`(../../docs/componentes/${nombre}.md)`);
      });

      it('la ficha trae cada tecla y cada criterio WCAG del contrato', () => {
        const ficha = leer(`componentes/${nombre}.md`);
        for (const t of contrato.teclado) expect(ficha).toContain(t.efecto.replace(/\|/g, '\\|'));
        for (const w of contrato.wcag) expect(ficha).toContain(`| ${w.criterio} |`);
      });

      it('la ficha trae un ejemplo por cada <Canvas> de su página y ninguna marca de Storybook', () => {
        const mdx = readFileSync(new URL(`../${base}.mdx`, import.meta.url), 'utf8');
        const ficha = leer(`componentes/${nombre}.md`);
        const lienzos = [...mdx.matchAll(/<Canvas of=\{Historias\.(\w+)\}/g)].map((m) => m[1]);
        for (const exportacion of lienzos) expect(ficha).toContain(`const ${exportacion} =`);
        expect(ficha).not.toMatch(/fn\(\)|storybook\/test|\?path=\/docs\/|<Canvas|<Controls/);
        expect(ficha).toContain(`import { ${nombre} } from '@dgeli/retomo';`);
      });
    });
  }
});
