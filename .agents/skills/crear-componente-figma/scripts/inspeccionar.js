// inspeccionar.js · SOLO LECTURA · sin ficha: `node preparar.mjs inspeccionar`
// Devuelve el estado del archivo y avisa de lo que falte antes de crear nada.

const page = await abrirPagina();
const avisos = [];
const base = marcoPorPrefijo(page, '00 /');
const inicio = marcoPorPrefijo(page, '01 ·');
const reglas = marcoPorPrefijo(page, '02 ·');
if (!base) avisos.push('No encuentro el marco «00 / Base de componentes de Retomo».');
if (!inicio) avisos.push('No encuentro el índice «01 · Inicio y recorridos».');
if (!reglas) avisos.push('No encuentro «02 · Fundamentos y reglas compartidas».');

const fichas = fichasExistentes(page);
const ultima = fichas[fichas.length - 1];
const siguienteNN = String((ultima ? Number(ultima.name.slice(0, 2)) : 2) + 1).padStart(2, '0');

let componentes = [];
let siguienteY = null;
if (base) {
  componentes = base.children
    .filter((n) => n.type === 'COMPONENT_SET' || n.type === 'COMPONENT')
    .map((n) => ({ id: n.id, nombre: n.name, tipo: n.type }));
  siguienteY = Math.round(Math.max(...base.children.map((n) => n.y + n.height)) + 130);
}

const accesos = inicio?.findOne((n) => n.type === 'FRAME' && n.name === 'Navegación · Componente') ?? null;
if (inicio && !accesos) avisos.push('El índice 01 no tiene «Navegación · Componente».');

const NECESARIAS = [
  'brand/violet', 'brand/violet-light', 'surface/white', 'surface/lavender',
  'semantic/color/surface', 'semantic/color/body-text', 'semantic/color/subtle-text',
  'semantic/color/action-default', 'semantic/color/info-surface',
  'space/6', 'space/8', 'space/10', 'space/12', 'space/14', 'space/16', 'space/18',
  'space/24', 'space/28', 'space/30', 'space/32', 'space/40', 'space/45',
];
const ESTILOS = [
  'Retomo / H1', 'Retomo / Library / Title', 'Retomo / Heading / Compact',
  'Retomo / Body / Introduction', 'Retomo / Body', 'Retomo / Body / Emphasis',
  'Retomo / Label', 'Retomo / Label / Large', 'Retomo / Code',
];
const faltanVariables = NECESARIAS.filter((n) => !V[n]);
const faltanEstilos = ESTILOS.filter((n) => !S[n]);
if (faltanVariables.length) avisos.push(`Faltan variables: ${faltanVariables.join(', ')}`);
if (faltanEstilos.length) avisos.push(`Faltan estilos de texto: ${faltanEstilos.join(', ')} (pregunta antes de seguir)`);

return {
  base: base ? { id: base.id, siguienteY } : null,
  inicio: inicio?.id ?? null,
  reglas: reglas?.id ?? null,
  accesos: accesos ? accesos.children.map((c) => c.name) : null,
  fichas: fichas.map((f) => ({ id: f.id, nombre: f.name })),
  siguienteNN,
  componentes,
  avisos,
};
