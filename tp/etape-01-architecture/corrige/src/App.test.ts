import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from './App.vue'
import { routes } from './router'
import { CLE_AUTH, creerAuthProvisoire } from './modules/auth'
import { persistance } from './plugins/persistance'

async function afficherPage(chemin: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(chemin)
  await router.isReady()
  const pinia = createPinia()
  pinia.use(persistance)
  render(App, {
    global: {
      plugins: [pinia, router],
      provide: { [CLE_AUTH as symbol]: creerAuthProvisoire() },
    },
  })
}

describe('Application', () => {
  beforeEach(() => localStorage.clear())

  it('affiche les demandes de l’agent connecté automatiquement', async () => {
    await afficherPage('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Mes demandes' })).toBeInTheDocument()
    expect(await screen.findByText('Badge perdu')).toBeInTheDocument()
    expect(screen.getByText(/Connecté en tant que Camille Martin/)).toBeInTheDocument()
  })

  it('affiche la page introuvable pour une URL inconnue', async () => {
    await afficherPage('/nimporte/quoi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
  })
})
