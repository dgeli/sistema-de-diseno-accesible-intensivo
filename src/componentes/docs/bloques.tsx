// Bloques de documentación de las componentes. Pintan el contrato de accesibilidad
// (<Nombre>.a11y.json) para que la página MDX no pueda decir algo distinto del contrato.
// Reutilizan los estilos de Fundamentos (foundations.css): solo tokens.
import '../../foundations/foundations.css';
import './bloques.css';

export interface Contrato {
  figma: {
    fileKey: string;
    nodeId: string;
    nombre: string;
    /** null si la persona decidió seguir sin ficha; el motivo va en sinFicha. */
    ficha: { id: string; nombre: string } | null;
    sinFicha?: string | null;
    propiedades: Record<string, string>;
    variantes: string[];
  };
  apg: {
    patron: string | null;
    url?: string;
    ejemplos?: { nombre: string; url: string }[];
    consultado: string;
    actualizado?: string;
    sinPatron?: string | null;
    partes?: { parte: string; patron: string; url: string }[];
  };
  html: { elemento: string; estructura?: string };
  nombreAccesible: { origen: string; excluye?: string[] };
  teclado: { tecla: string; efecto: string; fuente?: string; historia: string }[];
  foco: string;
  atributos: { atributo: string; donde?: string; motivo: string; fuente?: string }[];
  wcag: { criterio: string; nombre?: string; como: string }[];
  noAplica: { punto: string; motivo: string }[];
  pruebasManuales: string[];
}

const urlFigma = (fileKey: string, nodeId: string) =>
  `https://www.figma.com/design/${fileKey}/Retomo?node-id=${nodeId.replace(':', '-')}`;

const fecha = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

/** Enlaces a la componente y su ficha en Figma, y al patrón de la APG. */
export function OrigenFigma({ contrato }: { contrato: Contrato }) {
  const { figma, apg } = contrato;
  return (
    <dl className="sb-unstyled fd cd-origen">
      <div>
        <dt>Componente en Figma</dt>
        <dd>
          <a href={urlFigma(figma.fileKey, figma.nodeId)}>{figma.nombre}</a>
        </dd>
      </div>
      <div>
        <dt>Ficha</dt>
        <dd>
          {figma.ficha ? (
            <a href={urlFigma(figma.fileKey, figma.ficha.id)}>{figma.ficha.nombre}</a>
          ) : (
            `Sin ficha. ${figma.sinFicha ?? ''}`.trim()
          )}
        </dd>
      </div>
      <div>
        <dt>Patrón APG</dt>
        <dd>
          {apg.patron && apg.url ? <a href={apg.url}>{apg.patron}</a> : 'Sin patrón propio'}
          {apg.ejemplos?.map((e) => (
            <span key={e.url}>
              {' · '}
              <a href={e.url}>{e.nombre}</a>
            </span>
          ))}
          {/* Sin patrón propio: el de cada parte, con su enlace. */}
          {!apg.patron &&
            apg.partes?.map((p) => (
              <span key={p.parte}>
                {' · '}
                {p.parte}: <a href={p.url}>{p.patron}</a>
              </span>
            ))}
        </dd>
      </div>
      <div>
        <dt>APG consultada</dt>
        <dd>
          {fecha(apg.consultado)}
          {apg.actualizado && ` (página actualizada el ${fecha(apg.actualizado)})`}
        </dd>
      </div>
    </dl>
  );
}

function Tabla({ caption, columnas, filas }: { caption: string; columnas: string[]; filas: string[][] }) {
  return (
    <div className="sb-unstyled fd fd-table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="fd-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columnas.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, i) => (
            <tr key={i}>
              <th scope="row">{fila[0]}</th>
              {fila.slice(1).map((celda, j) => (
                <td key={j}>{celda}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Teclas del contrato, con la historia que prueba cada una. */
export function TablaTeclado({ contrato }: { contrato: Contrato }) {
  return (
    <Tabla
      caption="Teclado y puntero. Cada fila se prueba en la historia indicada."
      columnas={['Tecla', 'Efecto', 'Fuente', 'Historia que lo prueba']}
      filas={contrato.teclado.map((t) => [t.tecla, t.efecto, t.fuente ?? '', t.historia])}
    />
  );
}

/** Elemento HTML, nombre accesible y atributos. */
export function TablaAtributos({ contrato }: { contrato: Contrato }) {
  const { html, nombreAccesible } = contrato;
  return (
    <>
      <ul className="sb-unstyled fd cd-lista">
        <li>
          <strong>Elemento:</strong> {html.elemento}
        </li>
        {html.estructura && (
          <li>
            <strong>Estructura:</strong> {html.estructura}
          </li>
        )}
        <li>
          <strong>Nombre accesible:</strong> {nombreAccesible.origen}
        </li>
        {nombreAccesible.excluye?.map((e) => (
          <li key={e}>
            <strong>No forma parte del nombre:</strong> {e}
          </li>
        ))}
        <li>
          <strong>Foco:</strong> {contrato.foco}
        </li>
      </ul>
      <Tabla
        caption="Roles, estados y atributos."
        columnas={['Atributo', 'Dónde', 'Para qué']}
        filas={contrato.atributos.map((a) => [a.atributo, a.donde ?? '', a.motivo])}
      />
    </>
  );
}

/** Criterios WCAG 2.2 que aplican y lo que se ha descartado a propósito. */
export function CriteriosWcag({ contrato }: { contrato: Contrato }) {
  return (
    <>
      <Tabla
        caption="Criterios WCAG 2.2 y cómo se cumplen."
        columnas={['Criterio', 'Nombre', 'Cómo se cumple']}
        filas={contrato.wcag.map((w) => [w.criterio, w.nombre ?? '', w.como])}
      />
      {contrato.noAplica.length > 0 && (
        <Tabla
          caption="Lo que no se aplica, y por qué."
          columnas={['Punto', 'Motivo']}
          filas={contrato.noAplica.map((n) => [n.punto, n.motivo])}
        />
      )}
    </>
  );
}

/** Pruebas que ninguna prueba automática sustituye. */
export function PruebasManuales({ contrato }: { contrato: Contrato }) {
  return (
    <div className="sb-unstyled fd">
      <p className="fd-note">
        Las historias prueban el teclado y pasan axe, pero no sustituyen estas pruebas manuales. Registra el
        navegador, el lector de pantalla y sus versiones.
      </p>
      <ul className="cd-lista">
        {contrato.pruebasManuales.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}
