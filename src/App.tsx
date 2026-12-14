// Aplicación mínima. Los componentes y su documentación viven en Storybook (`npm run storybook`).
function App() {
  return (
    <main
      style={{
        padding: 'var(--space-32)',
        display: 'grid',
        gap: 'var(--space-16)',
      }}
    >
      <h1
        style={{
          margin: 0,
          fontSize: 'var(--retomo-h1-font-size)',
          fontWeight: 'var(--retomo-h1-font-weight)',
          lineHeight: 'var(--retomo-h1-line-height)',
          color: 'var(--brand-violet)',
        }}
      >
        Retomo · Sistema de diseño
      </h1>
      <p style={{ margin: 0 }}>
        La documentación del sistema está en Storybook: ejecuta <code>npm run storybook</code>.
      </p>
    </main>
  )
}

export default App
