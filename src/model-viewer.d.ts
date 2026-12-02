import type { DetailedHTMLProps, HTMLAttributes } from 'react'

type ModelViewerAttributes = Omit<DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
  src?: string
  alt?: string
  exposure?: string
  ref?: unknown
  [attribute: `${string}-${string}`]: string | undefined
}

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerAttributes
    }
  }
}
