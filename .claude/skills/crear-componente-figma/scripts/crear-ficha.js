// crear-ficha.js · ESCRIBE · `node preparar.mjs crear-ficha figma/fichas/NN-nombre.json`
// Crea el esqueleto de la ficha con un marcador (placeholder) en cada apartado y la
// navegación de vuelta. Calcula sola la posición (debajo de la última ficha) y los destinos.

const f = CONFIG.ficha;
const page = await abrirPagina();
if (buscarFicha(page, f)) return { error: `Ya existe «${nombreFicha(f)}». Revísala antes de crear otra.` };

const inicio = marcoPorPrefijo(page, '01 ·');
const reglas = marcoPorPrefijo(page, '02 ·');
if (!inicio || !reglas) throw new Error('No encuentro los marcos 01 y 02 para la navegación');
const previas = fichasExistentes(page);
const ultima = previas[previas.length - 1] ?? inicio;

await cargarEstilos(['Retomo / H1', 'Retomo / Library / Title', 'Retomo / Heading / Compact', 'Retomo / Label / Large']);

const ficha = figma.createAutoLayout('VERTICAL', { name: nombreFicha(f) });
ficha.x = Math.round(ultima.x);
ficha.y = Math.round(ultima.y + ultima.height + 270);
ficha.resize(1600, 100); // ancho del lienzo de documentación (excepción documentada)
ficha.layoutSizingHorizontal = 'FIXED';
ficha.layoutSizingVertical = 'HUG';
relleno(ficha, 'semantic/color/surface');

const cabecera = caja(ficha, `Encabezado violeta · ${sufijoFicha(f)}`);
relleno(cabecera, 'brand/violet');
espacio(cabecera, { gap: 'space/6', t: 'space/40', b: 'space/40', l: 'space/45', r: 'space/45' });
await texto(cabecera, `${f.nombre} · Documentación del componente`, 'Retomo / H1', 'surface/white', `${f.nombre} | ${f.uso}`);

const contenido = caja(ficha, `Contenido editorial · ${sufijoFicha(f)}`);
relleno(contenido, 'semantic/color/surface');
espacio(contenido, { gap: 'space/24', t: 'space/32', b: 'space/45', l: 'space/45', r: 'space/45' });

const secciones = {};
for (const [bloque, def] of Object.entries(BLOQUES)) {
  await texto(contenido, def.titulo, 'Retomo / Library / Title', 'semantic/color/body-text', def.titulo);
  const c = caja(contenido, `${f.nombre} · ${def.caja}`);
  espacio(c, { gap: def.gap });
  for (const a of CONFIG.apartados[bloque]) {
    const s = caja(c, `Sección · ${a}`);
    espacio(s, { gap: 'space/12' });
    await texto(s, a, 'Retomo / Heading / Compact', 'semantic/color/body-text', a);
    s.placeholder = true;
    secciones[`${bloque}/${a}`] = s.id;
  }
}

const nav = caja(contenido, 'Navegación de la ficha', 'HORIZONTAL');
relleno(nav, 'semantic/color/surface');
espacio(nav, { gap: 'space/18', t: 'space/8', b: 'space/8' });
const volver = await enlace(nav, 'Volver al inicio', 'Volver al inicio', inicio.id);
const consultar = await enlace(nav, 'Consultar reglas compartidas', 'Consultar reglas compartidas', reglas.id);

return { fichaId: ficha.id, posicion: { x: ficha.x, y: ficha.y }, secciones, navegacion: [nav.id, volver.id, consultar.id] };
