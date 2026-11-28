import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/** Serveur MSW pour Vitest (voir src/test-setup.ts). */
export const serveur = setupServer(...handlers)
