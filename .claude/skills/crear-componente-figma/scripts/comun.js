// comun.js · funciones compartidas por todos los scripts de Figma de esta skill.
// No se pega a mano: `preparar.mjs` lo junta con CONFIG, OBLIGATORIOS y el script.
// Las funciones se usan desde los otros scripts, por eso el linter las ve sin usar aquí.
/* eslint-disable no-unused-vars */

const PAGINA = 'Sistema de diseño';
const BLOQUES = {
  Diseño: { titulo: 'Diseño · Especificación del componente', caja: 'Diseño y uso', gap: 'space/30' },
  Desarrollo: { titulo: 'Desarrollo · Implementación', caja: 'Desarrollo', gap: 'space/24' },
  QA: { titulo: 'QA · Pruebas y métodos de verificación', caja: 'QA', gap: 'space/28' },
};

// ---------- página y marcos ----------
async function abrirPagina() {
  const page = figma.root.children.find((p) => p.name === PAGINA);
  if (!page) throw new Error(`No existe la página «${PAGINA}»`);
  await figma.setCurrentPageAsync(page);
  return page;
}
function marcoPorPrefijo(page, pre) {
  return page.children.find((n) => n.type === 'FRAME' && n.name.startsWith(pre)) ?? null;
}
function fichasExistentes(page) {
  return page.children
    .filter((n) => n.type === 'FRAME' && /^\d{2} · .+ · Ficha completa$/.test(n.name))
    .sort((a, b) => Number(a.name.slice(0, 2)) - Number(b.name.slice(0, 2)));
}
function nombreFicha(f) { return `${f.nn} · ${f.nombre} · Ficha completa`; }
function sufijoFicha(f) { return `${f.nn} · ${f.nombre} | ${f.uso}`; }
function buscarFicha(page, f) { return page.children.find((n) => n.type === 'FRAME' && n.name === nombreFicha(f)) ?? null; }
function buscarSeccion(ficha, f, clave) {
  const [bloque, apartado] = clave.split('/');
  if (!BLOQUES[bloque]) throw new Error(`Bloque desconocido en «${clave}»`);
  const contenedor = ficha.findOne((n) => n.type === 'FRAME' && n.name === `${f.nombre} · ${BLOQUES[bloque].caja}`);
  if (!contenedor) throw new Error(`La ficha no tiene «${f.nombre} · ${BLOQUES[bloque].caja}»`);
  const s = contenedor.children.find((n) => n.type === 'FRAME' && n.name === `Sección · ${apartado}`);
  if (!s) throw new Error(`No encuentro el apartado «${clave}»`);
  return s;
}

// ---------- tokens ----------
const V = {};
for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const S = {};
for (const s of await figma.getLocalTextStylesAsync()) S[s.name] = s;
function variable(n) { if (!V[n]) throw new Error(`Falta la variable «${n}». Pregunta antes de seguir.`); return V[n]; }
function estilo(n) { if (!S[n]) throw new Error(`Falta el estilo de texto «${n}». Pregunta antes de seguir.`); return S[n]; }
async function cargarEstilos(nombres) {
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  for (const n of nombres) await figma.loadFontAsync(estilo(n).fontName);
}

// ---------- construcción ----------
function relleno(node, nombre) {
  node.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }, 'color', variable(nombre))];
}
function espacio(node, { gap, t, r, b, l }) {
  if (gap) node.setBoundVariable('itemSpacing', variable(gap));
  if (t) node.setBoundVariable('paddingTop', variable(t));
  if (r) node.setBoundVariable('paddingRight', variable(r));
  if (b) node.setBoundVariable('paddingBottom', variable(b));
  if (l) node.setBoundVariable('paddingLeft', variable(l));
}
function caja(parent, nombre, dir = 'VERTICAL') {
  const f = figma.createAutoLayout(dir, { name: nombre });
  f.fills = [];
  parent.appendChild(f);
  f.layoutSizingHorizontal = 'FILL';
  f.layoutSizingVertical = 'HUG';
  return f;
}
// ancho: número (columna fija), 'HUG' (lo que mida el texto) o nada (ocupa el resto)
async function texto(parent, chars, nombreEstilo, color = 'semantic/color/body-text', nombre, ancho) {
  const t = figma.createText();
  await t.setTextStyleIdAsync(estilo(nombreEstilo).id);
  t.characters = chars;
  relleno(t, color);
  t.name = nombre ?? chars.slice(0, 80);
  parent.appendChild(t);
  if (ancho === 'HUG') { t.textAutoResize = 'WIDTH_AND_HEIGHT'; return t; }
  if (typeof ancho === 'number') { t.resize(ancho, t.height); t.layoutSizingHorizontal = 'FIXED'; }
  else t.layoutSizingHorizontal = 'FILL';
  t.textAutoResize = 'HEIGHT';
  return t;
}
function irA(id) {
  return [{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: id, navigation: 'NAVIGATE', transition: null, resetVideoPosition: false }] }];
}
async function enlace(parent, nombre, chars, destinoId) {
  const b = figma.createAutoLayout('VERTICAL', { name: nombre });
  relleno(b, 'semantic/color/surface');
  espacio(b, { t: 'space/12', b: 'space/12', l: 'space/18', r: 'space/18' });
  parent.appendChild(b);
  await texto(b, chars, 'Retomo / Label / Large', 'semantic/color/action-default', chars, 'HUG');
  await b.setReactionsAsync(irA(destinoId));
  return b;
}
