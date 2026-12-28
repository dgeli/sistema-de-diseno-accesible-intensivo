// Genera la documentación que viaja dentro del paquete @dgeli/retomo. Uso: npm run docs
//
// No se escribe documentación nueva: se traduce a Markdown la que ya existe.
//   - Las páginas MDX de Storybook (src/componentes/**/*.mdx y src/foundations/*.mdx).
//   - Los contratos de accesibilidad (<Nombre>.a11y.json).
//   - Las props y el código de las historias, del manifiesto que Storybook escribe al compilar
//     (features.componentsManifest en .storybook/main.ts).
//   - Los tokens (src/tokens/tokens.ts).
//
// Escribe docs/ (llms.txt, componentes/*.md, fundamentos/*.md, tokens.json, manifest.json) y
// skills/retomo/SKILL.md, y añade a cada .d.ts de dist/ la ruta de su ficha.
// Un bloque MDX que no sabe traducir detiene la generación: nunca se pierde contenido en silencio.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { color, cssVar, measures, resolveColor, semanticColor, typography, type FigmaScope } from '../src/tokens/tokens.ts';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PAQUETE = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8')) as { name: string; version: string };

// ---------- Tipos de lo que se lee ----------

export interface Contrato {
  figma: { fileKey: string; nodeId: string; nombre: string; ficha: { id: string; nombre: string } | null; sinFicha?: string | null };
  apg: { patron: string | null; url?: string | null; ejemplos?: { nombre: string; url: string }[]; consultado: string; actualizado?: string | null; sinPatron?: string | null; partes?: { parte: string; patron: string; url: string; motivo?: string }[] };
  html: { elemento: string; estructura?: string };
  nombreAccesible: { origen: string; excluye?: string[] };
  teclado: { tecla: string; efecto: string; fuente?: string; historia: string }[];
  foco: string;
  atributos: { atributo: string; donde?: string; motivo: string; fuente?: string }[];
  wcag: { criterio: string; nombre?: string; como: string }[];
  noAplica: { punto: string; motivo: string }[];
  pruebasManuales: string[];
  [otro: string]: unknown;
}

export interface Prop {
  nombre: string;
  tipo: string;
  obligatoria: boolean;
  porDefecto: string | null;
  descripcion: string;
}

export interface Historia {
  /** Nombre del export en el archivo de historias, p. ej. `PrimarioNormal`. */
  exportacion: string;
  /** Nombre visible en Storybook, p. ej. «Tipo=Primario, Estado=Normal». */
  nombre: string;
  codigo: string;
}

/** Lo que necesita el traductor de MDX para una página. */
export interface Contexto {
  archivo: string;
  /** Nombre de la componente de la página: sus props obligatorias deben aparecer en cada ejemplo. */
  componente?: string;
  /** Título del encabezado principal a partir del título del Banner. */
  titulo?: (tituloBanner: string) => string;
  contrato?: Contrato;
  props?: Prop[];
  historias?: Map<string, Historia>;
  /** Enlaces de Storybook (`?path=/docs/<id>`) → ruta relativa del .md generado. */
  enlaces?: Map<string, string>;
}

// ---------- Utilidades de Markdown ----------

const celda = (texto: string) => texto.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');

export function tabla(columnas: string[], filas: string[][]): string {
  return [
    `| ${columnas.join(' | ')} |`,
    `| ${columnas.map(() => '---').join(' | ')} |`,
    ...filas.map((f) => `| ${f.map(celda).join(' | ')} |`),
  ].join('\n');
}

const urlFigma = (fileKey: string, nodeId: string) =>
  `https://www.figma.com/design/${fileKey}/Retomo?node-id=${nodeId.replace(':', '-')}`;

/** El código de una historia, como lo usaría un proyecto: sin `fn()` de Storybook. */
export function limpiarCodigo(codigo: string): string {
  return codigo.replace(/\bfn\(\)/g, '() => {}').replace(/\r\n/g, '\n');
}

// ---------- Bloques: el mismo contenido que pintan src/componentes/docs/bloques.tsx y src/foundations/blocks.tsx ----------

function origenFigma({ figma, apg }: Contrato): string {
  const ejemplos = apg.ejemplos?.map((e) => ` · [${e.nombre}](${e.url})`).join('') ?? '';
  return [
    `- **Componente en Figma:** [${figma.nombre}](${urlFigma(figma.fileKey, figma.nodeId)})`,
    `- **Ficha:** ${figma.ficha ? `[${figma.ficha.nombre}](${urlFigma(figma.fileKey, figma.ficha.id)})` : `Sin ficha. ${figma.sinFicha ?? ''}`.trim()}`,
    `- **Patrón APG:** ${apg.patron && apg.url ? `[${apg.patron}](${apg.url})` : 'Sin patrón propio'}${ejemplos}`,
    ...(apg.sinPatron ? [`  - ${apg.sinPatron}`] : []),
    ...(apg.partes ?? []).map((p) => `  - **${p.parte}:** [${p.patron}](${p.url})${p.motivo ? `. ${p.motivo}` : ''}`),
    `- **APG consultada:** ${apg.consultado}${apg.actualizado ? ` (página actualizada el ${apg.actualizado})` : ''}`,
  ].join('\n');
}

function tablaTeclado(c: Contrato): string {
  return [
    'Teclado y puntero. Cada fila se prueba en la historia indicada.',
    '',
    tabla(['Tecla', 'Efecto', 'Fuente', 'Historia que lo prueba'], c.teclado.map((t) => [t.tecla, t.efecto, t.fuente ?? '', t.historia])),
  ].join('\n');
}

function tablaAtributos(c: Contrato): string {
  return [
    `- **Elemento:** ${c.html.elemento}`,
    ...(c.html.estructura ? [`- **Estructura:** ${c.html.estructura}`] : []),
    `- **Nombre accesible:** ${c.nombreAccesible.origen}`,
    ...(c.nombreAccesible.excluye ?? []).map((e) => `- **No forma parte del nombre:** ${e}`),
    `- **Foco:** ${c.foco}`,
    '',
    'Roles, estados y atributos.',
    '',
    tabla(['Atributo', 'Dónde', 'Para qué'], c.atributos.map((a) => [a.atributo, a.donde ?? '', a.motivo])),
  ].join('\n');
}

function criteriosWcag(c: Contrato): string {
  const partes = [
    'Criterios WCAG 2.2 y cómo se cumplen.',
    '',
    tabla(['Criterio', 'Nombre', 'Cómo se cumple'], c.wcag.map((w) => [w.criterio, w.nombre ?? '', w.como])),
  ];
  if (c.noAplica.length > 0) {
    partes.push('', 'Lo que no se aplica, y por qué.', '', tabla(['Punto', 'Motivo'], c.noAplica.map((n) => [n.punto, n.motivo])));
  }
  return partes.join('\n');
}

function pruebasManuales(c: Contrato): string {
  return [
    'Las historias prueban el teclado y pasan axe, pero no sustituyen estas pruebas manuales. Registra el navegador, el lector de pantalla y sus versiones.',
    '',
    ...c.pruebasManuales.map((p) => `- ${p}`),
  ].join('\n');
}

function tablaProps(props: Prop[]): string {
  return tabla(
    ['Prop', 'Tipo', 'Obligatoria', 'Por defecto', 'Descripción'],
    props.map((p) => [`\`${p.nombre}\``, `\`${p.tipo}\``, p.obligatoria ? 'Sí' : 'No', p.porDefecto ? `\`${p.porDefecto}\`` : '—', p.descripcion]),
  );
}

const ETIQUETA_SCOPE: Record<FigmaScope, string> = {
  ALL_FILLS: 'Todos los rellenos',
  FRAME_FILL: 'Relleno de marco',
  SHAPE_FILL: 'Relleno de forma',
  TEXT_FILL: 'Texto',
  STROKE_COLOR: 'Borde',
  GAP: 'Separación (gap)',
  CORNER_RADIUS: 'Radio de esquina',
  WIDTH_HEIGHT: 'Ancho y alto',
  STROKE_FLOAT: 'Grosor de borde',
  EFFECT_FLOAT: 'Efectos (sombra, anillo)',
};
const usos = (scopes: FigmaScope[]) => scopes.map((s) => ETIQUETA_SCOPE[s]).join(', ');

function tablaRoles(): string {
  return tabla(
    ['Rol (Figma)', 'Variable CSS', 'Alias de', 'Valor', 'Descripción'],
    semanticColor.map((t) => [`\`${t.name}\``, `\`var(--${cssVar(t.name)})\``, `\`${t.alias}\``, resolveColor(t.name), t.description]),
  );
}

function tablaPaleta(familia?: string): string {
  const tokens = familia ? color.filter((t) => t.name.startsWith(`${familia}/`)) : color;
  return tabla(
    ['Color (Figma)', 'Variable CSS', 'Valor', 'Uso en Figma', 'Descripción'],
    tokens.map((t) => [`\`${t.name}\``, `\`var(--${cssVar(t.name)})\``, t.alias ? `${t.value} (alias de \`${t.alias}\`)` : t.value, usos(t.scopes), t.description]),
  );
}

// Mismos grupos que MeasureTable en src/foundations/blocks.tsx.
const GRUPOS_MEDIDAS: Record<string, string[]> = { space: ['space/'], radius: ['radius/'], size: ['size/'], grosor: ['border/', 'focus/'] };

function tablaMedidas(grupo: string): string {
  const prefijos = GRUPOS_MEDIDAS[grupo];
  if (!prefijos) throw new Error(`MeasureTable: grupo desconocido «${grupo}»`);
  const tokens = measures.filter((t) => prefijos.some((p) => t.name.startsWith(p))).sort((a, b) => a.value - b.value);
  return tabla(
    ['Medida (Figma)', 'Variable CSS', 'Valor', 'Uso en Figma', 'Descripción'],
    tokens.map((t) => [`\`${t.name}\``, `\`var(--${cssVar(t.name)})\``, `${t.value} px`, usos(t.scopes), t.description]),
  );
}

function tablaTipografia(): string {
  return [
    'Cada estilo da cuatro variables CSS: `-font-family`, `-font-weight`, `-font-size` y `-line-height`.',
    '',
    tabla(
      ['Estilo (Figma)', 'Prefijo CSS', 'Familia', 'Peso', 'Tamaño', 'Interlineado'],
      typography.map((t) => [`\`${t.name}\``, `\`--${cssVar(t.name)}-*\``, t.fontFamily, `${t.fontStyle} (${t.fontWeight})`, `${t.fontSize} px`, t.lineHeight === null ? 'Auto' : `${t.lineHeight} px`]),
    ),
  ].join('\n');
}

// ---------- Traductor de MDX ----------

/** Valor de un atributo JSX: `nombre="texto"` o `nombre={expresión}`. */
function atributo(bloque: string, nombre: string): string | undefined {
  const texto = bloque.match(new RegExp(`\\b${nombre}="([^"]*)"`));
  if (texto) return texto[1];
  const inicio = bloque.search(new RegExp(`\\b${nombre}=\\{`));
  if (inicio < 0) return undefined;
  let i = bloque.indexOf('{', inicio);
  let profundidad = 0;
  const desde = i + 1;
  for (; i < bloque.length; i++) {
    if (bloque[i] === '{') profundidad++;
    else if (bloque[i] === '}' && --profundidad === 0) return bloque.slice(desde, i).trim();
  }
  throw new Error(`Atributo ${nombre} sin cerrar`);
}

/** Contenido de texto de un bloque con hijos: `<Banner …>texto</Banner>`. */
function hijos(bloque: string, etiqueta: string): string {
  const m = bloque.match(new RegExp(`^<${etiqueta}[^>]*>([\\s\\S]*)</${etiqueta}>\\s*$`));
  return m ? m[1].split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(' ') : '';
}

function requerir<T>(valor: T | undefined, que: string, ctx: Contexto): T {
  if (valor === undefined) throw new Error(`${ctx.archivo}: falta ${que}`);
  return valor;
}

/**
 * Un ejemplo no puede dejar fuera props obligatorias: un agente lo copiaría tal cual y no compilaría.
 * Pasa cuando las historias reparten los args con «...objeto»: Storybook no sabe escribirlos en el código.
 */
export function comprobarEjemplo(historia: Historia, ctx: Contexto) {
  if (!ctx.componente || !ctx.props) return;
  const obligatorias = ctx.props.filter((p) => p.obligatoria).map((p) => p.nombre);
  for (const m of historia.codigo.matchAll(new RegExp(`<${ctx.componente}\\b`, 'g'))) {
    let i = m.index! + m[0].length;
    let profundidad = 0;
    for (; i < historia.codigo.length; i++) {
      const c = historia.codigo[i];
      if (c === '{') profundidad++;
      else if (c === '}') profundidad--;
      else if (c === '>' && profundidad === 0) break;
    }
    const etiqueta = historia.codigo.slice(m.index!, i);
    if (etiqueta.includes('{...')) continue;
    const faltan = obligatorias.filter((p) => !new RegExp(`\\s${p}=`).test(etiqueta));
    if (faltan.length) {
      throw new Error(
        `${ctx.archivo}: el ejemplo de la historia ${historia.exportacion} no lleva ${faltan.join(', ')}, que son obligatorias. Escribe esos args uno a uno en la historia (no con «...objeto»), para que Storybook los ponga en el código.`,
      );
    }
  }
}

function traducirBloque(etiqueta: string, bloque: string, ctx: Contexto): string | null {
  switch (etiqueta) {
    case 'Meta':
      return null;
    case 'Banner': {
      const titulo = requerir(atributo(bloque, 'title'), 'el título del Banner', ctx);
      const texto = hijos(bloque, 'Banner');
      return [`# ${ctx.titulo ? ctx.titulo(titulo) : titulo}`, ...(texto ? ['', texto] : [])].join('\n');
    }
    case 'RuleGrid': {
      const reglas = runInNewContext(`(${requerir(atributo(bloque, 'rules'), 'rules', ctx)})`, {}) as { title: string; text: string; owners?: string }[];
      return reglas.map((r) => `- **${r.title}**${r.owners ? ` (${r.owners})` : ''}: ${r.text}`).join('\n');
    }
    case 'OrigenFigma':
      return origenFigma(requerir(ctx.contrato, 'el contrato .a11y.json', ctx));
    case 'TablaTeclado':
      return tablaTeclado(requerir(ctx.contrato, 'el contrato .a11y.json', ctx));
    case 'TablaAtributos':
      return tablaAtributos(requerir(ctx.contrato, 'el contrato .a11y.json', ctx));
    case 'CriteriosWcag':
      return criteriosWcag(requerir(ctx.contrato, 'el contrato .a11y.json', ctx));
    case 'PruebasManuales':
      return pruebasManuales(requerir(ctx.contrato, 'el contrato .a11y.json', ctx));
    case 'Controls':
      return tablaProps(requerir(ctx.props, 'las props del manifiesto de Storybook', ctx));
    case 'Canvas': {
      const of = requerir(atributo(bloque, 'of'), 'of en <Canvas>', ctx);
      const exportacion = of.replace(/^Historias\./, '');
      const historia = ctx.historias?.get(exportacion);
      if (!historia) throw new Error(`${ctx.archivo}: la historia ${exportacion} no está en el manifiesto de Storybook`);
      comprobarEjemplo(historia, ctx);
      return [`**${historia.nombre}**`, '', '```tsx', historia.codigo, '```'].join('\n');
    }
    case 'RoleTable':
      return tablaRoles();
    case 'ColorPalette':
      return tablaPaleta(atributo(bloque, 'family'));
    case 'MeasureTable':
      return tablaMedidas(requerir(atributo(bloque, 'group'), 'group en <MeasureTable>', ctx));
    case 'TypeScale':
      return tablaTipografia();
    default:
      throw new Error(`${ctx.archivo}: no sé traducir el bloque <${etiqueta}>. Añádelo a scripts/build-docs.ts para que su contenido no se pierda.`);
  }
}

/** Convierte una página MDX en Markdown: conserva la prosa y traduce cada bloque JSX. */
export function mdxAMarkdown(fuente: string, ctx: Contexto): string {
  const lineas = fuente.replace(/\r\n/g, '\n').split('\n');
  const salida: string[] = [];
  let enCodigo = false;
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (linea.startsWith('```')) enCodigo = !enCodigo;
    if (enCodigo || linea.startsWith('```')) {
      salida.push(linea);
      continue;
    }
    if (/^import\s/.test(linea)) continue;
    const apertura = linea.match(/^<([A-Z]\w*)/);
    if (!apertura) {
      salida.push(ctx.enlaces ? reescribirEnlaces(linea, ctx.enlaces) : linea);
      continue;
    }
    const etiqueta = apertura[1];
    const bloque = [linea];
    const cerrado = (l: string) => /\/>\s*$/.test(l) || l.includes(`</${etiqueta}>`);
    while (!cerrado(bloque[bloque.length - 1]) || abiertoEnLlaves(bloque.join('\n'))) {
      if (++i >= lineas.length) throw new Error(`${ctx.archivo}: el bloque <${etiqueta}> no se cierra`);
      bloque.push(lineas[i]);
    }
    const md = traducirBloque(etiqueta, bloque.join('\n'), ctx);
    if (md !== null) salida.push(md);
  }
  return `${salida.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

const abiertoEnLlaves = (texto: string) => (texto.match(/\{/g)?.length ?? 0) !== (texto.match(/\}/g)?.length ?? 0);

function reescribirEnlaces(linea: string, enlaces: Map<string, string>): string {
  return linea.replace(/\]\(\?path=\/docs\/([^)]+)\)/g, (_todo, id: string) => {
    const destino = enlaces.get(decodeURIComponent(id));
    if (!destino) throw new Error(`Enlace a una página de Storybook que no está en docs/: ?path=/docs/${id}`);
    return `](${destino})`;
  });
}

// ---------- Manifiesto de Storybook ----------

interface EntradaManifiesto {
  id: string;
  name: string;
  description?: string;
  docgen?: { $ref: string };
  stories?: { $ref: string };
}

/** Lee el manifiesto de un Storybook compilado y resuelve sus `$ref`. */
export function leerManifiesto(dirStorybook: string) {
  const dirManifiestos = join(dirStorybook, 'manifests');
  const archivo = join(dirManifiestos, 'components.json');
  if (!existsSync(archivo)) {
    throw new Error(`No encuentro ${archivo}. Compila Storybook con features.componentsManifest (npm run docs lo hace).`);
  }
  const resolver = (ref: string) => {
    const [ruta, puntero] = ref.split('#');
    let valor = JSON.parse(readFileSync(join(dirManifiestos, ruta), 'utf8'));
    for (const parte of puntero.split('/').filter(Boolean)) valor = valor[decodeURIComponent(parte)];
    return valor;
  };
  const componentes = (JSON.parse(readFileSync(archivo, 'utf8')) as { components: Record<string, EntradaManifiesto> }).components;
  return Object.values(componentes).map((c) => {
    const docgen = c.docgen ? resolver(c.docgen.$ref) : undefined;
    const historias = c.stories ? resolver(c.stories.$ref) : undefined;
    const meta = docgen?.reactComponentMeta as
      | { exportName: string; filePath: string; props: Record<string, { name: string; required: boolean; type: { name: string; raw?: string }; description: string; defaultValue: { value: string } | null }> }
      | undefined;
    return {
      id: c.id,
      nombre: c.name,
      descripcion: c.description ?? '',
      archivo: meta?.filePath.replace(/\\/g, '/'),
      exportacion: meta?.exportName,
      props: Object.values(meta?.props ?? {}).map(
        (p): Prop => ({
          nombre: p.name,
          tipo: p.type.raw ?? p.type.name,
          obligatoria: p.required,
          porDefecto: p.defaultValue?.value ?? null,
          descripcion: p.description.replace(/\r?\n/g, ' '),
        }),
      ),
      historias: new Map<string, Historia>(
        Object.values((historias?.stories ?? {}) as Record<string, { name: string; snippet?: string }>).flatMap((h) => {
          const exportacion = h.snippet?.match(/^const (\w+) =/)?.[1];
          return exportacion ? [[exportacion, { exportacion, nombre: h.name, codigo: limpiarCodigo(h.snippet!) }] as const] : [];
        }),
      ),
    };
  });
}

/** Páginas de documentación sueltas del Storybook compilado (Fundamentos): id y título. */
function leerDocsStorybook(dirStorybook: string): { id: string; titulo: string }[] {
  const archivo = join(dirStorybook, 'manifests', 'docs.json');
  if (!existsSync(archivo)) return [];
  const docs = (JSON.parse(readFileSync(archivo, 'utf8')) as { docs: Record<string, { id: string; title: string }> }).docs;
  return Object.values(docs).map((d) => ({ id: d.id, titulo: d.title }));
}

// ---------- Código de apoyo de las historias ----------

/**
 * Componentes de ejemplo que usan las historias y no son de la librería (p. ej. PantallaDeEjemplo):
 * se copia su código, con las constantes y funciones del archivo de historias de las que dependen.
 */
export function codigoDeApoyo(fuenteHistorias: string, codigos: string[], exportadas: Set<string>, paquete: string): string {
  const usadas = new Set(codigos.flatMap((c) => [...c.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1])).filter((n) => !exportadas.has(n)));
  if (usadas.size === 0) return '';
  const lineas = fuenteHistorias.replace(/\r\n/g, '\n').split('\n');

  // Declaraciones de primer nivel (function o const), hasta que se cierran sus llaves y paréntesis.
  const declaraciones = new Map<string, string>();
  for (let i = 0; i < lineas.length; i++) {
    const m = lineas[i].match(/^(?:function|const)\s+(\w+)/);
    if (!m) continue;
    const bloque = [lineas[i]];
    const abierto = () => {
      const t = bloque.join('\n').replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g, '');
      return (t.match(/[{[(]/g)?.length ?? 0) > (t.match(/[}\])]/g)?.length ?? 0);
    };
    while (abierto() && i + 1 < lineas.length) bloque.push(lineas[++i]);
    declaraciones.set(m[1], bloque.join('\n'));
  }

  const incluidas = new Set<string>();
  const pendientes = [...usadas];
  while (pendientes.length) {
    const nombre = pendientes.shift()!;
    const codigo = declaraciones.get(nombre);
    if (!codigo || incluidas.has(nombre)) continue;
    incluidas.add(nombre);
    for (const [otro] of declaraciones) if (otro !== nombre && new RegExp(`\\b${otro}\\b`).test(codigo)) pendientes.push(otro);
  }
  const faltan = [...usadas].filter((n) => !declaraciones.has(n));
  if (faltan.length) throw new Error(`Las historias usan ${faltan.join(', ')}, que no está en la librería ni en el archivo de historias`);
  // En el archivo, las dependencias van antes de quien las usa: se respeta ese orden.
  // Un fn() de Storybook guardado en una constante se llama con argumentos: se cambia por una función que los acepta.
  const cuerpo = limpiarCodigo(
    [...declaraciones].filter(([n]) => incluidas.has(n)).map(([, c]) => c).join('\n\n').replace(/^(const \w+ = )fn\(\);$/gm, '$1(..._args: unknown[]) => {};'),
  );

  // Importaciones que usa ese código: React, las componentes (desde el paquete) y las imágenes .svg.
  const usa = (nombre: string) => new RegExp(`\\b${nombre}\\b`).test(cuerpo);
  const deLaLibreria = [...exportadas].filter(usa);
  const importaciones: string[] = [];
  for (const linea of lineas.filter((l) => l.startsWith('import '))) {
    const desde = linea.match(/from '([^']+)'/)?.[1];
    const nombrados = linea.match(/\{([^}]*)\}/)?.[1].split(',').map((n) => n.trim().replace(/^type\s+/, '')).filter(Boolean) ?? [];
    if (desde === 'react') {
      const usados = nombrados.filter(usa);
      if (usados.length) importaciones.push(`import { ${usados.join(', ')} } from 'react';`);
    } else if (desde?.endsWith('.svg')) {
      const nombre = linea.match(/^import (\w+) from/)?.[1];
      if (nombre && usa(nombre)) importaciones.push(`${linea} // una ilustración .svg de tu proyecto`);
    } else if (desde?.startsWith('.') && !desde.includes('.storybook')) {
      for (const n of nombrados) if (!exportadas.has(n) && /Props$/.test(n) && usa(n)) deLaLibreria.push(`type ${n}`);
    }
  }
  if (deLaLibreria.length) importaciones.unshift(`import { ${[...new Set(deLaLibreria)].join(', ')} } from '${paquete}';`);
  return `${importaciones.join('\n')}\n\n${cuerpo}`;
}

// ---------- Generación ----------

export interface ComponenteExportado {
  nombre: string;
  /** Ruta del .tsx desde la raíz, p. ej. `src/componentes/Boton/RetomoSistema/RetomoSistema.tsx`. */
  archivo: string;
}

/** Las componentes que exporta la librería (src/index.ts). */
export function componentesExportadas(): ComponenteExportado[] {
  const indice = readFileSync(join(RAIZ, 'src/index.ts'), 'utf8');
  return [...indice.matchAll(/^export \{ (\w+) \} from '\.\/(.+)';$/gm)].map((m) => ({ nombre: m[1], archivo: `src/${m[2]}.tsx` }));
}

const ENCABEZADO = (fuente: string) =>
  `<!-- Generado por scripts/build-docs.ts desde ${fuente} · ${PAQUETE.name} ${PAQUETE.version}. No editar a mano. -->\n\n`;

const slug = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Primer párrafo del Banner de una página MDX: la descripción funcional de una línea. */
function resumen(mdx: string): string {
  const m = mdx.match(/<Banner[^>]*>([\s\S]*?)<\/Banner>/);
  return m ? m[1].split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(' ') : '';
}

function tokensDtcg() {
  const arbol: Record<string, unknown> = {};
  const poner = (nombre: string, valor: Record<string, unknown>) => {
    const partes = nombre.split('/').map((p) => p.trim());
    let nodo = arbol;
    for (const p of partes.slice(0, -1)) nodo = (nodo[p] ??= {}) as Record<string, unknown>;
    nodo[partes[partes.length - 1]] = valor;
  };
  const ref = (nombre: string) => `{${nombre.split('/').map((p) => p.trim()).join('.')}}`;
  const ext = (nombre: string, scopes?: FigmaScope[]) => ({ 'com.figma': { nombre, ...(scopes ? { scopes } : {}) }, css: `--${cssVar(nombre)}` });
  for (const t of color) poner(t.name, { $type: 'color', $value: t.alias ? ref(t.alias) : t.value, $description: t.description, $extensions: ext(t.name, t.scopes) });
  for (const t of semanticColor) poner(t.name, { $type: 'color', $value: ref(t.alias), $description: t.description, $extensions: ext(t.name, t.scopes) });
  for (const t of measures) poner(t.name, { $type: 'dimension', $value: { value: t.value, unit: 'px' }, $description: t.description, $extensions: ext(t.name, t.scopes) });
  for (const t of typography) {
    poner(t.name, {
      $type: 'typography',
      $value: {
        fontFamily: t.fontFamily,
        fontWeight: t.fontWeight,
        fontSize: { value: t.fontSize, unit: 'px' },
        lineHeight: t.lineHeight === null ? 'normal' : t.lineHeight / t.fontSize,
      },
      $extensions: { 'com.figma': { nombre: t.name, estilo: t.fontStyle }, css: `--${cssVar(t.name)}-font-family, -font-weight, -font-size, -line-height` },
    });
  }
  return arbol;
}

export function generar({ dirStorybook, salida = RAIZ }: { dirStorybook: string; salida?: string }) {
  const manifiesto = leerManifiesto(dirStorybook);
  const exportadas = componentesExportadas();
  const nombresExportados = new Set(exportadas.map((c) => c.nombre));
  const dirDocs = join(salida, 'docs');
  rmSync(dirDocs, { recursive: true, force: true });
  mkdirSync(join(dirDocs, 'componentes'), { recursive: true });
  mkdirSync(join(dirDocs, 'fundamentos'), { recursive: true });

  // Enlaces entre páginas: id de Storybook → .md generado (relativo a docs/fundamentos/ o docs/componentes/).
  const fundamentos = readdirSync(join(RAIZ, 'src/foundations'))
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => {
      const fuente = readFileSync(join(RAIZ, 'src/foundations', f), 'utf8');
      const titulo = fuente.match(/<Meta title="([^"]+)"/)?.[1] ?? f;
      return { archivo: `src/foundations/${f}`, fuente, titulo, salida: `fundamentos/${slug(f.replace(/\.mdx$/, ''))}.md` };
    });
  // Las páginas generadas están todas a un nivel de docs/ (componentes/ y fundamentos/): se enlazan con «../».
  const enlaces = new Map<string, string>();
  const docsStorybook = leerDocsStorybook(dirStorybook);
  for (const f of fundamentos) {
    const id = docsStorybook.find((d) => d.titulo === f.titulo)?.id;
    if (id) enlaces.set(id, `../${f.salida}`);
  }
  for (const exp of exportadas) {
    const sb = manifiesto.find((m) => m.archivo === exp.archivo && m.exportacion === exp.nombre);
    if (sb) enlaces.set(`${sb.id}--docs`, `../componentes/${exp.nombre}.md`);
  }

  const fichas = exportadas.map((exp) => {
    const sb = manifiesto.find((m) => m.archivo === exp.archivo && m.exportacion === exp.nombre);
    if (!sb) throw new Error(`${exp.nombre} (${exp.archivo}) no está en el manifiesto de Storybook: ¿tiene historias?`);
    const base = exp.archivo.replace(/\.tsx$/, '');
    const mdx = readFileSync(join(RAIZ, `${base}.mdx`), 'utf8');
    const contrato = JSON.parse(readFileSync(join(RAIZ, `${base}.a11y.json`), 'utf8')) as Contrato;
    const historias = readFileSync(join(RAIZ, `${base}.stories.tsx`), 'utf8');
    const importacion = `import { ${exp.nombre} } from '${PAQUETE.name}';`;
    const ctx: Contexto = {
      archivo: `${base}.mdx`,
      componente: exp.nombre,
      titulo: (t) => `${exp.nombre} · ${t}`,
      contrato,
      props: sb.props,
      historias: sb.historias,
      enlaces,
    };
    const cuerpo = mdxAMarkdown(mdx, ctx);
    const usados = [...mdx.matchAll(/<Canvas of=\{Historias\.(\w+)\}/g)].map((m) => sb.historias.get(m[1])!.codigo);
    const apoyo = codigoDeApoyo(historias, usados, nombresExportados, PAQUETE.name);
    const md = [
      '---',
      `componente: ${exp.nombre}`,
      `figma: "${contrato.figma.nombre}"`,
      `paquete: "${PAQUETE.name}"`,
      `version: "${PAQUETE.version}"`,
      `importacion: "${importacion}"`,
      `apg: ${contrato.apg.patron ? `"${contrato.apg.patron}"` : 'null'}`,
      '---',
      '',
      ENCABEZADO(`${base}.mdx, ${base}.a11y.json y las historias`).trimEnd(),
      '',
      cuerpo.replace(/^(# .*\n)/, `$1\n\`${importacion}\` · Estilos: \`import '${PAQUETE.name}/estilos.css';\`\n`),
      ...(apoyo
        ? [
            '## Código de apoyo de los ejemplos',
            '',
            'Algunos ejemplos usan estas piezas del archivo de historias. No forman parte de la librería: muestran cómo combinar las componentes.',
            '',
            '```tsx',
            apoyo,
            '```',
            '',
          ]
        : []),
    ].join('\n');
    writeFileSync(join(dirDocs, `componentes/${exp.nombre}.md`), md);
    const { aprobado: _a, preguntas: _p, tokensQueFaltan: _t, ...contratoPublico } = contrato;
    return {
      nombre: exp.nombre,
      figma: contrato.figma.nombre,
      resumen: resumen(mdx),
      descripcion: sb.descripcion,
      importacion,
      ficha: `componentes/${exp.nombre}.md`,
      props: sb.props,
      historias: [...sb.historias.values()].map((h) => h.nombre),
      accesibilidad: contratoPublico,
    };
  });

  const paginas = fundamentos.map((f) => {
    const md = mdxAMarkdown(f.fuente, { archivo: f.archivo, enlaces });
    writeFileSync(join(dirDocs, f.salida), ENCABEZADO(f.archivo) + md);
    return { titulo: f.titulo.replace(/^Fundamentos\//, ''), resumen: resumen(f.fuente), ruta: f.salida };
  });

  writeFileSync(join(dirDocs, 'tokens.json'), `${JSON.stringify(tokensDtcg(), null, 2)}\n`);

  const manifest = {
    paquete: PAQUETE.name,
    version: PAQUETE.version,
    importacion: `import { ${exportadas.map((c) => c.nombre).join(', ')} } from '${PAQUETE.name}';`,
    estilos: [`${PAQUETE.name}/fuentes.css`, `${PAQUETE.name}/estilos.css`],
    componentes: fichas,
    fundamentos: paginas,
    tokens: 'tokens.json',
  };
  writeFileSync(join(dirDocs, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  const indice = (prefijo: string) =>
    [
      `## Componentes`,
      '',
      ...fichas.map((f) => `- [${f.nombre}](${prefijo}${f.ficha}): ${f.resumen} Figma: «${f.figma}».`),
      '',
      '## Fundamentos',
      '',
      ...paginas.map((p) => `- [${p.titulo}](${prefijo}${p.ruta}): ${p.resumen}`),
      '',
      '## Datos',
      '',
      `- [manifest.json](${prefijo}manifest.json): componentes, props, historias y contrato de accesibilidad, en JSON.`,
      `- [tokens.json](${prefijo}tokens.json): todos los tokens en formato DTCG, con su nombre de Figma y su variable CSS.`,
    ].join('\n');

  const uso = [
    `Importación: \`${manifest.importacion}\`. Estilos, una vez en la aplicación: \`import '${PAQUETE.name}/fuentes.css';\` y \`import '${PAQUETE.name}/estilos.css';\`.`,
    '',
    'Antes de crear interfaz, lee la ficha de cada componente que vayas a usar: dice cuándo usarla y cuándo no, sus props, su teclado y su contrato de accesibilidad. Usa solo las props que documenta y, para estilos propios, solo tokens.',
  ].join('\n');

  writeFileSync(
    join(dirDocs, 'llms.txt'),
    [
      `# ${PAQUETE.name} ${PAQUETE.version}`,
      '',
      `> Retomo: sistema de diseño accesible en React. Esta documentación es la de la versión ${PAQUETE.version} y se genera de su Storybook, sus contratos de accesibilidad y sus tokens.`,
      '',
      uso,
      '',
      indice(''),
      '',
    ].join('\n'),
  );

  const dirSkill = join(salida, 'skills/retomo');
  rmSync(dirSkill, { recursive: true, force: true });
  mkdirSync(dirSkill, { recursive: true });
  writeFileSync(
    join(dirSkill, 'SKILL.md'),
    [
      '---',
      'name: retomo',
      `description: Componentes, props, teclado, accesibilidad y tokens del sistema de diseño Retomo (${PAQUETE.name}). Úsala antes de crear o cambiar cualquier pantalla, formulario o control en un proyecto que tenga instalado ${PAQUETE.name}.`,
      '---',
      '',
      ENCABEZADO('docs/').trimEnd(),
      '',
      `# Retomo (${PAQUETE.name} ${PAQUETE.version})`,
      '',
      uso,
      '',
      indice('../../docs/'),
      '',
    ].join('\n'),
  );

  anotarTipos(salida, fichas.map((f) => f.nombre), exportadas);
  return { fichas, paginas };
}

/** Añade a cada .d.ts de dist/ un comentario con la ruta de su ficha: quien lea los tipos llega a la documentación. */
function anotarTipos(salida: string, nombres: string[], exportadas: ComponenteExportado[]) {
  const dist = join(salida, 'dist');
  if (!existsSync(dist)) return;
  const marcar = (archivo: string, comentario: string) => {
    if (!existsSync(archivo)) return;
    const texto = readFileSync(archivo, 'utf8');
    if (!texto.startsWith(comentario)) writeFileSync(archivo, `${comentario}\n${texto}`);
  };
  marcar(join(dist, 'index.d.ts'), `// Documentación de ${PAQUETE.name} ${PAQUETE.version}: docs/llms.txt (en este paquete).`);
  for (const exp of exportadas.filter((e) => nombres.includes(e.nombre))) {
    const dts = join(dist, exp.archivo.replace(/^src\//, '').replace(/\.tsx$/, '.d.ts'));
    const ficha = relative(dirname(dts), join(salida, 'docs/componentes', `${exp.nombre}.md`)).replace(/\\/g, '/');
    marcar(dts, `// Ficha de ${exp.nombre} (cuándo usarla, props, teclado y accesibilidad): ${ficha}`);
  }
}

if (import.meta.main) {
  const dirStorybook = process.env.RETOMO_STORYBOOK ?? join(RAIZ, 'node_modules/.cache/retomo-storybook');
  const { fichas, paginas } = generar({ dirStorybook });
  console.log(`Generado docs/: ${fichas.length} componentes y ${paginas.length} páginas de fundamentos (${PAQUETE.name} ${PAQUETE.version}).`);
}
