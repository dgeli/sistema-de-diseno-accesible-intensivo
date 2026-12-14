import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCss, color, measures, semanticColor, typography } from '../src/tokens/tokens.ts';

describe('tokens de Figma', () => {
  it('tokens.css está al día con tokens.ts (ejecuta `npm run tokens` si falla)', () => {
    const css = readFileSync(new URL('../src/tokens/tokens.css', import.meta.url), 'utf8');
    expect(css.replace(/\r\n/g, '\n')).toBe(buildCss());
  });

  it('tiene el mismo número de variables que las colecciones de Figma', () => {
    expect(color.length + semanticColor.length).toBe(44); // «Retomo / Color»
    expect(measures.length).toBe(46); // «Retomo / Medidas»
    expect(typography.length).toBe(28); // estilos de texto locales
  });

  it('cada rol apunta a un color base que existe', () => {
    const names = new Set(color.map((c) => c.name));
    for (const role of semanticColor) expect(names).toContain(role.alias);
  });

  it('cada alias de la paleta apunta a un color que existe y con el mismo valor', () => {
    for (const tok of color.filter((t) => t.alias)) {
      const target = color.find((t) => t.name === tok.alias);
      expect(target, `${tok.name} → ${tok.alias}`).toBeDefined();
      expect(tok.value).toBe(target!.value);
    }
  });

  it('no repite nombres', () => {
    const all = [...color, ...semanticColor, ...measures, ...typography].map((t) => t.name);
    expect(new Set(all).size).toBe(all.length);
  });
});
