# Estructura de la ficha

Árbol de capas de una ficha. `<Nombre>` es el nombre corto (`Checkbox`), `<uso>` el texto tras la barra (`Actualización de pasos`) y `NN` el número con dos cifras (`06`). Todos los marcos son auto-layout vertical salvo que se indique.

```
NN · <Nombre> · Ficha completa                         1600 de ancho, alto HUG
├── Encabezado violeta · NN · <Nombre> | <uso>
│   └── TEXT «<Nombre> · Documentación del componente»
└── Contenido editorial · NN · <Nombre> | <uso>
    ├── TEXT «Diseño · Especificación del componente»
    ├── <Nombre> · Diseño y uso
    │   ├── Sección · Cuándo usarlo
    │   ├── Sección · Cuándo no usarlo
    │   ├── Sección · Anatomía
    │   │   └── Ejemplo visual · Anatomía de <nombre>      (instancia + leyenda)
    │   ├── Sección · Comportamiento
    │   ├── [Sección · <apartado propio>]                  opcional, p. ej. «Resultados»
    │   ├── Sección · Estados
    │   │   ├── Tabla · Estados de <Nombre>
    │   │   └── Ejemplos visuales · Estados de <nombre>     (instancias por filas)
    │   └── Sección · Consideraciones de accesibilidad
    ├── TEXT «Desarrollo · Implementación»
    ├── <Nombre> · Desarrollo
    │   ├── Sección · Semántica HTML
    │   ├── Sección · Implementación de la interacción
    │   ├── [Sección · Integración con <contexto>]          opcional
    │   └── Sección · Ejemplo de implementación
    │       ├── TEXT introducción
    │       ├── Código HTML accesible · <Nombre>
    │       │   ├── Encabezado código · <Nombre>  (HORIZONTAL: archivo.html | HTML)
    │       │   └── Cuerpo de código          (padding) → TEXT código
    │       │       (las fichas 03–05 ponen el TEXT directamente; las nuevas usan este marco para que el padding sea un token)
    │       ├── TEXT «Elementos de accesibilidad del código»
    │       └── Tabla · Elementos de accesibilidad de <Nombre>
    ├── TEXT «QA · Pruebas y métodos de verificación»
    ├── <Nombre> · QA
    │   ├── Sección · Teclado y foco
    │   ├── Sección · Semántica y tecnologías asistivas
    │   ├── Sección · Comportamiento
    │   ├── [Sección · Integración en <contexto>]           opcional
    │   ├── Sección · Estados visuales y adaptabilidad
    │   └── Sección · Métodos de verificación
    └── Navegación de la ficha                              HORIZONTAL
        ├── Volver al inicio               → 01 · Inicio y recorridos
        └── Consultar reglas compartidas   → 02 · Fundamentos y reglas compartidas
```

## Cada apartado

```
Sección · <Título>          VERTICAL, ancho FILL
├── TEXT «<Título>»         estilo de título de apartado
└── contenido               párrafo, lista, tabla, ejemplo o código
```

## Tablas

```
Tabla · <qué>               VERTICAL, sin espacio entre filas
├── Fila 0 · <Columna 1>    HORIZONTAL, fondo de cabecera, textos en énfasis
├── Fila 1 · <valor>        HORIZONTAL, fondo blanco
└── …
```
- Tabla de estados: columnas `Estado` | `Descripción`. Una fila por variante, con el mismo nombre que la variante.
- Tabla de elementos de accesibilidad: columnas `Elemento` | `Función de accesibilidad` | `Implementación en Retomo`.

## Ejemplos visuales

```
Ejemplos visuales · Estados de <nombre>
├── TEXT título del ejemplo
├── Fila de estados 1       HORIZONTAL, 2 tarjetas por fila
│   ├── Variante Estado=<valor>
│   │   ├── TEXT «<valor>»
│   │   └── INSTANCE de la componente con esa variante
│   └── …
└── …
```

## Colocación en el lienzo

- Las fichas están en la columna de `01` (x = la de `01`, hoy 4017).
- La ficha nueva va debajo de la última con 270 px de separación. `crear-ficha` calcula la posición sola.
- Las fichas existentes son `03 · Search`, `04 · Checkbox` y `05 · Acordeón`; la siguiente es `06`.
