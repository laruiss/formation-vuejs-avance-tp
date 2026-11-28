/// <reference types="vite/client" />
/// <reference types="msw/vite/client" />

// Imports CSS de paquets sans déclaration de types.
declare module '@gouvminint/vue-dsfr/styles'

interface ImportMetaEnv {
  /**
   * API simulée (MSW). En développement : active, sauf « false ».
   * En production : inactive, sauf « true » (build de démonstration : npm run build:demo, fichier .env.demo).
   */
  readonly VITE_MOCKS?: string
}
