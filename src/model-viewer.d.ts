import type React from 'react'

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string
          'ios-src'?: string
          alt?: string
          ar?: boolean | string
          'ar-modes'?: string
          'ar-placement'?: string
          'ar-scale'?: string
          'camera-controls'?: boolean | string
          'auto-rotate'?: boolean | string
          'rotation-per-second'?: string
          'camera-orbit'?: string
          'min-camera-orbit'?: string
          'max-camera-orbit'?: string
          exposure?: string
          'shadow-intensity'?: string
          loading?: string
          reveal?: string
        },
        HTMLElement
      >
    }
  }
}

export {}
