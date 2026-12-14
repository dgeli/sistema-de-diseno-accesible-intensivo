import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo JavaScript de la skill, sin tipos
import { LIMITE, OBLIGATORIOS, SCRIPTS, preparar } from '../.claude/skills/crear-componente-figma/scripts/preparar.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const SKILL = path.join(RAIZ, '.claude/skills/crear-componente-figma');
const ESPEJO = path.join(RAIZ, '.agents/skills/crear-componente-figma');
const FICHAS = path.join(RAIZ, 'figma/fichas');
const TIPOS = ['parrafo', 'lista', 'subtitulo', 'tabla', 'ejemplo', 'estados', 'instancias', 'codigo'];
const BLOQUES = ['Diseño', 'Desarrollo', 'QA'] as const;

type Bloque = { tipo: string };
type Ficha = {
  componente: { id: string; nombre: string };
  ficha: { nn: string; nombre: string; uso: string; usoCorto: string };
  apartados: Record<(typeof BLOQUES)[number], string[]>;
  contenido: Record<string, Bloque[]>;
};

function archivos(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? archivos(p, base) : [path.relative(base, p)];
  });
}

describe('skill crear-componente-figma', () => {
  it('la copia de .agents es idéntica a la de .claude', () => {
    const a = archivos(SKILL).sort();
    expect(archivos(ESPEJO).sort()).toEqual(a);
    for (const f of a) {
      expect(readFileSync(path.join(ESPEJO, f), 'utf8'), f).toBe(readFileSync(path.join(SKILL, f), 'utf8'));
    }
  });

  it('inspeccionar cabe en una llamada de use_figma', () => {
    expect(preparar('inspeccionar').length).toBeLessThanOrEqual(LIMITE);
  });
});

const fichas = readdirSync(FICHAS).filter((n) => n.endsWith('.json'));

describe.each(fichas)('ficha %s', (archivo) => {
  const ficha: Ficha = JSON.parse(readFileSync(path.join(FICHAS, archivo), 'utf8'));

  it('tiene componente y datos de la ficha', () => {
    expect(ficha.componente.id).toMatch(/^\d+:\d+$/);
    expect(ficha.ficha.nn).toMatch(/^\d{2}$/);
    expect(archivo.startsWith(`${ficha.ficha.nn}-`)).toBe(true);
    for (const k of ['nombre', 'uso', 'usoCorto'] as const) expect(ficha.ficha[k]).toBeTruthy();
  });

  it('incluye los apartados obligatorios, en orden', () => {
    for (const b of BLOQUES) {
      const posiciones = (OBLIGATORIOS[b] as string[]).map((o) => ficha.apartados[b].indexOf(o));
      expect(posiciones, b).not.toContain(-1);
      expect(posiciones, b).toEqual([...posiciones].sort((x, y) => x - y));
    }
  });

  it('cada apartado tiene contenido y cada contenido es de un apartado', () => {
    const claves = BLOQUES.flatMap((b) => ficha.apartados[b].map((a) => `${b}/${a}`));
    expect(Object.keys(ficha.contenido).sort()).toEqual([...claves].sort());
    for (const [clave, bloques] of Object.entries(ficha.contenido)) {
      expect(bloques.length, clave).toBeGreaterThan(0);
      for (const b of bloques) expect(TIPOS, clave).toContain(b.tipo);
    }
  });

  const conFicha = (SCRIPTS as string[]).filter((s) => s !== 'inspeccionar' && s !== 'rellenar-seccion');
  it.each(conFicha)('%s cabe en una llamada', (script) => {
    expect(preparar(script, ficha).length).toBeLessThanOrEqual(LIMITE);
  });

  it.each(BLOQUES)('rellenar-seccion del bloque %s cabe en una llamada', (bloque) => {
    expect(preparar('rellenar-seccion', ficha, { bloque }).length).toBeLessThanOrEqual(LIMITE);
  });
});
