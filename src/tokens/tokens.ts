/**
 * Tokens del sistema de diseño Retomo.
 *
 * Fuente de verdad: Figma, archivo «Retomo»
 * https://www.figma.com/design/OUjThXVPzo0oHoNTt2yRTE/Retomo
 *   - Colección de variables «Retomo / Color» (modo «Claro»)
 *   - Colección de variables «Retomo / Medidas» (modo «Base»)
 *   - Estilos de texto «Retomo / …» (Inter; «Retomo / Code» usa IBM Plex Mono)
 * La colección «Retomo / Prototipo dinámico» no se incluye: Figma la marca
 * como «Solo prototipo Figma (no token de diseño)».
 *
 * Los nombres son los de Figma, sin cambios. El nombre de la variable CSS
 * se obtiene con `cssVar()`: «/» y espacios pasan a «-», en minúsculas.
 * `tokens.css` se genera desde este archivo con `npm run tokens`.
 */

export type FigmaScope =
  | 'ALL_FILLS'
  | 'FRAME_FILL'
  | 'SHAPE_FILL'
  | 'TEXT_FILL'
  | 'STROKE_COLOR'
  | 'GAP'
  | 'STROKE_FLOAT'
  | 'EFFECT_FLOAT'
  | 'CORNER_RADIUS'
  | 'WIDTH_HEIGHT';

export interface ColorToken {
  name: string;
  value: string;
  scopes: FigmaScope[];
  description: string;
  /** Si en Figma es un alias: nombre de la variable a la que apunta. `value` es entonces el valor resuelto. */
  alias?: string;
}

export interface SemanticColorToken {
  name: string;
  /** Nombre de la variable base de Figma a la que apunta. */
  alias: string;
  scopes: FigmaScope[];
  description: string;
}

export interface MeasureToken {
  name: string;
  /** Valor en píxeles. */
  value: number;
  scopes: FigmaScope[];
  description: string;
}

export interface TextStyleToken {
  name: string;
  fontFamily: string;
  /** Estilo tal como aparece en Figma, p. ej. «Semi Bold». */
  fontStyle: string;
  fontWeight: number;
  /** Tamaño en píxeles. */
  fontSize: number;
  /** Interlineado en píxeles, o `null` si en Figma es «Auto». */
  lineHeight: number | null;
}

/** Convierte un nombre de Figma en el nombre de su variable CSS (sin «--»). */
export function cssVar(figmaName: string): string {
  return figmaName
    .split('/')
    .map((part) => part.trim())
    .join('-')
    .replace(/\s+/g, '-')
    .toLowerCase();
}

/** `var(--…)` listo para usar en estilos. */
export function cssVarRef(figmaName: string, suffix = ''): string {
  return `var(--${cssVar(figmaName)}${suffix})`;
}

const D_COLOR = 'Token de color de Retomo; utilizar según su función y contraste con el fondo.';
const D_SEMANTIC = 'Token semántico reutilizable: alias de una variable de color base.';
const D_SPACE = 'Espaciado en píxeles para Auto Layout y separación de elementos.';
const D_RADIUS = 'Radio de esquina reutilizable para controles, tarjetas o paneles.';
const D_SIZE = 'Medida en píxeles para controles y superficies de interacción.';

const FILLS: FigmaScope[] = ['FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL'];
const TEXT: FigmaScope[] = ['TEXT_FILL'];
const STROKE: FigmaScope[] = ['STROKE_COLOR'];
const FRAME_STROKE: FigmaScope[] = ['FRAME_FILL', 'STROKE_COLOR'];
const FRAME_SHAPE: FigmaScope[] = ['FRAME_FILL', 'SHAPE_FILL'];
const FRAME_SHAPE_STROKE: FigmaScope[] = ['FRAME_FILL', 'SHAPE_FILL', 'STROKE_COLOR'];

const c = (name: string, value: string, scopes: FigmaScope[]): ColorToken => ({
  name,
  value,
  scopes,
  description: D_COLOR,
});

/** Variable de color que en Figma es un alias de otra; `value` es el valor resuelto. */
const a = (name: string, alias: string, value: string, scopes: FigmaScope[]): ColorToken => ({
  ...c(name, value, scopes),
  alias,
});

/** Paleta: variables de color base de «Retomo / Color», en el orden de Figma. */
export const color: ColorToken[] = [
  c('brand/violet', '#482078', FILLS),
  c('brand/violet-hover', '#35135c', FILLS),
  c('text/primary', '#20152e', TEXT),
  c('text/secondary', '#493e58', TEXT),
  c('surface/white', '#ffffff', FILLS),
  c('surface/soft', '#faf8fd', FILLS),
  c('surface/lavender', '#f5effb', FILLS),
  c('border/default', '#74578f', STROKE),
  c('border/strong', '#563c70', STROKE),
  c('status/success-text', '#16583c', TEXT),
  c('status/success-bg', '#e8f5eb', FILLS),
  c('status/progress-text', '#67420d', TEXT),
  c('status/progress-bg', '#fff2df', FILLS),
  c('surface/information', '#fbf9fe', FILLS),
  c('surface/illustration', '#f3ecfa', FILLS),
  a('border/card', 'border/default', '#74578f', FRAME_STROKE),
  a('border/illustration', 'border/default', '#74578f', FRAME_STROKE),
  a('border/info', 'border/default', '#74578f', FRAME_STROKE),
  a('border/accordion', 'border/default', '#74578f', FRAME_STROKE),
  a('border/filter', 'border/default', '#74578f', FRAME_STROKE),
  a('border/step', 'border/default', '#74578f', FRAME_STROKE),
  c('separator/header', '#ded1e7', FRAME_STROKE),
  c('separator/progress', '#c5b2d6', FRAME_STROKE),
  c('status/progress-border', '#916018', FILLS),
  a('status/none-border', 'border/default', '#74578f', FILLS),
  c('status/none-text', '#38244e', TEXT),
  c('status/none-bg', '#f2edf7', FILLS),
  c('status/success-border', '#277348', FILLS),
  c('brand/violet-light', '#eee5fa', FILLS),
  a('border/focus', 'text/primary', '#20152e', FRAME_STROKE),
  c('surface/progress-track', '#e9e0f1', FRAME_SHAPE),
  c('surface/progress-panel', '#f9f6fc', FRAME_SHAPE),
  a('border/progress-panel', 'border/default', '#74578f', FRAME_SHAPE_STROKE),
  c('border/next-step-accent', '#925d12', FRAME_SHAPE_STROKE),
  c('surface/confirmation', '#f7f1fc', FRAME_SHAPE),
  a('border/confirmation', 'border/default', '#74578f', FRAME_SHAPE_STROKE),
];

const s = (name: string, alias: string): SemanticColorToken => ({
  name,
  alias,
  scopes: ['ALL_FILLS'],
  description: D_SEMANTIC,
});

/** Roles: alias semánticos `semantic/color/*` de «Retomo / Color». */
export const semanticColor: SemanticColorToken[] = [
  s('semantic/color/action-default', 'brand/violet'),
  s('semantic/color/action-hover', 'brand/violet-hover'),
  s('semantic/color/body-text', 'text/primary'),
  s('semantic/color/subtle-text', 'text/secondary'),
  s('semantic/color/surface', 'surface/white'),
  s('semantic/color/border-control', 'border/strong'),
  s('semantic/color/focus', 'border/focus'),
  s('semantic/color/info-surface', 'surface/soft'),
  s('semantic/color/action-subtle', 'brand/violet-light'),
  s('semantic/color/subtle-surface', 'surface/lavender'),
  s('semantic/color/subtle-border', 'border/default'),
];

const m = (name: string, value: number, description?: string): MeasureToken => {
  const group = name.split('/')[0];
  if (group === 'border') return { name, value, scopes: ['STROKE_FLOAT'], description: description ?? '' };
  if (group === 'focus') return { name, value, scopes: ['EFFECT_FLOAT'], description: description ?? '' };
  if (group === 'size' && description) return { name, value, scopes: ['WIDTH_HEIGHT'], description };
  if (group === 'space') return { name, value, scopes: ['GAP'], description: D_SPACE };
  if (group === 'radius') return { name, value, scopes: ['CORNER_RADIUS'], description: D_RADIUS };
  return { name, value, scopes: ['WIDTH_HEIGHT'], description: D_SIZE };
};

/** Medidas: variables de «Retomo / Medidas», en el orden de Figma. */
export const measures: MeasureToken[] = [
  m('space/4', 4),
  m('space/8', 8),
  m('space/12', 12),
  m('space/16', 16),
  m('space/20', 20),
  m('space/24', 24),
  m('space/32', 32),
  m('radius/control', 10),
  m('radius/card', 16),
  m('space/18', 18),
  m('space/14', 14),
  m('space/10', 10),
  m('space/6', 6),
  m('space/28', 28),
  m('space/40', 40),
  m('radius/pill', 24),
  m('radius/panel', 18),
  m('size/control-md', 48),
  m('size/target-min', 44),
  m('space/9', 9),
  m('space/13', 13),
  m('space/22', 22),
  m('space/30', 30),
  m('space/45', 45),
  m('radius/checkbox', 5),
  m('radius/progress-bar', 7),
  m('radius/illustration', 12),
  m('radius/summary-list', 13),
  m('radius/activity-card', 14),
  m('radius/inner-panel', 17),
  m('radius/search-area', 22),
  m('radius/outer-panel', 23),
  m('space/3', 3),
  m('space/5', 5),
  m('space/11', 11),
  m('size/step-number', 26, 'Ancho de la columna del número de paso (Paso / Casilla y etiqueta).'),
  m('size/step-row-min', 36, 'Altura mínima de una fila de paso (Paso / Casilla y etiqueta).'),
  m('border/width-default', 1.4, 'Grosor de borde de los controles en reposo y deshabilitados.'),
  m('border/width-strong', 2, 'Grosor de borde de los controles con hover o foco.'),
  m('focus/ring-width', 5, 'Grosor del anillo exterior de foco (semantic/color/focus).'),
  m('space/23', 23),
  m('size/accordion-row-min', 46, 'Altura mínima de la fila de pregunta (Ayuda / Acordeón interactivo).'),
  m('border/width-focus', 3, 'Grosor del borde de foco de las tarjetas (Ayuda / Acordeón interactivo).'),
  m('space/15', 15),
  m('size/field-min', 54, 'Altura mínima del campo de texto (Search / Campo · estados).'),
  m('border/width-focus-control', 4, 'Grosor del borde de foco de los botones (Botón / Retomo · sistema).'),
  m('focus/control-offset', 3, 'Separación blanca entre el control y el anillo de foco de botones y filtros.'),
];

const WEIGHT: Record<string, number> = { Regular: 400, 'Semi Bold': 600, Bold: 700 };

const t = (
  name: string,
  fontStyle: 'Regular' | 'Semi Bold',
  fontSize: number,
  lineHeight: number | null,
  fontFamily = 'Inter',
): TextStyleToken => ({
  name,
  fontFamily,
  fontStyle,
  fontWeight: WEIGHT[fontStyle],
  fontSize,
  lineHeight,
});

/** Estilos de texto locales de Figma, en el orden de Figma. */
export const typography: TextStyleToken[] = [
  t('Retomo / H1', 'Semi Bold', 38, 46),
  t('Retomo / H2', 'Semi Bold', 24, 32),
  t('Retomo / H3', 'Semi Bold', 19, 26),
  t('Retomo / Body', 'Regular', 16, 25),
  t('Retomo / Label', 'Regular', 15, 23),
  t('Retomo / Small', 'Regular', 13, 20),
  t('Retomo / Icon / Back', 'Semi Bold', 40, null),
  t('Retomo / Brand / Name', 'Regular', 29, null),
  t('Retomo / Body / Caption', 'Regular', 14, null),
  t('Retomo / Navigation / Step Number', 'Semi Bold', 16, null),
  t('Retomo / Body / Introduction', 'Regular', 17, null),
  t('Retomo / Control / Action', 'Semi Bold', 15, null),
  t('Retomo / Icon / Activity', 'Regular', 44, null),
  t('Retomo / Heading / Compact', 'Semi Bold', 20, null),
  t('Retomo / Heading / Activity Detail', 'Semi Bold', 23, null),
  t('Retomo / Heading / Section', 'Semi Bold', 22, null),
  t('Retomo / Heading / Callout', 'Semi Bold', 17, null),
  t('Retomo / Icon / Disclosure', 'Regular', 21, null),
  t('Retomo / Library / Title', 'Semi Bold', 26, null),
  t('Retomo / Label / Large', 'Regular', 17, null),
  t('Retomo / Status / Counter', 'Regular', 17, null),
  t('Retomo / Body / Emphasis', 'Semi Bold', 16, null),
  t('Retomo / Status / Badge', 'Semi Bold', 15, null),
  t('Retomo / Control / Filter Selected', 'Semi Bold', 15, null),
  t('Retomo / Icon / Check', 'Semi Bold', 20, null),
  t('Retomo / Label / Emphasis', 'Semi Bold', 13, 20),
  t('Retomo / Accordion / Question', 'Semi Bold', 15, 23),
  t('Retomo / Code', 'Regular', 16, 23, 'IBM Plex Mono'),
];

/** Pila de fuentes para cada familia de Figma, con respaldo del sistema. */
export const fontStack: Record<string, string> = {
  Inter: "'Inter', system-ui, 'Segoe UI', Roboto, sans-serif",
  'IBM Plex Mono': "'IBM Plex Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace",
};

/** Devuelve el valor hexadecimal de un color base o de un rol (resolviendo el alias). */
export function resolveColor(name: string): string {
  const role = semanticColor.find((r) => r.name === name);
  const base = color.find((col) => col.name === (role ? role.alias : name));
  if (!base) throw new Error(`Token de color desconocido: ${name}`);
  return base.alias ? resolveColor(base.alias) : base.value;
}

/** Genera el contenido de `tokens.css`. */
export function buildCss(): string {
  const lines: string[] = [
    '/* Archivo generado desde src/tokens/tokens.ts con `npm run tokens`. No editar a mano. */',
    '/* Fuente de verdad: Figma «Retomo» (https://www.figma.com/design/OUjThXVPzo0oHoNTt2yRTE/Retomo) */',
    ':root {',
    '  /* Retomo / Color · Paleta (modo Claro) */',
    ...color.map((tok) => `  --${cssVar(tok.name)}: ${tok.alias ? `var(--${cssVar(tok.alias)})` : tok.value};`),
    '',
    '  /* Retomo / Color · Roles (alias semánticos) */',
    ...semanticColor.map((tok) => `  --${cssVar(tok.name)}: var(--${cssVar(tok.alias)});`),
    '',
    '  /* Retomo / Medidas (modo Base) */',
    ...measures.map((tok) => `  --${cssVar(tok.name)}: ${tok.value}px;`),
    '',
    '  /* Estilos de texto */',
  ];
  for (const tok of typography) {
    const v = cssVar(tok.name);
    lines.push(
      `  --${v}-font-family: ${fontStack[tok.fontFamily]};`,
      `  --${v}-font-weight: ${tok.fontWeight};`,
      `  --${v}-font-size: ${tok.fontSize}px;`,
      `  --${v}-line-height: ${tok.lineHeight === null ? 'normal' : `${tok.lineHeight}px`};`,
    );
  }
  lines.push('}', '');
  return lines.join('\n');
}
