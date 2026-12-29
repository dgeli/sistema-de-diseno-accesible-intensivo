// Audita una componente de código frente a su contrato de accesibilidad.
//
//   node .claude/skills/crear-componente-codigo/scripts/auditar.mjs <carpeta> [--fase contrato]
//
// Con --fase contrato solo comprueba la forma del contrato (antes del visto bueno).
// Sin fase, comprueba todo: contrato aprobado, archivos, historias, teclas, ARIA, tokens y MDX.
// Devuelve { ok, errores, avisos } y sale con código 1 si no está ok.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Tecla del contrato → llamadas que la prueban en una `play`. */
export const TECLAS = {
  Tab: [/userEvent\.tab\(\s*\)/],
  'Shift+Tab': [/userEvent\.tab\(\s*\{\s*shift:\s*true\s*\}\s*\)/],
  Espacio: [/userEvent\.keyboard\(\s*(['"`])( |\[Space\])\1\s*\)/],
  Enter: [/userEvent\.keyboard\(\s*(['"`])\{Enter\}\1\s*\)/],
  Escape: [/userEvent\.keyboard\(\s*(['"`])\{Escape\}\1\s*\)/],
  'Flecha arriba': [/\{ArrowUp\}/],
  'Flecha abajo': [/\{ArrowDown\}/],
  'Flecha izquierda': [/\{ArrowLeft\}/],
  'Flecha derecha': [/\{ArrowRight\}/],
  Inicio: [/\{Home\}/],
  Fin: [/\{End\}/],
  Clic: [/userEvent\.click\(/],
};

/** La comprobación de .storybook/foco-visible.ts. */
const COMPRUEBA_FOCO = /\bcomprobarFocoVisible\(/;

const MDX_ENCABEZADOS = ['## Cuándo usarlo', '## Variantes', '## Accesibilidad', '### Teclado', '### Pruebas manuales pendientes'];
const MDX_BLOQUES = ['<Meta of=', '<TablaTeclado', '<PruebasManuales'];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const URL_APG = /^https:\/\/www\.w3\.org\/WAI\/ARIA\/apg\//;

const esTexto = (v) => typeof v === 'string' && v.trim().length > 0;
const esLista = (v) => Array.isArray(v);

/** Comprueba la forma del contrato. Devuelve los errores. */
export function revisarContrato(c) {
  const e = [];
  const f = c?.figma ?? {};
  if (!esTexto(f.fileKey)) e.push('figma.fileKey falta');
  if (!/^\d+:\d+$/.test(f.nodeId ?? '')) e.push('figma.nodeId debe ser un id de Figma («101:134»)');
  if (!esTexto(f.nombre)) e.push('figma.nombre falta (nombre exacto en Figma)');
  if (f.ficha === null) {
    if (!esTexto(f.sinFicha)) e.push('figma.sinFicha debe decir quién decidió seguir sin ficha y por qué');
  } else if (!f.ficha || !/^\d+:\d+$/.test(f.ficha.id ?? '') || !esTexto(f.ficha.nombre)) {
    e.push('figma.ficha necesita id y nombre (o null con figma.sinFicha)');
  } else if (f.ficha.id === f.nodeId) {
    e.push('figma.ficha apunta a la propia componente: si no hay ficha, usa null y figma.sinFicha');
  }
  if (!f.propiedades || typeof f.propiedades !== 'object') e.push('figma.propiedades falta');
  if (!esLista(f.variantes) || f.variantes.length === 0) e.push('figma.variantes debe listar las variantes de Figma');

  const a = c?.apg ?? {};
  if (!FECHA.test(a.consultado ?? '')) e.push('apg.consultado debe ser una fecha AAAA-MM-DD');
  if (a.patron === null) {
    if (!esTexto(a.sinPatron)) e.push('apg.sinPatron debe explicar por qué no hay patrón');
    if (!esLista(a.partes)) e.push('apg.partes debe listar el patrón de cada parte interactiva (puede estar vacía si no hay ninguna)');
    for (const p of a.partes ?? []) if (!URL_APG.test(p.url ?? '')) e.push(`apg.partes: «${p.parte}» necesita una URL de la APG`);
  } else {
    if (!esTexto(a.patron)) e.push('apg.patron falta (o null con apg.sinPatron)');
    if (!URL_APG.test(a.url ?? '')) e.push('apg.url debe ser una página de la APG');
    if (!esLista(a.ejemplos)) e.push('apg.ejemplos debe ser una lista');
    for (const x of a.ejemplos ?? []) if (!URL_APG.test(x.url ?? '')) e.push(`apg.ejemplos: «${x.nombre}» necesita una URL de la APG`);
  }

  if (!esTexto(c?.html?.elemento)) e.push('html.elemento falta');
  if (!esTexto(c?.nombreAccesible?.origen)) e.push('nombreAccesible.origen falta');
  if (!esLista(c?.teclado)) e.push('teclado debe ser una lista');
  for (const t of c?.teclado ?? []) {
    if (!(t.tecla in TECLAS)) e.push(`teclado: «${t.tecla}» no está en el vocabulario (${Object.keys(TECLAS).join(', ')})`);
    if (!esTexto(t.efecto)) e.push(`teclado: «${t.tecla}» necesita efecto`);
    if (!esTexto(t.historia)) e.push(`teclado: «${t.tecla}» necesita la historia que lo prueba`);
  }
  if (!esTexto(c?.foco)) e.push('foco falta');
  if (!esLista(c?.atributos)) e.push('atributos debe ser una lista');
  for (const x of c?.atributos ?? []) if (!esTexto(x.atributo) || !esTexto(x.motivo)) e.push('atributos: cada fila necesita atributo y motivo');
  if (!esLista(c?.wcag) || c.wcag.length === 0) e.push('wcag debe listar los criterios que aplican');
  for (const w of c?.wcag ?? []) if (!/^\d\.\d+\.\d+$/.test(w.criterio ?? '') || !esTexto(w.como)) e.push(`wcag: «${w.criterio}» necesita número y cómo se cumple`);
  for (const k of ['noAplica', 'tokensQueFaltan', 'preguntas']) if (!esLista(c?.[k])) e.push(`${k} debe ser una lista (puede estar vacía)`);
  if (!esLista(c?.pruebasManuales) || c.pruebasManuales.length === 0) e.push('pruebasManuales no puede estar vacía');
  if (!('aprobado' in (c ?? {}))) e.push('aprobado falta (null hasta el visto bueno)');
  return e;
}

/** Trozo de un archivo de historias que pertenece a `export const <nombre>`. */
export function bloqueHistoria(fuente, nombre) {
  const re = new RegExp(`export const ${nombre}\\b`);
  const m = re.exec(fuente);
  if (!m) return null;
  const resto = fuente.slice(m.index + m[0].length);
  const fin = resto.search(/\nexport const /);
  return fin === -1 ? resto : resto.slice(0, fin);
}

/** Valores en crudo en CSS: colores y medidas fuera de var(). */
export function valoresEnCrudo(css) {
  const hallazgos = [];
  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  sinComentarios.split('\n').forEach((linea, i) => {
    const dec = linea.includes(':') && !linea.trim().startsWith('@') ? linea.slice(linea.indexOf(':') + 1) : '';
    if (!dec) return;
    const sinVar = dec.replace(/var\([^)]*\)/g, '');
    const m = sinVar.match(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|(?<![\w-])\d*\.?\d+(px|rem|em|pt|vh|vw|ch)\b/i);
    if (m) hallazgos.push({ linea: i + 1, valor: m[0], texto: linea.trim() });
  });
  return hallazgos;
}

/** Raíz del proyecto (la carpeta con src/index.ts) si la componente está en su src/componentes. */
function raizDelProyecto(carpeta) {
  for (let dir = path.dirname(carpeta); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    if (existsSync(path.join(dir, 'src/index.ts'))) return carpeta.startsWith(path.join(dir, 'src', 'componentes')) ? dir : null;
  }
  return null;
}

export function auditar(carpeta, { fase } = {}) {
  const errores = [];
  const avisos = [];
  const nombre = path.basename(carpeta);
  const archivo = (ext) => path.join(carpeta, `${nombre}${ext}`);
  const leer = (ext) => (existsSync(archivo(ext)) ? readFileSync(archivo(ext), 'utf8') : null);

  const json = leer('.a11y.json');
  if (json === null) return { ok: false, errores: [`falta ${nombre}.a11y.json: el contrato va antes que el código`], avisos };
  let contrato;
  try {
    contrato = JSON.parse(json);
  } catch (err) {
    return { ok: false, errores: [`${nombre}.a11y.json no es JSON válido: ${err.message}`], avisos };
  }
  errores.push(...revisarContrato(contrato));

  if (!contrato.aprobado) errores.push('el contrato no está aprobado: enséñalo a la persona y espera su visto bueno antes de escribir código');
  else if (!esTexto(contrato.aprobado.por) || !FECHA.test(contrato.aprobado.fecha ?? '')) errores.push('aprobado necesita por y fecha AAAA-MM-DD');

  if (fase === 'contrato') {
    for (const ext of ['.tsx', '.css', '.stories.tsx'])
      if (existsSync(archivo(ext)) && !contrato.aprobado) errores.push(`${nombre}${ext} existe y el contrato no está aprobado`);
    return { ok: errores.length === 0, errores, avisos };
  }

  if (contrato.tokensQueFaltan?.length) errores.push(`tokensQueFaltan tiene ${contrato.tokensQueFaltan.length} entradas: resuélvelas con la persona`);
  if (contrato.preguntas?.length) errores.push(`preguntas tiene ${contrato.preguntas.length} entradas: resuélvelas con la persona`);

  const tsx = leer('.tsx');
  const css = leer('.css');
  const historias = leer('.stories.tsx');
  const mdx = leer('.mdx');
  for (const [ext, v] of [['.tsx', tsx], ['.css', css], ['.stories.tsx', historias], ['.mdx', mdx]])
    if (v === null) errores.push(`falta ${nombre}${ext}`);

  if (historias !== null) {
    const nombres = [...historias.matchAll(/\bname:\s*(['"`])(.*?)\1/g)].map((m) => m[2]);
    for (const v of contrato.figma?.variantes ?? [])
      if (!nombres.includes(v)) errores.push(`la variante de Figma «${v}» no tiene historia con name: '${v}'`);
    for (const t of contrato.teclado ?? []) {
      const bloque = bloqueHistoria(historias, t.historia);
      if (bloque === null) errores.push(`teclado «${t.tecla}»: no existe la historia ${t.historia}`);
      else if (!/\bplay\s*:/.test(bloque)) errores.push(`teclado «${t.tecla}»: la historia ${t.historia} no tiene play`);
      else if (!(TECLAS[t.tecla] ?? []).some((re) => re.test(bloque))) errores.push(`teclado «${t.tecla}»: la play de ${t.historia} no pulsa esa tecla`);
    }
    // Que el control tenga el foco no dice si se ve (2.4.7): cada historia de foco mira el indicador.
    for (const [, h] of historias.matchAll(/^export const (\w+)/gm)) {
      const bloque = bloqueHistoria(historias, h);
      if (/\bfocusVisible\s*:/.test(bloque) && !(COMPRUEBA_FOCO.test(bloque) && TECLAS.Tab.some((re) => re.test(bloque))))
        errores.push(`foco visible: la play de ${h} no llega con Tab y comprueba el indicador con comprobarFocoVisible`);
    }
    if (contrato.teclado?.length && !COMPRUEBA_FOCO.test(historias)) errores.push('foco visible: ninguna historia comprueba el indicador con comprobarFocoVisible');
    if (/a11y\s*:\s*\{[^}]*test\s*:\s*['"](todo|off)['"]/.test(historias)) errores.push('una historia baja axe a todo/off: necesita el visto bueno y una entrada en noAplica');
    if (/tags:\s*\[[^\]]*['"]autodocs['"]/.test(historias)) errores.push("las historias no llevan 'autodocs': la documentación es el MDX");
    if (/\bargs:\s*\{\s*\.\.\./.test(historias))
      errores.push('los args de las historias van uno a uno, sin «...objeto»: si no, el código de los ejemplos de docs/ (npm run docs) sale sin esas props');
  }

  if (tsx !== null) {
    const declarados = (contrato.atributos ?? []).map((a) => a.atributo).join(' ');
    const usados = new Set([...tsx.matchAll(/\b(aria-[a-z]+|role)\s*=/g)].map((m) => m[1]));
    for (const u of usados) if (!declarados.includes(u)) errores.push(`${nombre}.tsx usa ${u} y no está en atributos del contrato`);
    if (/tabIndex=\{?\s*['"]?[1-9]/.test(tsx)) errores.push('tabIndex positivo: rompe el orden de foco');
    if (/style=\{\{[^}]*\d+(px|rem)/.test(tsx)) errores.push('estilo en línea con medidas en crudo');
    if (!tsx.includes(`./${nombre}.css`)) avisos.push(`${nombre}.tsx no importa ./${nombre}.css`);
  }

  if (css !== null) for (const h of valoresEnCrudo(css)) errores.push(`${nombre}.css:${h.linea} valor sin token «${h.valor}»: ${h.texto}`);

  if (mdx !== null) {
    for (const h of MDX_ENCABEZADOS) if (!mdx.split('\n').some((l) => l.trim() === h)) errores.push(`el MDX no tiene el apartado «${h}»`);
    for (const b of MDX_BLOQUES) if (!mdx.includes(b)) errores.push(`el MDX no usa ${b}`);
    if (!mdx.includes(contrato.figma?.nombre ?? '\u0000')) errores.push('el MDX no muestra el nombre de Figma');
    if (/^import .* from '\.{1,2}\/componentes\//m.test(mdx)) errores.push("«Uso en código» importa por ruta: usa el paquete, import { … } from '@dgeli/retomo'");
  }

  // La librería: la componente se exporta en src/index.ts, que es lo que documenta docs/ (npm run docs).
  const raiz = raizDelProyecto(carpeta);
  if (raiz && tsx !== null) {
    const indice = readFileSync(path.join(raiz, 'src/index.ts'), 'utf8');
    const ruta = `./${path.relative(path.join(raiz, 'src'), path.join(carpeta, nombre)).replace(/\\/g, '/')}`;
    const exportada = tsx.match(/^export function (\w+)/m)?.[1];
    if (!indice.includes(`from '${ruta}'`)) errores.push(`src/index.ts no exporta la componente: añade export { ${exportada ?? '…'} } from '${ruta}' y su tipo de props`);
  }

  return { ok: errores.length === 0, errores, avisos };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--fase');
  const fase = i === -1 ? undefined : args[i + 1];
  const carpeta = args.find((a, j) => !a.startsWith('--') && (i === -1 || j !== i + 1));
  if (!carpeta) {
    console.error('Uso: node auditar.mjs <carpeta de la componente> [--fase contrato]');
    process.exit(2);
  }
  const r = auditar(path.resolve(carpeta), { fase });
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}
