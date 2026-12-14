# La página de documentación (`<Nombre>.mdx`)

Es la ficha de Figma llevada a Storybook: mismo orden (Diseño → Desarrollo → QA), mismo tono y mismo aspecto que las páginas de Fundamentos. Las tablas de accesibilidad **no se copian a mano**: salen del contrato con los bloques de `src/componentes/docs/bloques.tsx`. Así la documentación no puede decir algo distinto del contrato.

## Bloques

| Bloque | Origen | Qué muestra |
| --- | --- | --- |
| `Banner` | `src/foundations/blocks.tsx` | Cabecera con el nombre de Figma y una frase de resumen |
| `RuleGrid` | `src/foundations/blocks.tsx` | Tarjetas de reglas por rol (Diseño, Desarrollo, QA) |
| `OrigenFigma` | `src/componentes/docs/bloques.tsx` | Enlaces a la componente y a su ficha en Figma, y al patrón y los ejemplos de la APG, con la fecha de consulta |
| `TablaTeclado` | ídem | `teclado` del contrato: tecla, efecto, fuente y la historia que lo prueba |
| `TablaAtributos` | ídem | `html`, `nombreAccesible` y `atributos` |
| `CriteriosWcag` | ídem | `wcag` y `noAplica` |
| `PruebasManuales` | ídem | `pruebasManuales`, como lista de comprobación |

`bloques.tsx` se crea con la primera componente y lo reutilizan las demás. Si hace falta un bloque nuevo, se añade ahí, con su historia en `bloques.stories.tsx`.

## Estructura

```mdx
import { Meta, Canvas, Controls, Stories } from '@storybook/addon-docs/blocks';
import { Banner, RuleGrid } from '../../../foundations/blocks';
import { OrigenFigma, TablaTeclado, TablaAtributos, CriteriosWcag, PruebasManuales } from '../../docs/bloques';
import * as Historias from './CasillaYEtiqueta.stories';
import contrato from './CasillaYEtiqueta.a11y.json';

<Meta of={Historias} />

<Banner title="Paso / Casilla y etiqueta">Una frase: qué es y dónde aparece en Retomo.</Banner>

<OrigenFigma contrato={contrato} />

## Cuándo usarlo
## Cuándo no usarlo
## Anatomía            ← <Canvas of={Historias.Marcado} /> y una lista con cada parte
## Variantes           ← un <Canvas> por variante de Figma, con su nombre, o <Stories />
## Propiedades         ← <Controls /> y una tabla de la propiedad de Figma a la prop de código
## Accesibilidad
### Patrón             ← patrón APG y por qué; HTML nativo elegido
### Teclado            ← <TablaTeclado contrato={contrato} />
### Semántica          ← <TablaAtributos contrato={contrato} />
### Criterios WCAG 2.2 ← <CriteriosWcag contrato={contrato} />
### Pruebas manuales pendientes ← <PruebasManuales contrato={contrato} />
## Uso en código       ← un ejemplo corto en un bloque de código
```

`auditar` exige los encabezados `## Cuándo usarlo`, `## Variantes`, `## Accesibilidad`, `### Teclado`, `### Pruebas manuales pendientes`, y que la página use `<Meta of=` y los bloques `TablaTeclado` y `PruebasManuales`.

## Cuidado visual

- Usa solo los bloques y los estilos de Fundamentos y `bloques.tsx`. No pongas estilos en línea en la página.
- Párrafos cortos y listas. Los textos de «Cuándo usarlo», «Cuándo no usarlo» y «Anatomía» se toman de la ficha de Figma, adaptados (las instancias de Figma pasan a ser historias).
- Cada variante muestra su nombre de Figma encima del ejemplo.
- La página debe pasar axe: encabezados en orden y tablas con encabezados de columna.
