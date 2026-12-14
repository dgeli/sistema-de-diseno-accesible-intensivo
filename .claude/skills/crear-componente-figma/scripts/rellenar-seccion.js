// rellenar-seccion.js · ESCRIBE · `node preparar.mjs rellenar-seccion figma/fichas/NN-nombre.json --bloque Diseño`
// Rellena los apartados de CONFIG.contenido («Bloque/Apartado» → bloques) y les quita el marcador.
// Es seguro repetirlo: antes de rellenar, deja cada apartado solo con su título.
//
// Tipos de bloque:
//   { tipo: 'parrafo', texto }
//   { tipo: 'lista', items: [...], numerada: false }
//   { tipo: 'subtitulo', texto }
//   { tipo: 'tabla', nombre, columnas: [{ titulo, ancho }], filas: [[...], ...] }   la última columna ocupa el resto
//   { tipo: 'ejemplo', nombre, titulo, componenteId, leyenda }                       una instancia (Anatomía)
//   { tipo: 'estados', nombre, titulo, setId, propiedad: 'Estado', valores: [...], fijas: { Tipo: 'Primario' }, porFila: 2 }
//   { tipo: 'instancias', nombre, titulo, componenteId, porFila: 1, items: [{ etiqueta, props: { 'Estado · componente': '84:22' } }] }
//       Para componentes sin variantes: cambia propiedades de texto o de intercambio (el valor es el id de la componente).
//   { tipo: 'codigo', nombre, archivo, lenguaje, codigo }

const f = CONFIG.ficha;
const page = await abrirPagina();
const ficha = buscarFicha(page, f);
if (!ficha) throw new Error(`No existe «${nombreFicha(f)}». Ejecuta antes crear-ficha.`);

const usaCodigo = Object.values(CONFIG.contenido).some((bs) => bs.some((b) => b.tipo === 'codigo'));
await cargarEstilos(['Retomo / Body / Introduction', 'Retomo / Body', 'Retomo / Body / Emphasis', 'Retomo / Label', ...(usaCodigo ? ['Retomo / Code'] : [])]);

function contenedorEjemplo(parent, nombre) {
  const ej = caja(parent, nombre);
  relleno(ej, 'semantic/color/info-surface');
  espacio(ej, { gap: 'space/14', t: 'space/16', b: 'space/16', l: 'space/18', r: 'space/18' });
  return ej;
}
function fila(parent, nombre) {
  const fl = caja(parent, nombre, 'HORIZONTAL');
  espacio(fl, { gap: 'space/18' });
  return fl;
}
async function tarjeta(parent, nombre, etiqueta) {
  const t = caja(parent, nombre);
  relleno(t, 'semantic/color/surface');
  espacio(t, { gap: 'space/10', t: 'space/14', b: 'space/14', l: 'space/14', r: 'space/14' });
  await texto(t, etiqueta, 'Retomo / Body / Emphasis');
  return t;
}

async function tabla(parent, b) {
  const tab = caja(parent, b.nombre);
  const filas = [b.columnas.map((c) => c.titulo), ...b.filas];
  for (let i = 0; i < filas.length; i++) {
    const fl = caja(tab, `Fila ${i} · ${filas[i][0]}`, 'HORIZONTAL');
    relleno(fl, i === 0 ? 'surface/lavender' : 'semantic/color/surface');
    espacio(fl, { t: 'space/10', b: 'space/10', l: 'space/12', r: 'space/12' });
    for (let c = 0; c < b.columnas.length; c++) {
      const ultima = c === b.columnas.length - 1;
      await texto(fl, filas[i][c] ?? '', i === 0 ? 'Retomo / Body / Emphasis' : 'Retomo / Body', undefined, undefined, ultima ? undefined : b.columnas[c].ancho);
    }
  }
  return tab;
}

async function ejemplo(parent, b) {
  const ej = contenedorEjemplo(parent, b.nombre);
  await texto(ej, b.titulo, 'Retomo / Body / Emphasis');
  const comp = await figma.getNodeByIdAsync(b.componenteId);
  if (!comp || comp.type !== 'COMPONENT') throw new Error(`«${b.componenteId}» no es una variante o componente`);
  caja(ej, `Ejemplo limpio · ${b.titulo}`).appendChild(comp.createInstance());
  if (b.leyenda) await texto(ej, b.leyenda, 'Retomo / Body');
  return ej;
}

async function estados(parent, b) {
  const set = await figma.getNodeByIdAsync(b.setId);
  if (!set || set.type !== 'COMPONENT_SET') throw new Error(`«${b.setId}» no es un COMPONENT_SET`);
  const prop = b.propiedad ?? 'Estado';
  const fijas = b.fijas ?? {};
  const valores = b.valores ?? set.componentPropertyDefinitions[prop]?.variantOptions ?? [];
  const ej = contenedorEjemplo(parent, b.nombre);
  await texto(ej, b.titulo, 'Retomo / Body / Emphasis');
  const porFila = b.porFila ?? 2;
  const faltan = [];
  let fl;
  for (let i = 0; i < valores.length; i++) {
    if (i % porFila === 0) fl = fila(ej, `Fila de estados ${i / porFila + 1}`);
    const variante = set.children.find((c) => c.type === 'COMPONENT'
      && c.variantProperties?.[prop] === valores[i]
      && Object.entries(fijas).every(([k, v]) => c.variantProperties?.[k] === v));
    if (!variante) { faltan.push(valores[i]); continue; }
    (await tarjeta(fl, `Variante ${prop}=${valores[i]}`, valores[i])).appendChild(variante.createInstance());
  }
  if (faltan.length) throw new Error(`No hay variante para: ${faltan.join(', ')}`);
  return ej;
}

async function instancias(parent, b) {
  const comp = await figma.getNodeByIdAsync(b.componenteId);
  if (!comp || (comp.type !== 'COMPONENT' && comp.type !== 'COMPONENT_SET')) throw new Error(`«${b.componenteId}» no es una componente`);
  const base = comp.type === 'COMPONENT_SET' ? comp.defaultVariant : comp;
  const ej = contenedorEjemplo(parent, b.nombre);
  await texto(ej, b.titulo, 'Retomo / Body / Emphasis');
  const porFila = b.porFila ?? 1;
  let fl;
  for (let i = 0; i < b.items.length; i++) {
    const it = b.items[i];
    if (i % porFila === 0) fl = fila(ej, `Fila de ejemplos ${i / porFila + 1}`);
    const inst = base.createInstance();
    (await tarjeta(fl, `Ejemplo · ${it.etiqueta}`, it.etiqueta)).appendChild(inst);
    if (it.props) {
      const claves = Object.keys(inst.componentProperties);
      const valores = {};
      for (const [k, v] of Object.entries(it.props)) {
        const clave = claves.find((c) => c === k || c.startsWith(`${k}#`));
        if (!clave) throw new Error(`La componente no tiene la propiedad «${k}»`);
        valores[clave] = v;
      }
      inst.setProperties(valores);
    }
  }
  return ej;
}

async function codigo(parent, b) {
  const cont = caja(parent, b.nombre);
  relleno(cont, 'semantic/color/info-surface');
  const cab = caja(cont, b.nombre.replace('Código HTML accesible', 'Encabezado código'), 'HORIZONTAL');
  relleno(cab, 'brand/violet-light');
  espacio(cab, { gap: 'space/18', t: 'space/10', b: 'space/10', l: 'space/16', r: 'space/16' });
  await texto(cab, b.archivo, 'Retomo / Body / Emphasis');
  await texto(cab, b.lenguaje ?? 'HTML', 'Retomo / Label', 'semantic/color/subtle-text', undefined, 'HUG');
  const cuerpo = caja(cont, 'Cuerpo de código');
  espacio(cuerpo, { t: 'space/16', b: 'space/16', l: 'space/16', r: 'space/16' });
  await texto(cuerpo, b.codigo, 'Retomo / Code', undefined, `Código · ${b.archivo}`);
  return cont;
}

const hechos = [];
for (const [clave, bloques] of Object.entries(CONFIG.contenido)) {
  const s = buscarSeccion(ficha, f, clave);
  for (const hijo of s.children.slice(1)) hijo.remove();
  const creados = [];
  for (const b of bloques) {
    let n;
    if (b.tipo === 'parrafo') n = await texto(s, b.texto, 'Retomo / Body / Introduction');
    else if (b.tipo === 'lista') n = await texto(s, b.items.map((it, i) => (b.numerada ? `${i + 1}. ` : '• ') + it).join('\n'), 'Retomo / Body / Introduction');
    else if (b.tipo === 'subtitulo') n = await texto(s, b.texto, 'Retomo / Body / Emphasis');
    else if (b.tipo === 'tabla') n = await tabla(s, b);
    else if (b.tipo === 'ejemplo') n = await ejemplo(s, b);
    else if (b.tipo === 'estados') n = await estados(s, b);
    else if (b.tipo === 'instancias') n = await instancias(s, b);
    else if (b.tipo === 'codigo') n = await codigo(s, b);
    else throw new Error(`Tipo de bloque desconocido: ${b.tipo}`);
    creados.push(n.id);
  }
  s.placeholder = false;
  hechos.push({ clave, seccionId: s.id, creados });
}
return { fichaId: ficha.id, hechos };
