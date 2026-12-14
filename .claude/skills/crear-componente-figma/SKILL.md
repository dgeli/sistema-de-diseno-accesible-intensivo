---
name: crear-componente-figma
description: Receta para crear una componente nueva del sistema de diseño Retomo en Figma, con su ficha completa de documentación (Diseño, Desarrollo y QA) y sus enlaces de navegación. Úsala cuando pidan crear, añadir o documentar una componente en Figma, hacer «la ficha» de una componente, o pasar al Figma de Retomo una componente nueva. Solo trabaja en Figma; el código React y Storybook van aparte.
---

# Crear una componente nueva en Figma (Retomo)

Archivo: `https://www.figma.com/design/OUjThXVPzo0oHoNTt2yRTE/Retomo` · `fileKey` `OUjThXVPzo0oHoNTt2yRTE` · página «Sistema de diseño» (`34:2`).

Cada componente de Retomo se entrega siempre con tres piezas:

1. **La componente** dentro del marco `00 / Base de componentes de Retomo`.
2. **Su ficha** `NN · <Nombre> · Ficha completa`, con los apartados de Diseño, Desarrollo y QA.
3. **Los enlaces**: acceso desde `01 · Inicio y recorridos` y botones de vuelta en la ficha.

La ficha de referencia (tono, profundidad y orden) es `04 · Checkbox · Ficha completa` (`230:313`).

## Reglas

- **Figma es la fuente de verdad.** Mismos nombres que en Figma para tokens, componentes y propiedades.
- **Solo tokens.** Todo color, espaciado, radio y texto va enlazado a una variable de «Retomo / Color», «Retomo / Medidas» o a un estilo de texto `Retomo / …`. Si falta un token, **para y pregunta**; no inventes valores. Excepciones permitidas: ver [tokens-ficha.md](references/tokens-ficha.md#excepciones).
- **Las fichas 03, 04 y 05 no se tocan.** Tienen valores en crudo heredados; las nuevas se hacen con tokens aunque eso cambie algún píxel.
- **Si el archivo no encaja con lo que describe esta skill** (ids que no existen, apartados distintos, otra organización), pregunta antes de cambiar nada.
- **Nada de código.** No edites `src/`, `tokens.ts` ni `tokens.css`.
- Escribe en español, en tono impersonal y por rol: «Diseño debe…», «Desarrollo debe…», «QA debe comprobar…».

## Antes de empezar: datos que necesitas

Pregunta lo que falte con una sola tanda de preguntas:

| Dato | Ejemplo |
| --- | --- |
| Nombre en Figma `Categoría / Nombre` | `Paso / Casilla y etiqueta` |
| Nombre corto y uso (para la ficha y el índice) | `Checkbox` · `pasos` / `actualización de pasos` |
| Para qué sirve y en qué pantalla de Retomo aparece | «Pasos de la actividad», pantalla «Retoma tu actividad» |
| Variantes (`Tipo`) y estados (`Estado`) | Marcado, Sin marcar, Marcado con foco… |
| Propiedades de texto | `Texto`, `Etiqueta`, `Nombre accesible · handoff` |
| Elemento HTML nativo y ARIA previstos | `<input type="checkbox">` + `<label>` |
| ¿Hace falta un apartado de integración? | «Integración con el progreso» |

## Cómo se ejecutan los scripts

Los scripts de [scripts/](scripts/) no se pegan a mano. [preparar.mjs](scripts/preparar.mjs) junta la ficha (JSON), las funciones comunes ([comun.js](scripts/comun.js)) y el script en el código que se pasa a `use_figma`:

```sh
node .claude/skills/crear-componente-figma/scripts/preparar.mjs <script> [figma/fichas/NN-nombre.json] [--bloque Diseño|Desarrollo|QA] [--raiz ID] --salida <scratchpad>/<script>.js
```

Lee el archivo de salida y pásalo entero como `code` de `use_figma`. Si te ves cambiando el código generado, corrige el script o la ficha y vuelve a prepararlo.

## La ficha es un archivo del repo

El contenido de cada ficha vive en `figma/fichas/NN-nombre.json` y va en el pull request: así se revisa el texto, se puede regenerar la ficha y la siguiente puede partir de una anterior. El ejemplo completo es [figma/fichas/06-tarjeta.json](../../../figma/fichas/06-tarjeta.json):

```json
{
  "componente": { "id": "88:19", "nombre": "Tarjeta / Actividad" },
  "ficha": { "nn": "06", "nombre": "Tarjeta", "uso": "Actividad", "usoCorto": "actividad" },
  "apartados": { "Diseño": ["Cuándo usarlo", "…"], "Desarrollo": ["…"], "QA": ["…"] },
  "contenido": { "Diseño/Cuándo usarlo": [{ "tipo": "parrafo", "texto": "…" }], "…": [] }
}
```

- `apartados` incluye los obligatorios de [apartados-obligatorios.json](scripts/apartados-obligatorios.json), en ese orden, más los opcionales.
- Cada apartado tiene su clave `Bloque/Apartado` en `contenido`. Los tipos de bloque están al principio de [rellenar-seccion.js](scripts/rellenar-seccion.js).
- `npm test` comprueba la forma de cada ficha y que cada llamada quepa en `use_figma`.

## Pasos

Cada paso es una llamada `use_figma` que se puede reintentar. Los scripts encuentran la ficha, los apartados y los marcos 01 y 02 por su nombre: no hace falta pasar ids de un paso a otro.

### 1. Preparar e inspeccionar (solo lectura)
1. `create_session` con el `fileKey` y una descripción de la tarea.
2. Carga las skills de Figma `figma-use` y `figma-generate-library` (`get_figma_skill`) y pon ambos nombres en `skillNames`.
3. Ejecuta `inspeccionar` (sin ficha). Devuelve las fichas existentes, el siguiente `NN`, las componentes de `00`, dónde cabe una sección nueva en `00` y los tokens que faltan.
4. Si hay `avisos`, resuélvelos con la persona antes de seguir.

### 2. Comprobar que no existe ya
Busca en la lista de componentes de `00` y con `search_design_system`. Si hay una parecida, pregunta si se amplía esa o se crea una nueva.

### 3. Crear la componente en `00`
Si la componente ya existe y solo falta su ficha (como `Tarjeta / Actividad`), sáltate este paso: lee sus propiedades, su descripción y dónde se usan sus instancias en la página «Retomo». Ejecuta `auditar --raiz <id>`: si la descripción no tiene los 4 bloques o hay valores sin token, díselo a la persona y propón el texto o el token; no cambies una componente existente sin su visto bueno.

Si no existe, sigue [componente-en-base.md](references/componente-en-base.md): `COMPONENT_SET` con variantes, propiedades, tokens, etiquetas visibles, título de sección y la **descripción con sus 4 bloques** ([descripcion-componente.md](references/descripcion-componente.md)). Haz una captura y revisa que foco, hover y seleccionado se distinguen. Termina con `auditar --raiz <id>`.

### 4. Escribir la ficha en el repo
Crea `figma/fichas/NN-nombre.json` con el contenido de cada apartado ([contenido-apartados.md](references/contenido-apartados.md)). Pasa `npm test` para comprobar su forma.
- En **Anatomía** y **Estados** usa **instancias** de la componente, nunca copias sueltas.
- Si la componente tiene variantes, las filas de la tabla de estados son exactamente sus valores de `Estado` (bloque `estados`).
- Si no tiene variantes, sus estados vienen de sus propiedades de intercambio y de las componentes anidadas: usa el bloque `instancias` y `estados` sobre el set de la anidada (como el botón «Retomar» de la tarjeta).

### 5. Crear el esqueleto y rellenarlo
1. `crear-ficha` con la ficha: crea el marco debajo de la última ficha, con un marcador en cada apartado.
2. `rellenar-seccion` con la ficha y `--bloque Diseño`, luego `Desarrollo` y luego `QA` (una llamada por bloque). Quita el marcador de cada apartado. Para corregir un texto, cámbialo en el JSON y vuelve a ejecutar el bloque: es seguro repetirlo.

### 6. Enlazar
`enlazar-navegacion` con la ficha: añade `Acceso · <Nombre> · <usoCorto>` al índice `01` y comprueba que la ficha vuelve a `01` y `02`.

### 7. Verificar
1. `auditar` con la ficha. Comprueba de una vez tokens (ficha y componente), marcadores y apartados vacíos, apartados obligatorios en orden, tabla de estados frente a variantes, descripción con 4 bloques y navegación. Debe devolver `ok: true`; si no, corrige la ficha. Lo que marque en una componente que ya existía se lo dices a la persona.
2. Una captura de la ficha completa (`get_screenshot`, `maxDimension` alto). Busca textos cortados, solapes y apartados vacíos.
3. Revisa a mano lo que la auditoría no puede: que el foco visible esté documentado en Diseño, Desarrollo y QA, y, en componentes sin variantes, que la tabla cubra sus estados.
4. Resume a la persona: qué se ha creado, enlaces con `node-id` a la componente y a la ficha, el JSON añadido y lo que haya quedado pendiente.

## Checklist final

Automática (`auditar` → `ok: true`):
- [ ] Sin valores sin token en la ficha ni en la componente (salvo excepciones).
- [ ] Apartados obligatorios presentes, en orden y sin vacíos; ningún marcador activo.
- [ ] Tabla de estados = variantes de `Estado`.
- [ ] Descripción con los 4 bloques.
- [ ] La ficha vuelve a `01` y `02`; el índice `01` enlaza a la ficha.

A mano:
- [ ] La componente está en `00` con título `Sección · …` y etiquetas visibles.
- [ ] Propiedades con los nombres de Figma: `Estado` (y `Tipo` si hay), textos editables y `Nombre accesible · handoff` si es interactiva.
- [ ] Los ejemplos visuales son instancias y el foco visible está documentado en los tres bloques.
- [ ] `figma/fichas/NN-nombre.json` está en el repo y `npm test` pasa.

## Siguiente paso (fuera de esta skill)
Cuando la componente esté aprobada en Figma, se implementa en código siguiendo `AGENTS.md` (Storybook: `/component-docs`, `/write-stories`, tests).
