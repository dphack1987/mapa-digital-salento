import { Component, type ErrorInfo, type ReactNode } from 'react'
import { isChunkLoadError, reloadFresh } from '../utils/chunkRecovery'
import translationService from '../services/translationService'

const tr = (key: string, fallback?: string): string => translationService.translate(key, fallback)

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Error desconocido' }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Error capturado:', error, errorInfo.componentStack)
    // Chunk viejo tras un deploy: recargar con HTML fresco en vez de morir aquí.
    if (isChunkLoadError(error)) {
      reloadFresh()
    }
  }

  handleReset = () => {
    // Recarga dura: re-ejecuta imports dinámicos contra el build actual.
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="error-boundary"
          style={{ padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif' }}
        >
          <h2>{tr('error.title', 'Algo salió mal')}</h2>
          <p>{this.state.message}</p>
          <button type="button" onClick={this.handleReset}>
            Reintentar
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
