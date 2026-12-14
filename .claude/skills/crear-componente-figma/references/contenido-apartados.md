# Qué escribir en cada apartado

Tono: español, impersonal, por rol. Frases cortas. Listas con «• » al principio de cada línea; el comportamiento, numerado («1. », «2. »…). Cita WCAG 2.2 AA con el número del criterio cuando aplique. Los ejemplos salen de la ficha de Checkbox (`230:313`).

## Diseño · Especificación del componente

**Cuándo usarlo** · párrafo. Para qué sirve y en qué pantalla de Retomo aparece.
> Utilizar una casilla para indicar si un paso de una actividad está realizado o pendiente. Cada paso puede marcarse o desmarcarse independientemente de los demás. En Retomo, el componente aparece en «Pasos de la actividad», en la pantalla «Retoma tu actividad».

**Cuándo no usarlo** · párrafo. Usos incorrectos y qué componente usar en su lugar.
> No utilizar casillas de verificación para navegar entre pantallas ni para realizar acciones como guardar, eliminar o confirmar cambios. Para estas acciones deben utilizarse los controles correspondientes, como botones.

**Anatomía** · párrafo con las partes + `Ejemplo visual · Anatomía de <nombre>`:
- Título del ejemplo: «<Nombre> en <contexto> · ejemplo de Retomo».
- Una instancia de la componente.
- Leyenda: una línea por parte, `Parte: qué es y qué hace.`

**Comportamiento** · lista numerada. Qué pasa al interactuar, qué se guarda, qué ocurre al volver.

**Estados** · tabla `Estado | Descripción` (una fila por variante, mismo nombre) + `Ejemplos visuales` con una instancia por variante, dos por fila. Distingue siempre selección, interacción (foco, hover) y disponibilidad (deshabilitado).

**Consideraciones de accesibilidad** · lista. Para Diseño: orden y posición de las partes, estados que no dependen solo del color, foco visible y no recortado, contraste (3:1 en componentes y foco, 4,5:1 en texto), ampliación y reflujo sin solapes, objetivo mínimo 24 × 24 (2.5.8).

## Desarrollo · Implementación

**Semántica HTML** · párrafo. Elemento nativo y cómo se asocia la etiqueta. Qué no forma parte del nombre accesible.

**Implementación de la interacción** · lista. Teclas, sincronización del estado, dónde queda el foco, qué ARIA **no** añadir a un elemento nativo.

**Integración con <contexto>** (opcional) · párrafo. Qué pertenece a la pantalla y no a la componente.

**Ejemplo de implementación**:
- Introducción: «Estructura HTML de referencia: …» y qué lógica queda fuera.
- Bloque de código: archivo `<nombre>.html`, lenguaje `HTML`, código mínimo y accesible.
- «Elementos de accesibilidad del código» + tabla `Elemento | Función de accesibilidad | Implementación en Retomo`, una fila por elemento o atributo relevante del código.

## QA · Pruebas y métodos de verificación

Todo en listas, con verbos de comprobación («Comprobar…», «Verificar…», «Probar…»).

- **Teclado y foco**: Tab / Shift+Tab, orden lógico, foco visible, teclas que activan, sin trampas de foco.
- **Semántica y tecnologías asistivas**: nombre, función y estado anunciados; anuncio al cambiar el estado; estructura reconocible.
- **Comportamiento**: cada transición de estado; apariencia = estado programático; textos largos.
- **Integración en <contexto>** (opcional): casos límite de la pantalla (ninguno, todos, cambios pendientes).
- **Estados visuales y adaptabilidad**: todas las combinaciones de estado documentadas; contraste 3:1; texto al 200 %, zoom al 400 %, reflujo a 320 CSS px, espaciado de texto, objetivo 24 × 24.
- **Métodos de verificación**: siempre estos tres puntos, adaptados a la componente:
  - Automáticas: axe DevTools o Accessibility Insights para lo comprobable por reglas.
  - Manuales: teclado y lectores de pantalla (NVDA, VoiceOver); registrar navegador, lector y versiones.
  - Combinadas: revisar a mano los hallazgos automáticos que necesitan interpretación. Las automáticas no sustituyen las manuales.

## Navegación

Siempre los dos mismos botones: «Volver al inicio» y «Consultar reglas compartidas». Las reglas generales (foco, teclado, objetivos, estados no solo visuales) viven en `02`; la ficha no las repite, las concreta para la componente.
