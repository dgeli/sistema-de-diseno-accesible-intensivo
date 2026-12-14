# Descripción de la componente

Va en `description` del `COMPONENT_SET` (o del `COMPONENT` si no tiene variantes). Son cuatro bloques separados por una línea en blanco, con los encabezados en mayúsculas tal cual:

```
<Resumen: qué es, variantes y propiedades. Cómo se edita en una instancia.>

REGLA DE USO Y ACCESIBILIDAD: Patrón: <tipo de patrón>. <Elemento HTML nativo>. <Qué no confundir: foco ≠ hover ≠ seleccionado>. <No depender solo del color>.

VALIDACIÓN DE ACCESIBILIDAD PARA HANDOFF (<mes año>): <Teclas que activan>. <Foco visible y contraste en cada estado>. <Nombre accesible>. <Objetivo de 24 × 24 px o excepción>. Pruebas manuales pendientes en navegador: teclado, lector de pantalla, zoom/reflujo, foco no oculto y cambios dinámicos. Figma no implementa semántica HTML/ARIA real.

CONFIGURACIÓN FINAL DE COMPONENTE · RETOMO: <Variantes y propiedades>. <Cómo se controla el estado en el prototipo>. <Elemento HTML y teclas>. Limitaciones: la semántica HTML, nombres/roles/estados, teclado y anuncios a AT se validan en la aplicación implementada; Preview no constituye prueba WCAG.
```

- `<mes año>` es la fecha del día en que se crea, p. ej. `diciembre 2026`.
- Si la componente tiene `Nombre accesible · handoff`, explica que es un metadato para desarrollo y **no** crea `aria-label`.
- Si no es interactiva (etiquetas, información), dilo: «No recibe foco por Tab».

## Ejemplo real (Botón / Retomo · sistema)

> Botón del sistema Retomo. Propiedades: Tipo (Primario o Secundario), Estado (Normal, Hover, Foco, Presionado, Deshabilitado), Etiqueta (texto visible) y Nombre accesible · handoff (metadato para desarrollo que no se renderiza ni otorga semántica al prototipo de Figma). Al seleccionar una instancia, se puede editar la etiqueta sin editar el componente maestro. Mantener visible y documentado el foco.
>
> REGLA DE USO Y ACCESIBILIDAD: Patrón: acción. Etiqueta visible y nombre accesible descriptivo. Hover ≠ Foco, y Deshabilitado no debe activarse; en HTML button nativo. El campo handoff NO crea aria-label por sí mismo.
>
> VALIDACIÓN DE ACCESIBILIDAD PARA HANDOFF (diciembre 2026): Botón nativo: Enter y Espacio activan; foco visible para teclado y suficiente contraste en normal/hover/focus/pressed/disabled. …
>
> CONFIGURACIÓN FINAL DE COMPONENTE · RETOMO: Variantes Primario/Secundario y normal, hover, foco, presionado y deshabilitado. … Limitaciones: …
