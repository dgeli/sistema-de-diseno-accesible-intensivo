// auditar.js · SOLO LECTURA · `node preparar.mjs auditar figma/fichas/NN-nombre.json`
// Recorre la checklist final de forma automática:
//   tokens       rellenos, bordes, espaciados, radios y textos sin token (ficha y componente)
//   marcadores   apartados con placeholder o vacíos
//   apartados    los obligatorios, en orden, en cada bloque
//   estados      la tabla de estados contiene todas las variantes del COMPONENT_SET
//   descripcion  la componente tiene los 4 bloques de su descripción
//   navegacion   la ficha vuelve a 01 y 02, y el índice 01 enlaza a la ficha
// Sin ficha, con CONFIG = { raizId }, audita solo los tokens (y la descripción si es una componente).
// Excepciones que no se marcan: anchos, altos y posiciones. Las instancias se auditan en su componente.

const page = await abrirPagina();
const resultado = {};

function auditarTokens(raiz) {
  const problemas = [];
  const anota = (n, que) => problemas.push({ id: n.id, nombre: n.name.slice(0, 60), problema: que });
  const sinVar = (pinturas) => Array.isArray(pinturas) && pinturas.some((x) => x.type === 'SOLID' && x.visible !== false && !x.boundVariables?.color);
  function revisa(n) {
    if (n.type === 'INSTANCE' && n !== raiz) return;
    if ('fills' in n && sinVar(n.fills)) anota(n, 'relleno sin variable');
    if ('strokes' in n && sinVar(n.strokes)) anota(n, 'borde sin variable');
    if (n.type === 'TEXT' && (n.textStyleId === figma.mixed || !n.textStyleId)) anota(n, 'texto sin estilo Retomo');
    if ('layoutMode' in n && n.layoutMode !== 'NONE') {
      const bv = n.boundVariables ?? {};
      for (const k of ['itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'counterAxisSpacing']) {
        if (n[k] && !bv[k]) anota(n, `${k} = ${n[k]} sin variable`);
      }
    }
    if ('topLeftRadius' in n) {
      const bv = n.boundVariables ?? {};
      for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) {
        if (n[k] && !bv[k]) { anota(n, `radio ${n[k]} sin variable`); break; }
      }
    }
    if (n.placeholder) anota(n, 'marcador (placeholder) sin quitar');
    if ('children' in n) for (const c of n.children) revisa(c);
  }
  revisa(raiz);
  return { total: problemas.length, problemas: problemas.slice(0, 40) };
}

const BLOQUES_DESCRIPCION = ['REGLA DE USO Y ACCESIBILIDAD:', 'VALIDACIÓN DE ACCESIBILIDAD PARA HANDOFF', 'CONFIGURACIÓN FINAL DE COMPONENTE · RETOMO:'];
function auditarDescripcion(comp) {
  const d = comp.description ?? '';
  const faltan = BLOQUES_DESCRIPCION.filter((b) => !d.includes(b));
  const resumen = d.split(/\n\s*\n/)[0]?.trim() ?? '';
  if (!resumen || BLOQUES_DESCRIPCION.some((b) => resumen.startsWith(b))) faltan.unshift('Resumen inicial');
  return { ok: faltan.length === 0, faltan };
}

let componente = null;
if (CONFIG.ficha) {
  componente = await figma.getNodeByIdAsync(CONFIG.componente.id);
  if (!componente || (componente.type !== 'COMPONENT' && componente.type !== 'COMPONENT_SET')) throw new Error(`«${CONFIG.componente.id}» no es una componente`);
} else if (CONFIG.raizId) {
  const n = await figma.getNodeByIdAsync(CONFIG.raizId);
  if (!n) throw new Error(`No encuentro ${CONFIG.raizId}`);
  resultado.tokens = auditarTokens(n);
  if (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') resultado.descripcion = auditarDescripcion(n);
  return resultado;
} else {
  throw new Error('Pasa una ficha (figma/fichas/NN-nombre.json) o CONFIG = { raizId }');
}

const f = CONFIG.ficha;
const ficha = buscarFicha(page, f);
if (!ficha) throw new Error(`No existe «${nombreFicha(f)}»`);

resultado.tokensFicha = auditarTokens(ficha);
resultado.tokensComponente = auditarTokens(componente);
resultado.descripcion = auditarDescripcion(componente);

// Apartados obligatorios, en orden, y vacíos
const apartados = { faltan: [], desordenados: [], vacios: [] };
for (const [bloque, def] of Object.entries(BLOQUES)) {
  const c = ficha.findOne((n) => n.type === 'FRAME' && n.name === `${f.nombre} · ${def.caja}`);
  const presentes = c ? c.children.filter((n) => n.name.startsWith('Sección · ')).map((n) => n.name.slice('Sección · '.length)) : [];
  for (const s of c ? c.children : []) if (s.name.startsWith('Sección · ') && s.children.length < 2) apartados.vacios.push(`${bloque}/${s.name.slice(10)}`);
  let ultimo = -1;
  for (const o of OBLIGATORIOS[bloque]) {
    const i = presentes.indexOf(o);
    if (i === -1) apartados.faltan.push(`${bloque}/${o}`);
    else if (i < ultimo) apartados.desordenados.push(`${bloque}/${o}`);
    else ultimo = i;
  }
}
resultado.apartados = apartados;

// Tabla de estados = variantes
if (componente.type === 'COMPONENT_SET') {
  const def = Object.entries(componente.componentPropertyDefinitions).find(([k, d]) => d.type === 'VARIANT' && k === 'Estado');
  const tabla = ficha.findOne((n) => n.type === 'FRAME' && n.name.startsWith('Tabla · Estados'));
  if (!def) resultado.estados = { nota: 'La componente no tiene la propiedad de variante «Estado».' };
  else if (!tabla) resultado.estados = { faltan: def[1].variantOptions, nota: 'No hay «Tabla · Estados …» en la ficha.' };
  else {
    const filas = tabla.children.slice(1).map((fl) => fl.children.find((n) => n.type === 'TEXT')?.characters ?? '');
    resultado.estados = {
      faltan: def[1].variantOptions.filter((v) => !filas.includes(v)),
      sobran: filas.filter((v) => !def[1].variantOptions.includes(v)),
    };
  }
} else {
  resultado.estados = { nota: 'Componente sin variantes: revisa a mano que la tabla cubra sus intercambios y componentes anidadas.' };
}

// Navegación
const inicio = marcoPorPrefijo(page, '01 ·');
const reglas = marcoPorPrefijo(page, '02 ·');
const nav = ficha.findOne((n) => n.type === 'FRAME' && n.name === 'Navegación de la ficha');
const destino = (n) => n?.reactions?.[0]?.actions?.[0]?.destinationId ?? null;
const acceso = inicio?.findOne((n) => n.type === 'FRAME' && n.name === `Acceso · ${f.nombre} · ${f.usoCorto}`);
resultado.navegacion = {
  volverAlInicio: destino(nav?.children.find((n) => n.name === 'Volver al inicio')) === inicio?.id,
  reglasCompartidas: destino(nav?.children.find((n) => n.name === 'Consultar reglas compartidas')) === reglas?.id,
  accesoEnIndice: destino(acceso) === ficha.id,
};

const n = resultado.navegacion;
resultado.ok = resultado.tokensFicha.total === 0 && resultado.tokensComponente.total === 0 && resultado.descripcion.ok
  && !apartados.faltan.length && !apartados.desordenados.length && !apartados.vacios.length
  && !(resultado.estados.faltan?.length) && n.volverAlInicio && n.reglasCompartidas && n.accesoEnIndice;
return resultado;
