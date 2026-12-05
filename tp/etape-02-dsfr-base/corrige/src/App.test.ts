import { describe, it, expect, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/vue'
import { afficherPage } from './test-application'

describe('Application', () => {
  beforeEach(() => localStorage.clear())

  it('affiche les demandes de l’agent connecté dans un tableau DSFR', async () => {
    await afficherPage('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Mes demandes' })).toBeInTheDocument()
    expect(await screen.findByText(/Connecté en tant que Camille Martin/)).toBeInTheDocument()

    // #region a11y
    // Le nom accessible du tableau est sa légende (<caption>).
    const tableau = await screen.findByRole('table', { name: '2 demande(s), dont 1 en attente' })
    expect(within(tableau).getAllByRole('columnheader').map((th) => th.textContent?.trim())).toEqual([
      'Titre',
      'Catégorie',
      'Statut',
      'Créée le',
    ])
    expect(within(tableau).getByRole('link', { name: 'Badge perdu' })).toHaveAttribute('href', '/demandes/1')
    expect(within(tableau).getByText('En attente').closest('.fr-badge')).toHaveClass('fr-badge', 'fr-badge--info')
    expect(within(tableau).getByText('13 novembre 2026')).toBeInTheDocument()
    // #endregion a11y
  })

  it('affiche la page introuvable pour une URL inconnue', async () => {
    await afficherPage('/nimporte/quoi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
  })
})
