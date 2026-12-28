// Entrada de la librería @dgeli/retomo: lo que puede importar un proyecto que la instala.
// Cada componente exportada aquí tiene su ficha en docs/componentes/<Nombre>.md (npm run docs).
// Estilos: @dgeli/retomo/estilos.css (tokens, base y componentes) y @dgeli/retomo/fuentes.css;
// vite.lib.config.ts añade base.css al compilar, para que los .d.ts no importen CSS.

export { AcordeonInteractivo } from './componentes/Ayuda/AcordeonInteractivo/AcordeonInteractivo';
export type { AcordeonInteractivoProps } from './componentes/Ayuda/AcordeonInteractivo/AcordeonInteractivo';
export { Boton } from './componentes/Boton/RetomoSistema/RetomoSistema';
export type { BotonProps } from './componentes/Boton/RetomoSistema/RetomoSistema';
export { CasillaYEtiqueta } from './componentes/Paso/CasillaYEtiqueta/CasillaYEtiqueta';
export type { CasillaYEtiquetaProps } from './componentes/Paso/CasillaYEtiqueta/CasillaYEtiqueta';
export { Search } from './componentes/Search/CampoEstados/CampoEstados';
export type { SearchProps } from './componentes/Search/CampoEstados/CampoEstados';
export { Tarjeta } from './componentes/Tarjeta/Actividad/Actividad';
export type { TarjetaProps } from './componentes/Tarjeta/Actividad/Actividad';
