import { authHandlers } from './auth.handlers'
import { demandesHandlers } from './demandes.handlers'

// Un seul jeu de handlers, utilisé par le navigateur (browser.ts) et par les tests (node.ts).
export const handlers = [...authHandlers, ...demandesHandlers]
