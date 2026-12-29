import { describe, expect, it } from 'vitest';
import { archivosDelRepositorio, paletaSinRol, revisarArchivo, revisarContenido, seRevisa } from './comprobar-tokens.ts';

const css = (texto: string) => revisarContenido('src/x.css', texto).map((h) => h.valor);
const tsx = (texto: string) => revisarContenido('src/x.tsx', texto).map((h) => h.valor);

describe('comprobar-tokens: solo tokens, ni colores ni medidas a mano', () => {
  it('el repositorio cumple la regla (npm run lint:tokens)', () => {
    const hallazgos = archivosDelRepositorio().flatMap(revisarArchivo);
    expect(hallazgos).toEqual([]);
  });

  it('detecta colores escritos a mano en CSS', () => {
    expect(css('.a { color: #482078; }')).toEqual(['#482078']);
    expect(css('.a { background: rgb(0 0 0 / 50%); }')).toEqual(['rgb()']);
    expect(css('.a { border-color: white; }')).toEqual(['white']);
    expect(css('.a { color: oklch(50% 0.1 300); }')).toEqual(['oklch()']);
  });

  it('detecta medidas escritas a mano en CSS, también en los valores de respaldo y en propiedades propias', () => {
    expect(css('.a { padding: 16px var(--space-8); }')).toEqual(['16px']);
    expect(css('.a { gap: 1rem; margin-inline: -4px; }')).toEqual(['1rem', '-4px']);
    expect(css('.a { outline: var(--x, 3px) solid var(--semantic-color-focus); }')).toEqual(['3px']);
    expect(css(':root { --mio: 12px; }')).toEqual(['12px']);
    expect(css('.a { padding: 5%; }')).toEqual(['5%']);
    expect(css('.a { width: calc(var(--size-control-md) + 2px); }')).toEqual(['2px']);
  });

  it('detecta peso e interlineado tipográficos escritos a mano', () => {
    expect(css('.a { font-weight: 600; line-height: 1.5; font-size: 16px; }')).toEqual(['600', '1.5', '16px']);
    expect(css('.a { font-weight: bold; }')).toEqual(['bold']);
  });

  it('deja pasar tokens, ceros, palabras clave, multiplicadores y lo que no es color ni medida', () => {
    expect(
      css(`/* #fff 4px en un comentario */
        .a:hover, .b:focus-visible { color: var(--brand-violet); margin: 0; padding: 0 var(--space-14); }
        .c { width: calc(var(--size-control-md) * 6); grid-template-columns: repeat(2, 1fr); inline-size: 100%; }
        .d { background: transparent; color: currentColor; border-color: inherit; white-space: nowrap; }
        .e { transition: opacity 200ms; transform: rotate(45deg); content: "#fff 4px"; }
        @font-face { font-weight: 400; src: url('inter-12px.woff2'); unicode-range: U+2190-21FF; }
        @media (min-width: 600px) { .f { color: var(--text-primary); } }`),
    ).toEqual([]);
  });

  it('sugiere el token que corresponde al valor y a la propiedad', () => {
    const [color] = revisarContenido('src/x.css', '.a { color: #ffffff; }');
    expect(color.mensaje).toContain('var(--semantic-color-surface)');
    const [radio] = revisarContenido('src/x.css', '.a { border-radius: 10px; }');
    expect(radio.mensaje).toContain('var(--radius-control)');
    const [hueco] = revisarContenido('src/x.css', '.a { gap: 16px; }');
    expect(hueco.mensaje).toContain('var(--space-16)');
    const [raro] = revisarContenido('src/x.css', '.a { gap: 17px; }');
    expect(raro.mensaje).toContain('pregunta');
  });

  it('detecta estilos en línea de React, incluidos los números que React convierte en px', () => {
    expect(tsx(`<div style={{ padding: 16, margin: 0, opacity: 0.5, zIndex: 2, gap: 'var(--space-8)' }} />`)).toEqual(['16']);
    expect(tsx(`<div style={{ color: '#ffffff', width: \`calc(\${x} * 2px)\` }} />`)).toEqual(['#ffffff', '2px']);
    expect(tsx(`<p style={{ fontWeight: 600 }} />`)).toEqual(['600']);
  });

  it('detecta cadenas que son un color en TSX y MDX, y no confunde anclas ni texto', () => {
    expect(tsx(`<svg fill="#20152e" />; const c = 'rgba(0,0,0,.5)';`)).toEqual(['#20152e', 'rgba(0,0,0,.5)']);
    expect(tsx(`const id = '#main'; const ok = 'var(--brand-violet)';`)).toEqual([]);
    const mdx = revisarContenido('src/x.mdx', 'El violeta #482078.\n\n<div style="padding: 8px">x</div>\n\n```css\n.a{color:#fff}\n```\n');
    expect(mdx.map((h) => [h.linea, h.valor])).toEqual([[3, '8px']]);
  });

  it('en las componentes no deja usar la paleta si el color tiene rol', () => {
    const css = '.a { color: var(--text-primary); }\n/* var(--brand-violet) */\n.b { border: var(--border-width-default) solid var( --brand-violet ); }';
    const hallazgos = revisarContenido('src/componentes/X/X.css', css);
    expect(hallazgos.map((h) => [h.linea, h.valor])).toEqual([[1, 'var(--text-primary)'], [3, 'var(--brand-violet)']]);
    expect(hallazgos[1].mensaje).toContain('usa var(--semantic-color-action-default)');

    const enTsx = "const A = { boxShadow: '0 0 0 var(--space-4) var(--border-focus)' }; // var(--brand-violet)\nconst B = cssVarRef('surface/white');";
    expect(revisarContenido('src/componentes/X/X.tsx', enTsx).map((h) => h.linea)).toEqual([1, 2]);
    expect(revisarContenido('src/componentes/X/X.mdx', '```css\n.a { color: var(--brand-violet); }\n```').map((h) => h.linea)).toEqual([2]);

    // Con el rol, sin rol todavía, o fuera de las componentes (la documentación de la paleta), pasa.
    expect(revisarContenido('src/componentes/X/X.css', '.a { color: var(--semantic-color-body-text); background: var(--surface-illustration); }')).toEqual([]);
    expect(revisarContenido('src/foundations/foundations.css', '.a { background: var(--brand-violet); }')).toEqual([]);
  });

  it('avisa de la paleta sin rol, salvo si el nombre ya dice para qué es', () => {
    const css = '.a { background: var(--surface-illustration); border-color: var(--border-card); color: var(--status-none-text); }';
    expect(paletaSinRol('src/componentes/X/X.css', css)).toEqual([{ token: 'surface/illustration', archivo: 'src/componentes/X/X.css', linea: 1 }]);
    expect(paletaSinRol('src/foundations/foundations.css', css)).toEqual([]);
  });

  it('solo vigila los estilos del proyecto, no la fuente de los tokens', () => {
    expect(seRevisa('src/componentes/Boton/RetomoSistema/RetomoSistema.css')).toBe(true);
    expect(seRevisa('.storybook/preview.tsx')).toBe(true);
    expect(seRevisa('src/tokens/tokens.css')).toBe(false);
    expect(seRevisa('src/tokens/tokens.ts')).toBe(false);
    expect(seRevisa('scripts/build-tokens.ts')).toBe(false);
    expect(seRevisa('README.md')).toBe(false);
  });
});
