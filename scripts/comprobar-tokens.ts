// Comprueba que los estilos solo usan tokens: ni colores ni medidas escritos a mano. En las componentes,
// además, que se usa el rol (semantic/color/…) y no el color de la paleta al que apunta.
// Uso: npm run lint:tokens            (todo el repositorio)
//      node scripts/comprobar-tokens.ts <archivo…>   (solo esos archivos)
//
// Revisa los .css, los estilos en línea de .tsx/.ts/.jsx/.js y los .mdx de src/ y .storybook/.
// Lo usan también los hooks de Claude Code (.claude/hooks/tokens.ts) y la CI (npm run lint).
// La fuente de los tokens (src/tokens/tokens.ts y el tokens.css generado) no se revisa.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { color, cssVar, measures, semanticColor, typography } from '../src/tokens/tokens.ts';

export interface Hallazgo {
  archivo: string;
  linea: number;
  valor: string;
  mensaje: string;
}

type Parcial = Omit<Hallazgo, 'archivo' | 'linea'>;

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CARPETAS = ['src', '.storybook'];
const EXTENSIONES = new Set(['.css', '.tsx', '.ts', '.jsx', '.js', '.mdx']);
/** Fuente de los tokens: aquí sí viven los valores. */
const EXCLUIDOS = new Set(['src/tokens/tokens.ts', 'src/tokens/tokens.css']);

/* ---------- Sugerencias a partir de tokens.ts ---------- */

const ref = (nombreFigma: string) => `var(--${cssVar(nombreFigma)})`;

function hexNormalizado(hex: string): string {
  let h = hex.toLowerCase().replace('#', '');
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  if (h.length === 8 && h.endsWith('ff')) h = h.slice(0, 6);
  return `#${h}`;
}

/** Tokens de color que valen exactamente ese hexadecimal (roles semánticos primero). */
function tokensDeColor(hex: string): string[] {
  const valor = hexNormalizado(hex);
  const base = color.filter((c) => !c.alias && c.value.toLowerCase() === valor).map((c) => c.name);
  const roles = semanticColor.filter((r) => base.includes(r.alias)).map((r) => r.name);
  return [...roles, ...base].map(ref);
}

function grupoDeMedida(propiedad: string): string[] {
  if (/radius/.test(propiedad)) return ['radius'];
  if (/^(border|outline)(-.*)?-width$|^(border|outline)(-(top|right|bottom|left|block|inline)(-(start|end))?)?$/.test(propiedad))
    return ['border', 'focus'];
  if (/(^|-)(width|height|size)$|^(min|max)-/.test(propiedad)) return ['size', 'space'];
  return ['space'];
}

/** Tokens de medida que valen exactamente esos píxeles y son del tipo que encaja con la propiedad
 *  (un radio de 17 px no sirve como espaciado de 17 px). */
function tokensDeMedida(px: number, propiedad: string): string[] {
  if (propiedad === 'font-size')
    return [...new Set(typography.filter((t) => t.fontSize === px).map((t) => `var(--${cssVar(t.name)}-font-size)`))];
  if (propiedad === 'line-height')
    return typography.filter((t) => t.lineHeight === px).map((t) => `var(--${cssVar(t.name)}-line-height)`);
  const grupos = grupoDeMedida(propiedad);
  return measures.filter((m) => m.value === px && grupos.includes(m.name.split('/')[0])).map((m) => ref(m.name));
}

function sugerencia(opciones: string[]): string {
  if (!opciones.length) return 'no hay token de este tipo con ese valor: pregunta antes de inventar uno (el diseño está en Figma)';
  return `usa ${opciones.slice(0, 3).join(' o ')}`;
}

/* ---------- Revisión de un valor CSS ---------- */

const COLORES_CON_NOMBRE = new Set(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood ' +
    'cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray ' +
    'darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen ' +
    'darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue ' +
    'firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew ' +
    'hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan ' +
    'lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray ' +
    'lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue ' +
    'mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred ' +
    'midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid ' +
    'palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple ' +
    'rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue ' +
    'slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white ' +
    'whitesmoke yellow yellowgreen'
  ).split(' '),
);

/** Propiedades que llevan color: solo en ellas se buscan colores con nombre (`white`, `red`…). */
const PROPIEDAD_DE_COLOR = /^--|color|background|border|outline|shadow|fill|stroke|caret|accent|column-rule|text-decoration|text-emphasis/;
/** Propiedades de espaciado: en ellas tampoco vale un porcentaje. */
const PROPIEDAD_DE_ESPACIADO =
  /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left|outline-offset|border-spacing|scroll-margin|scroll-padding|text-indent)(-|$)/;
const UNIDADES =
  'px|rem|em|pt|pc|cm|mm|in|q|vh|vw|vmin|vmax|svh|lvh|dvh|svw|lvw|dvw|vi|vb|svi|svb|lvi|lvb|dvi|dvb|ch|ex|cap|ic|lh|rlh|cqw|cqh|cqi|cqb|cqmin|cqmax';
const MEDIDA = new RegExp(`(?<![\\w.#-])(-?(?:\\d+\\.?\\d*|\\.\\d+))(${UNIDADES}|%)(?![\\w-])`, 'gi');
const HEX = /#[0-9a-f]{3,8}(?![\w-])/gi;
const FUNCION_DE_COLOR = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/gi;

/** Quita `var(--nombre` (deja el valor de respaldo, que también se revisa), las cadenas y las url(). */
function limpiarValor(valor: string): string {
  return valor
    .replace(/(['"])(?:\\.|(?!\1)[^\\])*\1/g, ' ')
    .replace(/url\([^)]*\)/gi, ' ')
    .replace(/var\(\s*--[\w-]+\s*,?/g, ' ');
}

export function revisarValor(propiedad: string, valor: string, { enFontFace = false } = {}): Parcial[] {
  const prop = propiedad.toLowerCase();
  const v = limpiarValor(valor);
  const hallazgos: Parcial[] = [];

  for (const m of v.matchAll(HEX)) {
    const largo = m[0].length - 1;
    if (![3, 4, 6, 8].includes(largo)) continue;
    hallazgos.push({ valor: m[0], mensaje: `color escrito a mano en «${prop}»: ${sugerencia(tokensDeColor(m[0]))}` });
  }
  for (const m of v.matchAll(FUNCION_DE_COLOR))
    hallazgos.push({ valor: `${m[1]}()`, mensaje: `color escrito a mano en «${prop}»: usa un token de color (var(--…))` });
  if (PROPIEDAD_DE_COLOR.test(prop))
    for (const palabra of v.toLowerCase().match(/(?<![\w-])[a-z]+(?![\w-])/g) ?? [])
      if (COLORES_CON_NOMBRE.has(palabra))
        hallazgos.push({ valor: palabra, mensaje: `color con nombre en «${prop}»: usa un token de color (var(--…))` });

  const sinHex = v.replace(HEX, ' ');
  for (const m of sinHex.matchAll(MEDIDA)) {
    const numero = Number(m[1]);
    const unidad = m[2].toLowerCase();
    if (numero === 0) continue;
    if (unidad === '%' && !PROPIEDAD_DE_ESPACIADO.test(prop)) continue;
    const px = unidad === 'px' ? numero : unidad === 'rem' || unidad === 'em' ? numero * 16 : NaN;
    const opciones = Number.isNaN(px) ? [] : tokensDeMedida(Math.abs(px), prop);
    hallazgos.push({ valor: m[0], mensaje: `medida escrita a mano en «${prop}»: ${sugerencia(opciones)}` });
  }

  // Peso e interlineado sin unidad (600, 1.5) o con palabra clave (bold): son estilos de texto de Figma.
  const tipografiaEnCrudo =
    (prop === 'font-weight' || prop === 'line-height') && /(?<![\w.%-])(\d+\.?\d*|\.\d+)(?![\w.%-])/.test(sinHex);
  if (!enFontFace && (tipografiaEnCrudo || (prop === 'font-weight' && /\b(bold|bolder|lighter)\b/i.test(v))))
    hallazgos.push({
      valor: valor.trim(),
      mensaje: `«${prop}» escrito a mano: usa el token del estilo de texto, p. ej. var(--retomo-body-${prop})`,
    });

  return hallazgos;
}

/* ---------- CSS ---------- */

/** Sustituye por espacios lo que no debe revisarse, conservando los saltos de línea para contar líneas. */
const enBlanco = (s: string) => s.replace(/[^\n]/g, ' ');

function prepararCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, enBlanco)
    .replace(/(['"])(?:\\.|(?!\1)[^\\\n])*\1/g, (m) => m[0] + enBlanco(m.slice(1, -1)) + m[0])
    .replace(/url\([^)]*\)/gi, (m) => 'url(' + enBlanco(m.slice(4, -1)) + ')');
}

/** Tramos [inicio, fin) de los bloques @font-face, cuyos descriptores no son tokens. */
function bloquesFontFace(css: string): Array<[number, number]> {
  const tramos: Array<[number, number]> = [];
  for (const m of css.matchAll(/@font-face\s*\{/gi)) {
    let profundidad = 1;
    let i = m.index + m[0].length;
    while (i < css.length && profundidad > 0) {
      if (css[i] === '{') profundidad++;
      else if (css[i] === '}') profundidad--;
      i++;
    }
    tramos.push([m.index, i]);
  }
  return tramos;
}

const lineaDe = (texto: string, indice: number) => texto.slice(0, indice).split('\n').length;

export function revisarCss(css: string, desplazamientoLinea = 0): Array<Parcial & { linea: number }> {
  const limpio = prepararCss(css);
  const fontFace = bloquesFontFace(limpio);
  const hallazgos: Array<Parcial & { linea: number }> = [];
  const declaracion = /(?<![\w-])(--[\w-]+|-?[a-zA-Z][\w-]*)\s*:\s*([^;{}]+?)\s*(?=;|\}|$)/g;
  for (const m of limpio.matchAll(declaracion)) {
    // `a:hover {` no es una declaración: lo que sigue al valor es una llave de apertura.
    const despues = limpio.slice(m.index + m[0].length).trimStart();
    if (despues.startsWith('{')) continue;
    const enFontFace = fontFace.some(([a, b]) => m.index >= a && m.index < b);
    const valorOriginal = css.slice(m.index + m[0].indexOf(m[2], m[1].length), m.index + m[0].length);
    for (const h of revisarValor(m[1], valorOriginal, { enFontFace }))
      hallazgos.push({ ...h, linea: lineaDe(limpio, m.index) + desplazamientoLinea });
  }
  return hallazgos;
}

/* ---------- TSX / TS / MDX ---------- */

/** Propiedades de React que aceptan números sin unidad (React no les añade px). */
const SIN_UNIDAD = new Set([
  'animationIterationCount', 'aspectRatio', 'columnCount', 'columns', 'flex', 'flexGrow', 'flexShrink', 'gridArea',
  'gridColumn', 'gridColumnEnd', 'gridColumnStart', 'gridRow', 'gridRowEnd', 'gridRowStart', 'opacity', 'order',
  'orphans', 'scale', 'tabSize', 'widows', 'zIndex', 'zoom', 'fillOpacity', 'strokeOpacity', 'stopOpacity',
]);

const aGuiones = (camel: string) =>
  camel.startsWith('--') ? camel : camel.replace(/^(Webkit|Moz|ms)/, (p) => `-${p.toLowerCase()}`).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Encuentra el cierre de un objeto que empieza en `inicio` (posición de su `{`). */
function cierre(texto: string, inicio: number): number {
  let profundidad = 0;
  for (let i = inicio; i < texto.length; i++) {
    const c = texto[i];
    if (c === '\'' || c === '"' || c === '`') {
      const fin = texto.indexOf(c, i + 1);
      if (fin === -1) return texto.length;
      i = fin;
    } else if (c === '{') profundidad++;
    else if (c === '}' && --profundidad === 0) return i;
  }
  return texto.length;
}

function revisarObjetoDeEstilo(fuente: string, inicio: number, fin: number): Array<Parcial & { linea: number }> {
  const hallazgos: Array<Parcial & { linea: number }> = [];
  const cuerpo = fuente.slice(inicio, fin);
  const par =
    /(?<![\w$.])([A-Za-z_$][\w$]*|'[^']+'|"[^"]+")\s*:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|-?(?:\d+\.?\d*|\.\d+)(?![\w.]))/g;
  for (const m of cuerpo.matchAll(par)) {
    const clave = m[1].replace(/^['"]|['"]$/g, '');
    const prop = aGuiones(clave);
    const crudo = m[2];
    const linea = lineaDe(fuente, inicio + m.index);
    if (/^['"`]/.test(crudo)) {
      const valor = crudo.slice(1, -1).replace(/\$\{[^}]*\}/g, ' ');
      for (const h of revisarValor(prop, valor)) hallazgos.push({ ...h, linea });
    } else {
      const numero = Number(crudo);
      if (numero === 0 || SIN_UNIDAD.has(clave)) continue;
      if (clave === 'fontWeight' || clave === 'lineHeight')
        hallazgos.push({ valor: crudo, linea, mensaje: `«${prop}» escrito a mano: usa el token del estilo de texto` });
      else
        hallazgos.push({
          valor: crudo,
          linea,
          mensaje: `medida escrita a mano en «${prop}» (React la convierte en ${crudo}px): ${sugerencia(tokensDeMedida(Math.abs(numero), prop))}`,
        });
    }
  }
  return hallazgos;
}

const COLOR_EN_CADENA = /^\s*(#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\))\s*$/i;

export function revisarJsx(fuente: string, { mdx = false } = {}): Array<Parcial & { linea: number }> {
  const hallazgos: Array<Parcial & { linea: number }> = [];
  // En MDX el texto y los bloques de código son documentación, no estilos.
  const texto = mdx ? fuente.replace(/^(```|~~~)[\s\S]*?^\1/gm, enBlanco) : fuente;

  // style={{ … }}. Un objeto de estilos declarado aparte (const s = {…}; style={s}) no se sigue,
  // pero sus colores sí se detectan con la última comprobación.
  for (const m of texto.matchAll(/\bstyle\s*=\s*\{\s*\{/g)) {
    const abre = m.index + m[0].lastIndexOf('{');
    hallazgos.push(...revisarObjetoDeEstilo(texto, abre, cierre(texto, abre)));
  }
  // style="…" (HTML dentro de MDX)
  for (const m of texto.matchAll(/\bstyle\s*=\s*(["'])([^"']*)\1/g))
    hallazgos.push(...revisarCss(`x{${m[2]}}`, lineaDe(texto, m.index) - 1));
  // <style>…</style>
  for (const m of texto.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const css = m[1].replace(/^\s*\{\s*`|`\s*\}\s*$/g, (s) => enBlanco(s));
    hallazgos.push(...revisarCss(css, lineaDe(texto, m.index) - 1));
  }
  // Cualquier cadena que sea solo un color: fill="#fff", const c = 'rgb(…)'…
  for (const m of texto.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const c = COLOR_EN_CADENA.exec(m[2]);
    if (!c) continue;
    const opciones = c[1].startsWith('#') ? tokensDeColor(c[1]) : [];
    hallazgos.push({ valor: c[1], linea: lineaDe(texto, m.index), mensaje: `color escrito a mano: ${sugerencia(opciones)}` });
  }

  // Un mismo valor puede salir por dos caminos (style={{color: '#fff'}}): uno por línea y valor basta.
  const vistos = new Set<string>();
  return hallazgos.filter((h) => {
    const clave = `${h.linea}|${h.valor}`;
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
}

/* ---------- Paleta en las componentes ---------- */

/** Si cambia el color de un rol, tienen que cambiar todas las componentes: usan el rol, no la paleta. */
const rolesDe = (base: string) => semanticColor.filter((r) => r.alias === base).map((r) => ref(r.name));

/** Color de la paleta por su variable CSS (`brand-violet`) o por su nombre de Figma (`brand/violet`). */
const PALETA = new Map(color.flatMap((c) => [[cssVar(c.name), c], [c.name, c]] as const));

/** Los que ya dicen para qué son (`status/…`, o alias como `border/card`) no necesitan un rol. */
const conFuncion = (c: (typeof color)[number]) => Boolean(c.alias) || c.name.startsWith('status/');

/** Usos de la paleta. Los ejemplos de código de un MDX también cuentan: los agentes los copian. */
function usosDePaleta(contenido: string) {
  const texto = contenido.replace(/\/\*[\s\S]*?\*\//g, enBlanco).replace(/(^|[\s;{}])\/\/[^\n]*/g, enBlanco);
  return [...texto.matchAll(/var\(\s*--([\w-]+)|cssVarRef\(\s*['"`]([^'"`]+)/g)].flatMap((m) => {
    const token = PALETA.get(m[1] ?? m[2]);
    return token ? [{ token, linea: lineaDe(texto, m.index) }] : [];
  });
}

const esComponente = (rel: string) => rel.startsWith('src/componentes/');

function revisarPaleta(contenido: string): Array<Parcial & { linea: number }> {
  return usosDePaleta(contenido).flatMap(({ token, linea }) => {
    const roles = rolesDe(token.name);
    return roles.length ? [{ valor: ref(token.name), linea, mensaje: `es un color de la paleta que ya tiene rol: usa ${roles.join(' o ')}` }] : [];
  });
}

/** Colores de la paleta sin rol que usan las componentes: no es un fallo, pero falta decidir su rol en Figma. */
export function paletaSinRol(archivo: string, contenido: string): Array<{ token: string; archivo: string; linea: number }> {
  const rel = relativa(archivo);
  if (!esComponente(rel) || !seRevisa(rel)) return [];
  return usosDePaleta(contenido)
    .filter(({ token }) => !rolesDe(token.name).length && !conFuncion(token))
    .map(({ token, linea }) => ({ token: token.name, archivo: rel, linea }));
}

/* ---------- Archivos ---------- */

const relativa = (archivo: string) => path.relative(RAIZ, path.resolve(RAIZ, archivo)).split(path.sep).join('/');

/** ¿Este archivo lo vigila la regla? */
export function seRevisa(archivo: string): boolean {
  const rel = relativa(archivo);
  if (rel.startsWith('..') || EXCLUIDOS.has(rel)) return false;
  if (!CARPETAS.some((c) => rel === c || rel.startsWith(`${c}/`))) return false;
  if (/\.(test|spec)\.[jt]sx?$/.test(rel) || rel.endsWith('.d.ts')) return false;
  return EXTENSIONES.has(path.extname(rel));
}

export function revisarContenido(archivo: string, contenido: string): Hallazgo[] {
  const rel = relativa(archivo);
  const ext = path.extname(rel);
  const parciales = ext === '.css' ? revisarCss(contenido) : revisarJsx(contenido, { mdx: ext === '.mdx' });
  if (esComponente(rel)) parciales.push(...revisarPaleta(contenido));
  return parciales.map((h) => ({ archivo: rel, ...h })).sort((a, b) => a.linea - b.linea);
}

export function revisarArchivo(archivo: string): Hallazgo[] {
  if (!seRevisa(archivo)) return [];
  return revisarContenido(archivo, readFileSync(path.resolve(RAIZ, archivo), 'utf8'));
}

export function archivosDelRepositorio(): string[] {
  const archivos: string[] = [];
  const recorrer = (carpeta: string) => {
    let entradas: string[];
    try {
      entradas = readdirSync(carpeta);
    } catch {
      return;
    }
    for (const nombre of entradas) {
      if (nombre === 'node_modules' || nombre.startsWith('.git')) continue;
      const ruta = path.join(carpeta, nombre);
      if (statSync(ruta).isDirectory()) recorrer(ruta);
      else if (seRevisa(ruta)) archivos.push(relativa(ruta));
    }
  };
  for (const c of CARPETAS) recorrer(path.join(RAIZ, c));
  return archivos.sort();
}

export function formatear(hallazgos: Hallazgo[]): string {
  return hallazgos.map((h) => `${h.archivo}:${h.linea} — «${h.valor}» ${h.mensaje}`).join('\n');
}

export const AYUDA =
  'Regla del sistema de diseño: solo tokens. Sustituye cada valor por su token (var(--…) de src/tokens/tokens.css). ' +
  'En las componentes, si el color tiene un rol (semantic/color/…), usa el rol y no la paleta. ' +
  'Si no existe el token, no lo inventes ni dejes el valor: pregunta a la persona (el diseño está en Figma).';

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const pedidos = process.argv.slice(2);
  const archivos = pedidos.length ? pedidos.filter(seRevisa) : archivosDelRepositorio();
  const hallazgos = archivos.flatMap(revisarArchivo);
  if (hallazgos.length) {
    console.error(formatear(hallazgos));
    console.error(`\n${hallazgos.length} valor(es) que corregir. ${AYUDA}`);
    process.exit(1);
  }
  console.log(`Tokens: ${archivos.length} archivo(s) revisados, ningún color ni medida escritos a mano.`);
  const sinRol = new Map<string, string[]>();
  for (const a of archivos)
    for (const { token, archivo, linea } of paletaSinRol(a, readFileSync(path.resolve(RAIZ, a), 'utf8')))
      sinRol.set(token, [...(sinRol.get(token) ?? []), `${path.basename(archivo)}:${linea}`]);
  if (sinRol.size) {
    console.log('\nAviso: estas componentes usan colores de la paleta que no tienen rol. No es un fallo; el rol se decide en Figma.');
    for (const [token, usos] of sinRol) console.log(`  ${token}: ${usos.join(', ')}`);
  }
}
