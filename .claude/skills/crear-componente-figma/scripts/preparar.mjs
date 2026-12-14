#!/usr/bin/env node
// preparar.mjs · junta CONFIG + comun.js + un script en el código que se pasa a `use_figma`.
//
//   node <skill>/scripts/preparar.mjs <script> [ficha.json] [--bloque Diseño|Desarrollo|QA] [--salida archivo.js]
//
//   <script>  inspeccionar | crear-ficha | rellenar-seccion | enlazar-navegacion | auditar
//   ficha.json  el contenido de la ficha (figma/fichas/NN-nombre.json). No hace falta para inspeccionar.
//   --bloque  con rellenar-seccion, solo ese bloque (así cada llamada cabe en el límite de use_figma).
//   --raiz    con auditar y sin ficha: audita solo ese nodo (tokens y, si es componente, su descripción).
//   --salida  escribe el código en un archivo en vez de mostrarlo.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DIR = path.dirname(fileURLToPath(import.meta.url));
export const SCRIPTS = ['inspeccionar', 'crear-ficha', 'rellenar-seccion', 'enlazar-navegacion', 'auditar'];
export const LIMITE = 50000; // caracteres de `code` que acepta use_figma
export const OBLIGATORIOS = JSON.parse(readFileSync(path.join(DIR, 'apartados-obligatorios.json'), 'utf8'));

/** Devuelve el código listo para `use_figma`. */
export function preparar(script, ficha = {}, { bloque } = {}) {
  if (!SCRIPTS.includes(script)) throw new Error(`Script desconocido «${script}». Usa: ${SCRIPTS.join(', ')}`);
  let config = ficha;
  if (bloque) {
    if (!ficha.contenido) throw new Error('--bloque necesita una ficha con «contenido»');
    const contenido = Object.fromEntries(Object.entries(ficha.contenido).filter(([clave]) => clave.startsWith(`${bloque}/`)));
    if (!Object.keys(contenido).length) throw new Error(`La ficha no tiene contenido para el bloque «${bloque}»`);
    config = { ...ficha, contenido };
  }
  if (script !== 'rellenar-seccion' && config.contenido) {
    const { contenido: _sinUsar, ...resto } = config; // solo rellenar-seccion necesita el contenido
    config = resto;
  }
  const codigo = [
    `const CONFIG = ${JSON.stringify(config, null, 1)};`,
    `const OBLIGATORIOS = ${JSON.stringify(OBLIGATORIOS)};`,
    readFileSync(path.join(DIR, 'comun.js'), 'utf8'),
    readFileSync(path.join(DIR, `${script}.js`), 'utf8'),
  ].join('\n');
  if (codigo.length > LIMITE) {
    throw new Error(`El código ocupa ${codigo.length} caracteres (límite ${LIMITE}). Usa --bloque para dividirlo.`);
  }
  return codigo;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opcion = (n) => { const i = args.indexOf(n); if (i === -1) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
  const bloque = opcion('--bloque');
  const salida = opcion('--salida');
  const raiz = opcion('--raiz');
  const [script, archivo] = args;
  if (!script) {
    console.error('Uso: node preparar.mjs <script> [ficha.json] [--bloque Diseño|Desarrollo|QA] [--raiz ID] [--salida archivo.js]');
    process.exit(1);
  }
  const ficha = raiz ? { raizId: raiz } : archivo ? JSON.parse(readFileSync(archivo, 'utf8')) : {};
  const codigo = preparar(script, ficha, { bloque });
  if (salida) {
    writeFileSync(salida, codigo);
    console.log(`Escrito ${salida} (${codigo.length} caracteres)`);
  } else {
    process.stdout.write(codigo);
  }
}
