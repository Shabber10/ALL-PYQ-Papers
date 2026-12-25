import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Keep production UI free of raw stack traces
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            padding: '1.5rem',
            background: 'var(--bg-canvas, #f6f7f4)',
            color: 'var(--text-primary, #141a17)'
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              background: 'var(--bg-surface, #ffffff)',
              border: '1px solid var(--border-subtle, rgba(20, 26, 23, 0.1))',
              borderRadius: '12px',
              padding: '1.5rem',
              textAlign: 'center'
            }}
          >
            <h1 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>
              Something went wrong
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary, #4b5550)', marginBottom: '1rem' }}>
              We hit an unexpected issue loading this view. Please reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: 'var(--accent-cta, #c2410c)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '0.55rem 1.1rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
