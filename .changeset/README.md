# Changesets

Cada cambio que note quien usa la librería (una componente nueva, una prop, un token…) lleva un *changeset*: `npx changeset`, elegir el tipo de versión y describir el cambio en una frase.

`npx changeset version` sube la versión de `package.json` y escribe `CHANGELOG.md`, que viaja dentro del paquete: el índice de `AGENTS.md` del proyecto que lo instala apunta a él para las migraciones.
