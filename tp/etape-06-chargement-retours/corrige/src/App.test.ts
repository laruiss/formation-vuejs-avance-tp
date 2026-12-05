import { describe, it, expect, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/vue'
import { afficherPage } from './test-application'

describe('Application', () => {
  beforeEach(() => localStorage.clear())

  it('affiche les demandes de l’agent connecté dans un tableau DSFR', async () => {
    await afficherPage('/demandes')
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

  // #region structure
  it.each(['/', '/demandes', '/demandes/1', '/nimporte/quoi'])(
    '%s : en-tête, menu principal, contenu et pied de page',
    async (chemin) => {
      await afficherPage(chemin)
      expect(screen.getByRole('banner')).toBeInTheDocument() // <header>
      expect(screen.getByRole('navigation', { name: 'Menu principal' })).toBeInTheDocument()
      expect(screen.getByRole('main')).toHaveAttribute('id', 'contenu')
      expect(screen.getByRole('contentinfo')).toBeInTheDocument() // <footer>
    },
  )

  it('propose des liens d’évitement vers des cibles qui existent', async () => {
    await afficherPage('/')
    for (const lien of ['Contenu', 'Menu', 'Pied de page']) {
      const cible = screen.getByRole('link', { name: lien }).getAttribute('href')!.slice(1)
      expect(document.getElementById(cible)).not.toBeNull()
    }
  })
  // #endregion structure

  it('accueille l’agent avec des tuiles vers ses demandes', async () => {
    await afficherPage('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Bonjour Camille Martin' })).toBeInTheDocument()
    // Une tuile = un titre (h2) qui contient le lien, puis une description.
    const tuile = screen.getByRole('heading', { level: 2, name: 'Mes demandes' })
    expect(within(tuile).getByRole('link')).toHaveAttribute('href', '/demandes')
    expect(await screen.findByText('2 demande(s), dont 1 en attente')).toBeInTheDocument()
    const derniere = await screen.findByRole('heading', { level: 2, name: 'Badge perdu' })
    expect(within(derniere).getByRole('link')).toHaveAttribute('href', '/demandes/1')
  })

  it('affiche la page introuvable pour une URL inconnue', async () => {
    await afficherPage('/nimporte/quoi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
  })
})
