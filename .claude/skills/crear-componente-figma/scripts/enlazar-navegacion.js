// enlazar-navegacion.js · ESCRIBE · `node preparar.mjs enlazar-navegacion figma/fichas/NN-nombre.json`
// Añade «Acceso · <Nombre> · <usoCorto>» al índice 01 y comprueba los botones de vuelta de la
// ficha. Es seguro repetirlo: no duplica el acceso.

const f = CONFIG.ficha;
const page = await abrirPagina();
const ficha = buscarFicha(page, f);
if (!ficha) throw new Error(`No existe «${nombreFicha(f)}»`);
const inicio = marcoPorPrefijo(page, '01 ·');
const reglas = marcoPorPrefijo(page, '02 ·');
const accesos = inicio?.findOne((n) => n.type === 'FRAME' && n.name === 'Navegación · Componente');
if (!accesos || !reglas) throw new Error('No encuentro «Navegación · Componente» en 01 o el marco 02');
await cargarEstilos(['Retomo / Label / Large']);

const creados = [];
const modificados = [];
const nombreAcceso = `Acceso · ${f.nombre} · ${f.usoCorto}`;
let acceso = accesos.children.find((n) => n.name === nombreAcceso);
if (!acceso) {
  acceso = figma.createAutoLayout('VERTICAL', { name: nombreAcceso });
  relleno(acceso, 'semantic/color/surface');
  espacio(acceso, { t: 'space/6', b: 'space/6' });
  accesos.appendChild(acceso);
  const t = await texto(acceso, `Ir a ${f.nombre} · ficha completa`, 'Retomo / Label / Large', 'semantic/color/action-default', `${f.nombre} · ${f.usoCorto}`, 'HUG');
  creados.push(acceso.id, t.id);
}
await acceso.setReactionsAsync(irA(ficha.id));

// Que quepan todos los accesos: el contenedor ocupa el ancho y salta de línea
if (accesos.layoutMode === 'HORIZONTAL' && accesos.layoutWrap !== 'WRAP') {
  accesos.layoutWrap = 'WRAP';
  accesos.setBoundVariable('counterAxisSpacing', variable('space/12'));
  modificados.push(accesos.id);
}
if (accesos.parent && 'layoutMode' in accesos.parent && accesos.parent.layoutMode !== 'NONE' && accesos.layoutSizingHorizontal !== 'FILL') {
  accesos.layoutSizingHorizontal = 'FILL';
  modificados.push(accesos.id);
}

const nav = ficha.findOne((n) => n.type === 'FRAME' && n.name === 'Navegación de la ficha');
if (!nav) throw new Error('La ficha no tiene «Navegación de la ficha»');
for (const [nombre, destino] of [['Volver al inicio', inicio.id], ['Consultar reglas compartidas', reglas.id]]) {
  const b = nav.children.find((n) => n.name === nombre);
  if (!b) throw new Error(`Falta el botón «${nombre}» en la ficha`);
  if (b.reactions?.[0]?.actions?.[0]?.destinationId !== destino) { await b.setReactionsAsync(irA(destino)); modificados.push(b.id); }
}

return { accesoId: acceso.id, creados, modificados: [...new Set(modificados)] };
