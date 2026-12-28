# Sistema de diseño accesible intensivo

Librería de componentes de **Retomo**, un sistema de diseño accesible, hecha con React, TypeScript y Storybook.

El diseño es la fuente de verdad y está en Figma. El código usa los mismos nombres que Figma y solo valores que vienen de sus tokens.

## Para agentes

Este paquete (`@dgeli/retomo`) trae su propia documentación, la de su versión, en la carpeta `docs/`:

- `docs/llms.txt`: índice de todo lo demás. Empieza por aquí.
- `docs/componentes/<Nombre>.md`: una ficha por componente: cuándo usarla y cuándo no, props, ejemplos, teclado y contrato de accesibilidad.
- `docs/fundamentos/*.md`, `docs/tokens.json` y `docs/manifest.json`: fundamentos, tokens y lo mismo en datos.
- `skills/retomo/SKILL.md`: la misma entrada como skill (estándar Agent Skills).

En el proyecto que lo instala, `npx retomo agentes` escribe en su `AGENTS.md` un índice de esta documentación, y `npx retomo agentes --comprobar` avisa en la CI si el índice es de otra versión.

> **Estado:** la publicación en GitHub Packages está preparada, pero el paquete **todavía no está publicado**. Hasta entonces solo se puede probar con `npm pack`.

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
| `npm test` | Ejecuta los tests de tokens, de la documentación y de las historias |
| `npm run lint` | Revisa el código con oxlint |
| `npm run build` | Compila la aplicación |
| `npm run build:lib` | Compila la librería en `dist/` |
| `npm run docs` | Genera la documentación del paquete en `docs/` y `skills/` (compila Storybook) |
| `npm run test:paquete` | Empaqueta la librería, la instala en un proyecto vacío y prueba `npx retomo agentes` |
| `npx changeset` | Anota un cambio para la próxima versión y su `CHANGELOG.md` |

Las reglas de trabajo del proyecto están en [AGENTS.md](AGENTS.md).
