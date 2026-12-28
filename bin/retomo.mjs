#!/usr/bin/env node
// Orden del paquete @dgeli/retomo para el proyecto que lo instala.
//
//   npx retomo agentes               Escribe o actualiza en AGENTS.md el índice de la documentación de
//                                    la versión instalada (y enlaza AGENTS.md desde CLAUDE.md).
//   npx retomo agentes --comprobar   No escribe nada: falla si el índice falta o es de otra versión
//                                    (para la CI del proyecto).
//   --dir <carpeta>                  Raíz del proyecto (por defecto, la carpeta actual).
//
// Solo toca lo que hay entre las marcas <!-- retomo:inicio --> y <!-- retomo:fin -->.
// Sin red y sin postinstall: el índice sale de docs/manifest.json de este mismo paquete.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const INICIO = '<!-- retomo:inicio';
const FIN = '<!-- retomo:fin -->';

const paquete = dirname(dirname(realpathSync(fileURLToPath(import.meta.url))));

function bloque(proyecto) {
  const manifiesto = JSON.parse(readFileSync(join(paquete, 'docs/manifest.json'), 'utf8'));
  // Ruta tal como la ve el proyecto: node_modules/@dgeli/retomo, también en monorepos.
  const enProyecto = join(proyecto, 'node_modules', ...manifiesto.paquete.split('/'));
  const raiz = (existsSync(enProyecto) ? relative(proyecto, enProyecto) : relative(proyecto, paquete)).replace(/\\/g, '/');
  return [
    `${INICIO} · generado por \`npx retomo agentes\` para ${manifiesto.paquete} ${manifiesto.version}; no lo edites a mano -->`,
    `## Sistema de diseño Retomo (${manifiesto.paquete} ${manifiesto.version})`,
    '',
    `Para cualquier interfaz, usa las componentes de ${manifiesto.paquete} antes de crear las tuyas. Su documentación es la de la versión instalada y está en \`${raiz}/docs/\`: lee \`${raiz}/docs/llms.txt\` y la ficha de cada componente antes de usarla, y usa solo las props que documenta.`,
    '',
    `- Importación: \`${manifiesto.importacion}\``,
    `- Estilos, una vez en la aplicación: ${manifiesto.estilos.map((e) => `\`import '${e}';\``).join(' y ')}`,
    `- Estilos propios: solo tokens (\`${raiz}/docs/tokens.json\`, con su variable CSS).`,
    `- Cambios entre versiones: \`${raiz}/CHANGELOG.md\`.`,
    '',
    '| Componente | Para qué | Ficha |',
    '| --- | --- | --- |',
    ...manifiesto.componentes.map((c) => `| \`${c.nombre}\` | ${c.resumen.replace(/\|/g, '\\|')} | \`${raiz}/docs/${c.ficha}\` |`),
    FIN,
  ].join('\n');
}

/** Sustituye el bloque entre marcas, o lo añade al final si no está. */
export function actualizar(texto, nuevo) {
  const ini = texto.indexOf(INICIO);
  const fin = texto.indexOf(FIN);
  if (ini >= 0 && fin > ini) return texto.slice(0, ini) + nuevo + texto.slice(fin + FIN.length);
  return `${texto.trimEnd()}${texto.trim() ? '\n\n' : ''}${nuevo}\n`;
}

function main(argumentos) {
  const [orden, ...resto] = argumentos;
  if (orden !== 'agentes') {
    console.log('Uso: npx retomo agentes [--comprobar] [--dir <carpeta>]');
    return orden === undefined || orden === '--help' ? 0 : 1;
  }
  const comprobar = resto.includes('--comprobar');
  const iDir = resto.indexOf('--dir');
  const proyecto = resolve(iDir >= 0 ? resto[iDir + 1] : process.cwd());
  const archivoAgentes = join(proyecto, 'AGENTS.md');
  const actual = existsSync(archivoAgentes) ? readFileSync(archivoAgentes, 'utf8') : '';
  const nuevo = bloque(proyecto);
  const siguiente = actualizar(actual, nuevo);

  if (comprobar) {
    if (siguiente !== actual) {
      console.error('AGENTS.md no tiene el índice de Retomo de la versión instalada. Ejecuta: npx retomo agentes');
      return 1;
    }
    console.log('AGENTS.md tiene el índice de Retomo de la versión instalada.');
    return 0;
  }

  if (siguiente !== actual) writeFileSync(archivoAgentes, siguiente);
  console.log(`${actual ? 'Actualizado' : 'Creado'} ${relative(process.cwd(), archivoAgentes) || 'AGENTS.md'} con el índice de Retomo.`);

  // Claude Code lee CLAUDE.md, no AGENTS.md: se enlaza con @AGENTS.md, como recomienda Anthropic.
  const archivoClaude = join(proyecto, 'CLAUDE.md');
  const claude = existsSync(archivoClaude) ? readFileSync(archivoClaude, 'utf8') : null;
  if (claude === null) {
    writeFileSync(archivoClaude, '@AGENTS.md\n');
    console.log('Creado CLAUDE.md, que enlaza AGENTS.md.');
  } else if (!/^@AGENTS\.md\s*$/m.test(claude)) {
    writeFileSync(archivoClaude, `@AGENTS.md\n\n${claude}`);
    console.log('Añadido @AGENTS.md al principio de CLAUDE.md.');
  }
  return 0;
}

if (realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2));
}
