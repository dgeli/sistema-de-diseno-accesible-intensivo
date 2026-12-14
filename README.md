# Sistema de diseño accesible intensivo

Librería de componentes de **Retomo**, un sistema de diseño accesible, hecha con React, TypeScript y Storybook.

El diseño es la fuente de verdad y está en Figma. El código usa los mismos nombres que Figma y solo valores que vienen de sus tokens.

## Requisitos

- Node.js 24 o posterior

## Puesta en marcha

```sh
npm install
npm run storybook   # documentación en http://localhost:6006
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run storybook` | Abre Storybook con los fundamentos y los componentes |
| `npm run tokens` | Genera `src/tokens/tokens.css` desde `src/tokens/tokens.ts` |
| `npm test` | Ejecuta los tests de tokens y de las historias |
| `npm run lint` | Revisa el código con oxlint |
| `npm run build` | Compila la aplicación |

Las reglas de trabajo del proyecto están en [AGENTS.md](AGENTS.md).
