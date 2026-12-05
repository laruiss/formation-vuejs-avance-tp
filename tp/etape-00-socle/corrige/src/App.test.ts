import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from './App.vue'
import { routes } from './router'

async function afficherPage(chemin: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(chemin)
  await router.isReady()
  render(App, { global: { plugins: [createPinia(), router] } })
}

describe('Socle', () => {
  it('affiche l’accueil', async () => {
    await afficherPage('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Gestion de demandes' })).toBeInTheDocument()
  })

  it('affiche la page introuvable pour une URL inconnue', async () => {
    await afficherPage('/nimporte/quoi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
  })
})
