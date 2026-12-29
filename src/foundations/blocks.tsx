// Bloques de documentación para las páginas de Fundamentos.
// Leen los tokens de src/tokens/tokens.ts y se pintan solo con tokens.
import type { CSSProperties, ReactNode } from 'react';
import {
  color,
  cssVar,
  cssVarRef,
  measures,
  resolveColor,
  semanticColor,
  typography,
  type FigmaScope,
} from '../tokens/tokens';
import { contrastRatio, formatRatio, wcagLevel } from './contrast';
import './foundations.css';

const SCOPE_LABEL: Record<FigmaScope, string> = {
  ALL_FILLS: 'Todos los rellenos',
  FRAME_FILL: 'Relleno de marco',
  SHAPE_FILL: 'Relleno de forma',
  TEXT_FILL: 'Texto',
  STROKE_COLOR: 'Borde',
  GAP: 'Separación (gap)',
  CORNER_RADIUS: 'Radio de esquina',
  WIDTH_HEIGHT: 'Ancho y alto',
  STROKE_FLOAT: 'Grosor de borde',
  EFFECT_FLOAT: 'Efectos (sombra, anillo)',
};

const scopeText = (scopes: FigmaScope[]) => scopes.map((s) => SCOPE_LABEL[s]).join(', ');

function Code({ children }: { children: ReactNode }) {
  return <code className="fd-code">{children}</code>;
}

/* ---------- Introducción ---------- */

export function Banner({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="sb-unstyled fd fd-banner">
      <h2>{title}</h2>
      {children && <div className="fd-banner-text">{children}</div>}
    </header>
  );
}

export interface Rule {
  title: string;
  text: string;
  /** Quién es responsable según Figma: Diseño, Desarrollo, QA. */
  owners?: string;
}

export function RuleGrid({ rules }: { rules: Rule[] }) {
  return (
    <div className="sb-unstyled fd fd-rules">
      {rules.map((rule) => (
        <section key={rule.title} className="fd-rule" aria-labelledby={`rule-${cssVar(rule.title)}`}>
          <h3 id={`rule-${cssVar(rule.title)}`}>{rule.title}</h3>
          <p>{rule.text}</p>
          {rule.owners && <span className="fd-owner">Responsables: {rule.owners}</span>}
        </section>
      ))}
    </div>
  );
}

/* ---------- Color · Paleta ---------- */

const FAMILY_LABEL: Record<string, string> = {
  brand: 'Marca (brand)',
  text: 'Texto (text)',
  surface: 'Superficies (surface)',
  border: 'Bordes (border)',
  separator: 'Separadores (separator)',
  status: 'Estados (status)',
};

export function ColorPalette({ family }: { family?: string }) {
  const families = family ? [family] : Object.keys(FAMILY_LABEL);
  const white = resolveColor('surface/white');
  const ink = resolveColor('text/primary');
  return (
    <div className="sb-unstyled fd">
      {families.map((fam) => {
        const tokens = color.filter((t) => t.name.split('/')[0] === fam);
        return (
          <section key={fam} className="fd-group" aria-labelledby={`fam-${fam}`}>
            <h3 id={`fam-${fam}`} className="fd-group-title">
              {FAMILY_LABEL[fam] ?? fam} · {tokens.length}
            </h3>
            <ul className="fd-grid">
              {tokens.map((tok) => {
                // Valores repetidos que en Figma NO están unidos por un alias.
                // Solo entre colores base: un alias ya hereda su valor a propósito.
                const same = tok.alias
                  ? []
                  : color.filter((o) => !o.alias && o.value === tok.value && o.name !== tok.name);
                const aliasedBy = color.filter((o) => o.alias === tok.name);
                const onWhite = contrastRatio(tok.value, white);
                const onInk = contrastRatio(tok.value, ink);
                return (
                  <li key={tok.name} className="fd-card">
                    <div className="fd-swatch" style={{ background: cssVarRef(tok.name) }} aria-hidden="true" />
                    <div className="fd-card-body">
                      <strong className="fd-card-title">{tok.name}</strong>
                      <span>
                        CSS: <Code>--{cssVar(tok.name)}</Code>
                      </span>
                      <span>
                        Valor: <Code>{tok.value}</Code>
                      </span>
                      {tok.alias && (
                        <span>
                          Alias de: <strong>{tok.alias}</strong>
                        </span>
                      )}
                      {aliasedBy.length > 0 && (
                        <span className="fd-muted">Base de los alias: {aliasedBy.map((o) => o.name).join(', ')}</span>
                      )}
                      <span className="fd-muted">Uso en Figma: {scopeText(tok.scopes)}</span>
                      <dl className="fd-contrast">
                        <div>
                          <dt>Sobre surface/white</dt>
                          <dd>
                            {formatRatio(onWhite)} · {wcagLevel(onWhite)}
                          </dd>
                        </div>
                        <div>
                          <dt>Con text/primary</dt>
                          <dd>
                            {formatRatio(onInk)} · {wcagLevel(onInk)}
                          </dd>
                        </div>
                      </dl>
                      {same.length > 0 && (
                        <p className="fd-note">Mismo valor que: {same.map((o) => o.name).join(', ')}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ---------- Color · Roles ---------- */

const ROLE_USE: Record<string, string> = {
  'semantic/color/action-default': 'Acciones principales en reposo: fondo de botón primario, enlaces.',
  'semantic/color/action-hover': 'Acciones principales al pasar el puntero o al presionar.',
  'semantic/color/body-text': 'Texto principal de párrafos y títulos.',
  'semantic/color/subtle-text': 'Texto secundario: ayudas, metadatos, descripciones.',
  'semantic/color/surface': 'Fondo general de páginas, tarjetas y controles.',
  'semantic/color/border-control': 'Borde de controles interactivos (campos, casillas, filtros).',
  'semantic/color/focus': 'Indicador de foco visible del teclado.',
  'semantic/color/info-surface': 'Fondo de bloques informativos y de ayuda.',
  'semantic/color/action-subtle': 'Fondo suave de los botones: secundario al pasar el puntero y primario deshabilitado.',
  'semantic/color/subtle-surface': 'Fondo suave de los controles al pasar el puntero, al presionar o deshabilitados.',
  'semantic/color/subtle-border': 'Borde suave: controles deshabilitados y contenedores.',
};

export function RoleTable() {
  const white = resolveColor('surface/white');
  return (
    <div className="sb-unstyled fd fd-table-wrap" role="region" aria-label="Tabla de roles de color" tabIndex={0}>
      <table className="fd-table">
      <caption>
        Roles semánticos de «Retomo / Color». Cada rol es un alias de un color base: en el código se usa el rol,
        no el color base, cuando existe un rol para esa función.
      </caption>
      <thead>
        <tr>
          <th scope="col">Muestra</th>
          <th scope="col">Rol (Figma) y variable CSS</th>
          <th scope="col">Apunta a</th>
          <th scope="col">Contraste sobre surface/white</th>
          <th scope="col">Uso propuesto (no está en Figma)</th>
        </tr>
      </thead>
      <tbody>
        {semanticColor.map((role) => {
          const ratio = contrastRatio(resolveColor(role.name), white);
          return (
            <tr key={role.name}>
              <td>
                <span className="fd-chip" style={{ background: cssVarRef(role.name) }} aria-hidden="true" />
              </td>
              <th scope="row">
                {role.name}
                <br />
                <Code>--{cssVar(role.name)}</Code>
              </th>
              <td>
                {role.alias} <Code>{resolveColor(role.name)}</Code>
              </td>
              <td>
                {formatRatio(ratio)} · {wcagLevel(ratio)}
              </td>
              <td>{ROLE_USE[role.name]}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
    </div>
  );
}

/* ---------- Tipografía ---------- */

export function TypeScale({ sample = 'Retoma tus actividades paso a paso' }: { sample?: string }) {
  return (
    <div className="sb-unstyled fd fd-table-wrap" role="region" aria-label="Tabla de estilos de texto" tabIndex={0}>
      <table className="fd-table">
      <caption>
        Estilos de texto de Figma. Familia Inter, salvo Retomo / Code (IBM Plex Mono). «Auto» significa que Figma calcula el interlineado; en CSS es{' '}
        <Code>normal</Code>.
      </caption>
      <thead>
        <tr>
          <th scope="col">Estilo (Figma)</th>
          <th scope="col">Muestra</th>
          <th scope="col">Tamaño / interlineado / peso</th>
        </tr>
      </thead>
      <tbody>
        {typography.map((style) => {
          const v = cssVar(style.name);
          const css: CSSProperties = {
            fontFamily: `var(--${v}-font-family)`,
            fontWeight: `var(--${v}-font-weight)` as CSSProperties['fontWeight'],
            fontSize: `var(--${v}-font-size)`,
            lineHeight: `var(--${v}-line-height)`,
          };
          return (
            <tr key={style.name}>
              <th scope="row">
                {style.name}
                <br />
                <Code>--{v}-*</Code>
              </th>
              <td>
                <p className="fd-specimen" style={css}>
                  {sample}
                </p>
              </td>
              <td>
                {style.fontSize} px / {style.lineHeight === null ? 'Auto' : `${style.lineHeight} px`} /{' '}
                {style.fontStyle} ({style.fontWeight})
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
    </div>
  );
}

/* ---------- Medidas ---------- */

type MeasureGroup = 'space' | 'radius' | 'size' | 'grosor';

const GRUPOS: Record<MeasureGroup, string[]> = { space: ['space/'], radius: ['radius/'], size: ['size/'], grosor: ['border/', 'focus/'] };

const sortedMeasures = (group: MeasureGroup) =>
  measures.filter((t) => GRUPOS[group].some((p) => t.name.startsWith(p))).sort((a, b) => a.value - b.value);

export function MeasureTable({ group }: { group: MeasureGroup }) {
  const tokens = sortedMeasures(group);
  const caption = {
    space: 'Espaciados (space/*), de menor a mayor. La barra muestra el valor a escala ×4.',
    radius: 'Radios de esquina (radius/*), de menor a mayor.',
    size: 'Tamaños de controles y superficies de interacción (size/*).',
    grosor: 'Grosores de borde (border/width-*) y del anillo de foco (focus/ring-width), y separación entre el control y el anillo (focus/control-offset).',
  }[group];
  return (
    <div className="sb-unstyled fd fd-table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="fd-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Token (Figma)</th>
          <th scope="col">Valor</th>
          <th scope="col">Muestra</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((tok) => (
          <tr key={tok.name}>
            <th scope="row">
              {tok.name}
              <br />
              <Code>--{cssVar(tok.name)}</Code>
            </th>
            <td>{tok.value} px</td>
            <td>
              {group === 'space' && (
                <span className="fd-bar" style={{ width: `calc(${cssVarRef(tok.name)} * 4)` }} aria-hidden="true" />
              )}
              {group === 'radius' && (
                <span className="fd-radius" style={{ borderRadius: cssVarRef(tok.name) }} aria-hidden="true" />
              )}
              {group === 'grosor' && (
                <span className="fd-stroke" style={{ borderBlockStartWidth: cssVarRef(tok.name) }} aria-hidden="true" />
              )}
              {group === 'size' && (
                <span
                  className="fd-size"
                  style={{ width: cssVarRef(tok.name), height: cssVarRef(tok.name) }}
                  aria-hidden="true"
                >
                  {tok.value}
                </span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
