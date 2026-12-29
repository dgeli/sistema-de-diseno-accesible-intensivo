// Pestaña «Lector de pantalla» de Storybook, junto a Interactions y Accessibility.
// Muestra lo que anunciaría un lector de pantalla en la historia abierta:
//   1. «Prueba»: los pasos del play que usan iniciarLector() (lector-pantalla/lector.ts).
//   2. «Lectura completa»: el recorrido automático en modo exploración, en todas las historias.
import React, { useState } from 'react';
import { AddonPanel, Badge, Button } from 'storybook/internal/components';
import { addons, types, useChannel, useStorybookState } from 'storybook/manager-api';
import { styled, themes } from 'storybook/theming';
import logoRetomo from './logo-retomo.svg';
import { ADDON_ID, EVENTO_REGISTRO, PANEL_ID, type PasoLector, type RegistroLector } from './lector-pantalla/constantes';

type Registros = Record<string, { prueba: PasoLector[]; lectura: PasoLector[] }>;

const Contenedor = styled.div(({ theme }) => ({
  padding: theme.layoutMargin,
  fontSize: theme.typography.size.s2,
  lineHeight: theme.typography.size.m1 / theme.typography.size.s2,
  color: theme.color.defaultText,
}));

const Titulo = styled.h2(({ theme }) => ({
  fontSize: theme.typography.size.s3,
  fontWeight: theme.typography.weight.bold,
  margin: 0,
  marginBlock: theme.layoutMargin,
  display: 'flex',
  alignItems: 'center',
  gap: theme.layoutMargin,
}));

const Nota = styled.p(({ theme }) => ({ color: theme.textMutedColor, margin: 0 }));

const Pasos = styled.ol(({ theme }) => ({
  margin: 0,
  paddingInlineStart: theme.layoutMargin * 2,
  '& > li + li': { marginBlockStart: theme.layoutMargin },
}));

const Accion = styled.span(({ theme }) => ({ fontWeight: theme.typography.weight.bold }));

const Frase = styled.code(({ theme }) => ({
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s2,
  display: 'block',
  paddingInlineStart: theme.layoutMargin,
  borderInlineStart: `${theme.appBorderRadius / 2}px solid ${theme.color.secondary}`,
  marginBlockStart: theme.layoutMargin / 2,
}));

const Silencio = styled.span(({ theme }) => ({ color: theme.textMutedColor, fontStyle: 'italic' }));

/** Lee las frases con la voz del sistema, para oírlas además de leerlas. */
function escuchar(frases: string[]) {
  speechSynthesis.cancel();
  for (const frase of frases) speechSynthesis.speak(new SpeechSynthesisUtterance(frase));
}

function ListaPasos({ pasos }: { pasos: PasoLector[] }) {
  return (
    <Pasos>
      {pasos.map((paso, i) => (
        <li key={i}>
          <Accion>{paso.accion}</Accion>
          {paso.frases.length ? (
            paso.frases.map((frase, j) => <Frase key={j}>{frase}</Frase>)
          ) : (
            <Frase as="span">
              <Silencio>No anuncia nada</Silencio>
            </Frase>
          )}
        </li>
      ))}
    </Pasos>
  );
}

function PanelLector() {
  const { storyId } = useStorybookState();
  const [registros, setRegistros] = useState<Registros>({});

  useChannel({
    [EVENTO_REGISTRO]: (registro: RegistroLector) =>
      setRegistros((anteriores) => {
        const actual = anteriores[registro.storyId] ?? { prueba: [], lectura: [] };
        return { ...anteriores, [registro.storyId]: { ...actual, [registro.tipo]: registro.pasos } };
      }),
  });

  const { prueba = [], lectura = [] } = registros[storyId] ?? {};
  const frasesLectura = lectura.flatMap((p) => p.frases);

  return (
    <Contenedor>
      <Nota>
        Lo que anunciaría un lector de pantalla, simulado con el lector virtual de Guidepup. Los roles y estados
        salen en inglés («button», «not expanded»): NVDA y VoiceOver en español dicen «botón», «contraído». No
        sustituye a las pruebas manuales con lectores reales.
      </Nota>

      <section aria-labelledby="lector-prueba">
        <Titulo id="lector-prueba">
          Prueba de la historia <Badge status={prueba.length ? 'positive' : 'neutral'}>{prueba.length} pasos</Badge>
        </Titulo>
        {prueba.length ? (
          <ListaPasos pasos={prueba} />
        ) : (
          <Nota>
            Esta historia no tiene pasos de lector de pantalla. Las pruebas están en las historias «Lector de
            pantalla» de cada componente.
          </Nota>
        )}
      </section>

      <section aria-labelledby="lector-lectura">
        <Titulo id="lector-lectura">
          Lectura completa
          {frasesLectura.length > 0 && (
            <Button size="small" variant="outline" onClick={() => escuchar(frasesLectura)}>
              Escuchar
            </Button>
          )}
        </Titulo>
        <Nota>Todo lo que se lee al recorrer la historia con Flecha abajo, al terminar su prueba.</Nota>
        {frasesLectura.length ? (
          <Pasos>
            {frasesLectura.map((frase, i) => (
              <li key={i}>
                <Frase>{frase}</Frase>
              </li>
            ))}
          </Pasos>
        ) : (
          <Nota>Esperando a que termine la historia…</Nota>
        )}
      </section>
    </Contenedor>
  );
}

// Logo de Retomo en el menú: enlaza a la introducción. El resto del tema es el de Storybook, claro u oscuro según el sistema.
addons.setConfig({
  theme: {
    ...themes.normal,
    brandTitle: 'Retomo · Sistema de diseño',
    brandImage: logoRetomo,
    brandUrl: './',
    brandTarget: '_self',
  },
});

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Lector de pantalla',
    render: ({ active }) => (
      <AddonPanel active={!!active}>
        <PanelLector />
      </AddonPanel>
    ),
  });
});
