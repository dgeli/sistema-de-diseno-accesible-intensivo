# Evaluación de la skill `crear-componente-codigo`: ¿hace falta toda la parte de accesibilidad?

Fecha: 18-12-2026.

## Qué se ha probado

Tres componentes complejas de Figma que aún no estaban en código. Cada una se ha hecho dos veces, con el mismo encargo:

- **Versión completa:** la skill tal como está. Busca el patrón en la APG, escribe el contrato de accesibilidad, para hasta que se aprueba y prueba cada tecla.
- **Versión sin accesibilidad:** la misma skill sin todo eso. Conserva Figma, la ficha, los tokens, los nombres, una historia por variante y la documentación.

Ninguna de las dos podía preguntar a la persona. Cuando la skill pedía parar, apuntaban la pregunta y su recomendación y seguían como si se aceptara.

| Componente | Por qué es difícil | ¿Tiene ficha? |
| --- | --- | --- |
| Tarjeta / Actividad | Mezcla encabezado, imagen, estado y botón | Sí (06) |
| Filtro / Selección semántica | Selección única: puede hacerse como grupo de radios o como botones conmutadores | No |
| Navegación / Indicador de progreso · 3 etapas | No hay patrón en la APG; está compuesta por otra componente | No |

## Resultado en una frase

**Lo que oye y usa la persona usuaria ha salido casi igual con las dos versiones.** La diferencia está en lo que se prueba y se documenta, y en un par de decisiones finas del Indicador.

## Componente a componente

### Filtro / Selección semántica

| | Completa | Sin accesibilidad |
| --- | --- | --- |
| Qué es | Botón conmutador («pulsado / no pulsado») | Igual |
| Nombre que se anuncia | El texto visible | Igual |
| Teclado | Tab, Enter y Espacio; Tab se salta el deshabilitado | Igual |
| Grupo con nombre y aviso de resultados | Sí, en un ejemplo de pantalla | Sí, igual |
| Se descarta el grupo de radios y se explica por qué | Sí | Sí |
| Pruebas de teclado | Tab hacia delante y hacia atrás entre filtros | Solo hacia delante |
| Prueba a 320 px | Sí | No |
| Apartado de accesibilidad en la documentación | Sí, con las pruebas manuales pendientes | No |

### Tarjeta / Actividad

| | Completa | Sin accesibilidad |
| --- | --- | --- |
| Estructura | Elemento de lista con un artículo cuyo nombre es el título (encabezado de nivel 2) | Igual |
| Ilustración | Decorativa, sin texto alternativo, con la opción de darle uno si aporta información | Siempre decorativa |
| Estado | Texto, no es un control | Igual |
| Botón | «Retomar: título de la actividad» | Igual |
| Pruebas de teclado | Tab, Enter, Espacio y el recorrido entre tarjetas en los dos sentidos | Menos de la mitad |
| Prueba a 320 px | Sí | No |
| Apartado de accesibilidad en la documentación | Sí | No |

### Navegación / Indicador de progreso · 3 etapas

Aquí aparecen las únicas diferencias de criterio.

| | Completa | Sin accesibilidad |
| --- | --- | --- |
| Estructura | Navegación con nombre y lista ordenada; «etapa actual» solo en una | Igual |
| Completada y Pendiente | Se dice con texto oculto | Igual |
| **Número de la etapa** | **Se lee**, porque Figma pide «expone su nombre y ordinal» | **Se oculta**, porque la lista ya da la posición. Lo copió de la Casilla, que ya existía |
| **Navegación sin enlaces** | **Pregunta** si debe ser una zona de navegación si no hay enlaces (la APG la define para grupos de enlaces) | No lo plantea |
| Actual y Completada se ven idénticas en Figma | Lo detecta | Lo detecta |
| Contraste de la línea entre etapas | No lo comenta | Lo mide (1,9:1) y lo acepta por ser decorativa |
| Pruebas de teclado | Comprueba que el foco pasa por encima del indicador en los dos sentidos | Una sola prueba |

## Lo que explica el resultado

1. **Figma ya trae casi toda la accesibilidad.** Las descripciones de las componentes dicen qué elemento usar («botones con estado pulsado», «lista ordenada con etapa actual») y la ficha de la Tarjeta tiene un apartado de desarrollo muy completo. Las dos versiones leen eso igual.
2. **El proyecto también enseña.** La versión sin accesibilidad copia decisiones de las componentes que ya existen, por ejemplo ocultar el número como en la Casilla. Esto ayuda, pero también puede llevar a decisiones que no encajan, como en el Indicador.
3. **La APG aporta donde Figma calla.** La única pregunta de accesibilidad que solo hizo la versión completa, la de la navegación sin enlaces, sale de leer la APG.

## Coste

| | Completa | Sin accesibilidad |
| --- | --- | --- |
| Tiempo medio por componente | 7 min 20 s | 5 min 20 s |
| Trabajo del modelo (aprox.) | +30 % | — |

## Límites de la prueba

- Una sola ejecución por combinación: con tres componentes no hay estadística, solo indicios.
- Mismo modelo en todas, el más capaz. Un modelo más pequeño podría necesitar más la skill completa.
- Las dos versiones veían las componentes que ya existen, que sí tienen contrato. Eso es lo que pasa en el proyecto real, pero ayuda a la versión sin accesibilidad.
- Nadie ha mirado todavía las componentes en el navegador ni con lector de pantalla.

## Criterio de la persona experta

El Indicador es la barra de tres círculos numerados unidos por una línea («Elige una actividad», «Retoma tu actividad», «Revisa tu progreso»), con tres variantes según la etapa actual. Captura: [indicador-de-progreso.png](indicador-de-progreso.png).

| Pregunta | Respuesta | Qué versión acertó |
| --- | --- | --- |
| 1. Indicador: ¿se lee el número de la etapa o se oculta? | **Se lee: «1, Elige una actividad, completada».** | Completa. La otra lo ocultó, copiando la Casilla. |
| 2. Indicador: ¿es correcta una zona de navegación sin enlaces? | **No.** Las etapas no son un menú que se pueda elegir ni activar; un indicador de progreso no es interactivo. | Ninguna lo hizo bien, porque las dos siguieron la descripción de Figma. Solo la completa detectó el problema y lo preguntó. |
| 3. Tarjeta: ¿la ilustración es siempre decorativa? | **Sí, siempre decorativa.** | Sin accesibilidad. La completa añadió la opción de darle texto alternativo, que sobra. |
| 4. ¿Son imprescindibles las pruebas de teclado completas? | **Sí, imprescindibles.** | Completa. La otra prueba menos de la mitad. |

## Conclusión

**La parte de accesibilidad de la skill no sobra.** En lo que se ve a simple vista, las dos versiones salen parecidas. Pero en las cuatro decisiones que ha valorado la persona experta, la versión completa acierta o detecta el problema en tres:

- Prueba todo el teclado, y eso es imprescindible.
- Lee el número de la etapa como pide Figma.
- Es la única que vio que el Indicador no es una zona de navegación. Lo vio por leer la APG.

**La barrera de aprobación funciona.** La pregunta sobre la zona de navegación llegó al contrato. En esta prueba se aceptó sola la recomendación de seguir a Figma, pero con una persona de verdad la habría corregido antes de escribir código. Sin la parte de accesibilidad, la pregunta no existe y el error pasa sin que nadie lo vea.

**La versión sin accesibilidad solo acertó en un detalle,** la ilustración siempre decorativa, y lo hizo porque la ficha de Figma ya lo decía.

**Qué no recortaría:**
- La consulta a la APG.
- El contrato y su aprobación.
- Las pruebas de teclado completas.

**Ajustes pequeños que propongo:**
- Que la skill no añada opciones que la ficha no pide, como el texto alternativo opcional de la ilustración.
- Valorar si la prueba a 320 px y la lista de pruebas manuales se quedan. En esta evaluación no se han medido.

**Figma corregido (18-12-2026):** las descripciones de «Indicador / Etapa», de «Navegación / Indicador de progreso · 3 etapas» y de sus tres variantes ya no piden una zona de navegación. Ahora dicen que es una lista ordenada con nombre, no interactiva, y que cada etapa se lee con número, nombre y estado: «1, Elige una actividad, completada».

Además, la componente ha pasado a llamarse **«Indicador / Progreso · 3 etapas»**, en la misma categoría que «Indicador / Etapa». Su rótulo en el marco de componentes es ahora «Indicador · progreso de 3 etapas». En este informe se usa el nombre antiguo porque era el que tenía durante la prueba. Las ramas `eval/*-progreso` todavía usan la carpeta antigua, `Navegacion/IndicadorDeProgreso3Etapas`.

**Sigue pendiente en Figma:** «Actual» y «Completada» se siguen viendo iguales.

## Dónde está cada resultado

Cada prueba está en su propia rama, sin publicar:

| Componente | Completa | Sin accesibilidad |
| --- | --- | --- |
| Tarjeta | `eval/A-tarjeta` | `eval/B-tarjeta` |
| Filtro | `eval/A-filtro` | `eval/B-filtro` |
| Indicador | `eval/A-progreso` | `eval/B-progreso` |

La versión de la skill sin accesibilidad está en `eval/base-b`.
