// Genera src/tokens/tokens.css desde src/tokens/tokens.ts. Uso: npm run tokens
import { writeFileSync } from 'node:fs';
import { buildCss } from '../src/tokens/tokens.ts';

const target = new URL('../src/tokens/tokens.css', import.meta.url);
writeFileSync(target, buildCss());
console.log('Generado src/tokens/tokens.css');
