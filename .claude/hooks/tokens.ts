// Hooks de Claude Code para la regla «solo tokens» (configurados en .claude/settings.json).
//   pre  — antes de Edit/Write: bloquea editar a mano src/tokens/tokens.css (se genera con `npm run tokens`).
//   post — después de Edit/Write: revisa el archivo tocado; si tiene colores o medidas a mano, sale con 2
//          y el agente recibe la lista para corregirla en el momento.
//   stop — antes de terminar: revisa todo el repositorio (también lo escrito por la terminal) y no deja
//          terminar mientras quede algún valor sin token.
// La lógica de la comprobación está en scripts/comprobar-tokens.ts, la misma que usan `npm run lint` y la CI.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  AYUDA,
  RAIZ,
  archivosDelRepositorio,
  formatear,
  revisarArchivo,
  seRevisa,
} from '../../scripts/comprobar-tokens.ts';

const modo = process.argv[2];
let entrada: { tool_input?: { file_path?: string; notebook_path?: string } } = {};
try {
  entrada = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  // Sin entrada válida: se revisa igual en modo stop; en pre/post no hay archivo.
}
const archivo = entrada.tool_input?.file_path ?? entrada.tool_input?.notebook_path;
const relativo = archivo ? path.relative(RAIZ, path.resolve(archivo)).split(path.sep).join('/') : '';

function bloquear(mensaje: string): never {
  process.stderr.write(`${mensaje}\n`);
  process.exit(2);
}

if (modo === 'pre') {
  if (relativo === 'src/tokens/tokens.css')
    bloquear(
      'src/tokens/tokens.css se genera desde src/tokens/tokens.ts con `npm run tokens`: no se edita a mano. ' +
        'Cambia el token en tokens.ts (con el mismo nombre que en Figma) y regenera el CSS.',
    );
} else if (modo === 'post') {
  if (archivo && seRevisa(archivo)) {
    const hallazgos = revisarArchivo(archivo);
    if (hallazgos.length) bloquear(`${formatear(hallazgos)}\n\n${AYUDA}`);
  }
} else if (modo === 'stop') {
  const hallazgos = archivosDelRepositorio().flatMap(revisarArchivo);
  if (hallazgos.length)
    bloquear(`Antes de terminar, quita los valores escritos a mano:\n${formatear(hallazgos)}\n\n${AYUDA}`);
} else {
  bloquear('Uso: node .claude/hooks/tokens.ts pre|post|stop');
}
