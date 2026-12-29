import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo JavaScript de la skill, sin tipos
import { auditar, bloqueHistoria, revisarContrato, valoresEnCrudo } from '../.claude/skills/crear-componente-codigo/scripts/auditar.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const SKILL = path.join(RAIZ, '.claude/skills/crear-componente-codigo');
const ESPEJO = path.join(RAIZ, '.agents/skills/crear-componente-codigo');
const COMPONENTES = path.join(RAIZ, 'src/componentes');

function archivos(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? archivos(p, base) : [path.relative(base, p)];
  });
}

const contratoValido = () => ({
  figma: {
    fileKey: 'OUjThXVPzo0oHoNTt2yRTE',
    nodeId: '1:2',
    nombre: 'Prueba / Botón',
    ficha: { id: '3:4', nombre: '99 · Botón · Ficha completa' },
    propiedades: { Texto: 'texto' },
    variantes: ['Normal'],
  },
  apg: {
    patron: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    ejemplos: [],
    consultado: '2026-12-13',
    sinPatron: null,
    partes: [],
  },
  html: { elemento: '<button>' },
  nombreAccesible: { origen: 'Texto visible' },
  teclado: [{ tecla: 'Enter', efecto: 'Activa', fuente: 'APG', historia: 'Normal' }],
  foco: 'Anillo de foco',
  atributos: [{ atributo: 'aria-pressed', motivo: 'Botón de alternancia' }],
  wcag: [{ criterio: '2.1.1', nombre: 'Teclado', como: 'button nativo' }],
  noAplica: [],
  tokensQueFaltan: [],
  preguntas: [],
  pruebasManuales: ['NVDA'],
  aprobado: { por: 'Persona', fecha: '2026-12-13' } as null | { por: string; fecha: string },
});

const HISTORIA_FOCO =
  "export const Foco = meta.story({\n  name: 'Foco',\n  parameters: { pseudo: { focusVisible: '.retomo-boton' } },\n  play: async ({ userEvent }) => {\n    await userEvent.tab();\n    await comprobarFocoVisible({ control, indicador, step });\n  },\n});\n";

function componente(contrato: object, extra: Record<string, string> = {}) {
  const dir = path.join(mkdtempSync(path.join(tmpdir(), 'auditar-')), 'Boton');
  mkdirSync(dir);
  const archivos: Record<string, string> = {
    'Boton.a11y.json': JSON.stringify(contrato),
    'Boton.tsx': "import './Boton.css';\nexport const Boton = () => <button aria-pressed=\"false\">Hola</button>;\n",
    'Boton.css': '.retomo-boton { padding: var(--space-12); border: 0; inline-size: 100%; }\n',
    'Boton.stories.tsx':
      "export const Normal = meta.story({\n  name: 'Normal',\n  play: async ({ userEvent }) => {\n    await userEvent.keyboard('{Enter}');\n  },\n});\n" + HISTORIA_FOCO,
    'Boton.mdx':
      '<Meta of={H} />\n<Banner title="Prueba / Botón" />\n## Cuándo usarlo\n## Variantes\n## Accesibilidad\n### Teclado\n<TablaTeclado />\n### Pruebas manuales pendientes\n<PruebasManuales />\n',
    ...extra,
  };
  for (const [n, v] of Object.entries(archivos)) writeFileSync(path.join(dir, n), v);
  return dir;
}

describe('skill crear-componente-codigo', () => {
  it('la copia de .agents es idéntica a la de .claude', () => {
    const a = archivos(SKILL).sort();
    expect(archivos(ESPEJO).sort()).toEqual(a);
    for (const f of a) expect(readFileSync(path.join(ESPEJO, f), 'utf8'), f).toBe(readFileSync(path.join(SKILL, f), 'utf8'));
  });

  it('un contrato válido no tiene errores de forma', () => {
    expect(revisarContrato(contratoValido())).toEqual([]);
  });

  it('sin patrón APG exige el motivo', () => {
    const c = { ...contratoValido(), apg: { ...contratoValido().apg, patron: null } };
    expect(revisarContrato(c)).toContain('apg.sinPatron debe explicar por qué no hay patrón');
  });

  it('sin ficha exige quién lo decidió y por qué', () => {
    const sinMotivo = { ...contratoValido(), figma: { ...contratoValido().figma, ficha: null } };
    expect(revisarContrato(sinMotivo)).toContain('figma.sinFicha debe decir quién decidió seguir sin ficha y por qué');
    const conMotivo = { ...sinMotivo, figma: { ...sinMotivo.figma, sinFicha: 'La persona decidió seguir con la descripción de Figma.' } };
    expect(revisarContrato(conMotivo)).toEqual([]);
  });

  it('la ficha no puede ser la propia componente', () => {
    const c = { ...contratoValido(), figma: { ...contratoValido().figma, ficha: { id: '1:2', nombre: 'Prueba / Botón' } } };
    expect(revisarContrato(c)).toContain('figma.ficha apunta a la propia componente: si no hay ficha, usa null y figma.sinFicha');
  });

  it('detecta valores en crudo en el CSS, pero no dentro de var() ni en comentarios', () => {
    const css = 'a { color: #fff; }\nb { margin: var(--space-4); }\n/* 3px */\nc { border: 1.4px solid var(--x); }\nd:hover { inline-size: 100%; }';
    expect(valoresEnCrudo(css).map((h: { valor: string }) => h.valor)).toEqual(['#fff', '1.4px']);
  });

  it('corta el bloque de una historia', () => {
    const f = "export const A = 1;\nexport const B = { play };\nexport const C = 3;";
    expect(bloqueHistoria(f, 'B')).toContain('play');
    expect(bloqueHistoria(f, 'B')).not.toContain('C');
    expect(bloqueHistoria(f, 'Z')).toBeNull();
  });

  it('una componente completa pasa', () => {
    expect(auditar(componente(contratoValido()))).toEqual({ ok: true, errores: [], avisos: [] });
  });

  it('sin visto bueno no hay código', () => {
    const r = auditar(componente({ ...contratoValido(), aprobado: null }), { fase: 'contrato' });
    expect(r.ok).toBe(false);
    expect(r.errores.join('\n')).toMatch(/Boton\.tsx existe y el contrato no está aprobado/);
  });

  it('falla si falta la historia de una variante o la tecla no se prueba', () => {
    const c = { ...contratoValido(), figma: { ...contratoValido().figma, variantes: ['Normal', 'Deshabilitado'] } };
    const r = auditar(componente(c, { 'Boton.stories.tsx': "export const Normal = meta.story({ name: 'Normal', play: async () => {} });\n" }));
    expect(r.errores).toContain("la variante de Figma «Deshabilitado» no tiene historia con name: 'Deshabilitado'");
    expect(r.errores).toContain('teclado «Enter»: la play de Normal no pulsa esa tecla');
  });

  it('falla si una historia de foco no comprueba que el indicador se ve', () => {
    const normal = "export const Normal = meta.story({\n  name: 'Normal',\n  play: async ({ userEvent }) => {\n    await userEvent.keyboard('{Enter}');\n  },\n});\n";
    const error = 'foco visible: la play de Foco no llega con Tab y comprueba el indicador con comprobarFocoVisible';
    const con = (historias: string) => auditar(componente(contratoValido(), { 'Boton.stories.tsx': historias })).errores;

    const soloFoco = HISTORIA_FOCO.replace('comprobarFocoVisible({ control, indicador, step })', 'expect(boton).toHaveFocus()');
    expect(con(normal + soloFoco)).toContain(error);
    const sinTab = HISTORIA_FOCO.replace('userEvent.tab()', 'userEvent.click(boton)');
    expect(con(normal + sinTab)).toEqual([error]);
    expect(con(normal)).toEqual(['foco visible: ninguna historia comprueba el indicador con comprobarFocoVisible']);
    expect(con(normal + HISTORIA_FOCO)).toEqual([]);
  });

  it('falla si el tsx usa ARIA que no está en el contrato', () => {
    const r = auditar(componente(contratoValido(), { 'Boton.tsx': "import './Boton.css';\n<button aria-checked=\"true\" />" }));
    expect(r.errores).toContain('Boton.tsx usa aria-checked y no está en atributos del contrato');
  });
});

const carpetas = (() => {
  try {
    return archivos(COMPONENTES)
      .filter((f) => f.endsWith('.a11y.json'))
      .map((f) => path.join(COMPONENTES, path.dirname(f)));
  } catch {
    return [];
  }
})();

describe.skipIf(carpetas.length === 0).each(carpetas)('componente %s', (carpeta) => {
  it('cumple su contrato de accesibilidad (auditar)', () => {
    const r = auditar(carpeta);
    expect(r.errores).toEqual([]);
  });
});

describe('auditar: la componente entra en la librería y en su documentación', () => {
  function enProyecto(indice: string) {
    const raiz = mkdtempSync(path.join(tmpdir(), 'auditar-proyecto-'));
    const dir = path.join(raiz, 'src', 'componentes', 'Prueba', 'Boton');
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(raiz, 'src', 'index.ts'), indice);
    const origen = componente(contratoValido(), { 'Boton.tsx': "import './Boton.css';\nexport function Boton() { return <button aria-pressed=\"false\">Hola</button>; }\n" });
    for (const f of readdirSync(origen)) writeFileSync(path.join(dir, f), readFileSync(path.join(origen, f)));
    return dir;
  }

  it('falla si src/index.ts no la exporta', () => {
    expect(auditar(enProyecto('')).errores.join('\n')).toMatch(/src\/index\.ts no exporta la componente: añade export \{ Boton \} from '\.\/componentes\/Prueba\/Boton\/Boton'/);
  });

  it('pasa si src/index.ts la exporta', () => {
    expect(auditar(enProyecto("export { Boton } from './componentes/Prueba/Boton/Boton';\n")).errores).toEqual([]);
  });

  it('falla si las historias reparten los args con «...objeto»', () => {
    const r = auditar(componente(contratoValido(), { 'Boton.stories.tsx': "const meta = preview.meta({ args: { ...DATOS } });\nexport const Normal = meta.story({\n  name: 'Normal',\n  play: async ({ userEvent }) => {\n    await userEvent.keyboard('{Enter}');\n  },\n});\n" }));
    expect(r.errores.join('\n')).toMatch(/args de las historias van uno a uno/);
  });

  it('falla si «Uso en código» importa por ruta y no del paquete', () => {
    const mdx = '<Meta of={H} />\n<Banner title="Prueba / Botón" />\n## Cuándo usarlo\n## Variantes\n## Accesibilidad\n### Teclado\n<TablaTeclado />\n### Pruebas manuales pendientes\n<PruebasManuales />\n```tsx\nimport { Boton } from \'./componentes/Prueba/Boton/Boton\';\n```\n';
    expect(auditar(componente(contratoValido(), { 'Boton.mdx': mdx })).errores.join('\n')).toMatch(/importa por ruta/);
  });
});
