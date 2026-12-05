import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { cleanup } from '@testing-library/vue'
import { serveur } from './mocks/node'
import { reinitialiserApiSimulee } from './mocks/db'

// Les tests utilisent exactement les mêmes handlers que le navigateur.
beforeAll(() => serveur.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup() // sans `globals: true`, Testing Library ne nettoie pas le DOM tout seul
  serveur.resetHandlers()
  reinitialiserApiSimulee()
})
afterAll(() => serveur.close())
