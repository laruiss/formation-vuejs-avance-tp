import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { cleanup } from '@testing-library/vue'
import { serveur } from './mocks/node'
import { reinitialiserApiSimulee } from './mocks/db'

// jsdom n'implémente pas ResizeObserver, qu'utilise DsfrDataTable (VueDsfr 9) : une doublure qui ne fait rien.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Les tests utilisent exactement les mêmes handlers que le navigateur.
beforeAll(() => serveur.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup() // sans `globals: true`, Testing Library ne nettoie pas le DOM tout seul
  serveur.resetHandlers()
  reinitialiserApiSimulee()
  sessionStorage.clear() // jeton de rafraîchissement de l'authentification (jour 4)
})
afterAll(() => serveur.close())
