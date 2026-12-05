/// <reference types="vite/client" />
/// <reference types="msw/vite/client" />

// Imports CSS de paquets sans déclaration de types.
declare module '@gouvminint/vue-dsfr/styles'

interface ImportMetaEnv {
  /** « false » pour désactiver l'API simulée en développement. */
  readonly VITE_MOCKS?: string
}
