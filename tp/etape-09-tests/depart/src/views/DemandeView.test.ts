import { describe, it, expect, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/vue'
import { afficherPage } from '@/test-application'

describe('Détail d’une demande', () => {
  beforeEach(() => localStorage.clear())

  it('affiche la demande, son statut et un lien de retour', async () => {
    await afficherPage('/demandes/1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Badge perdu' })).toBeInTheDocument()
    expect(screen.getByText('En attente').closest('.fr-badge')).toHaveClass('fr-badge--info')
    expect(screen.getByText('Accès et habilitations')).toBeInTheDocument()
    expect(screen.getByText('Badge d’accès au bâtiment perdu le 12 novembre.')).toBeInTheDocument()
    // #region fil-ariane
    const filAriane = screen.getByRole('navigation', { name: 'vous êtes ici :' })
    expect(within(filAriane).getByRole('link', { name: 'Mes demandes' })).toHaveAttribute('href', '/demandes')
    expect(within(filAriane).getByText('Badge perdu')).toHaveAttribute('aria-current', 'page')
    // #endregion fil-ariane
    expect(document.title).toBe('Détail d’une demande – Gestion de demandes')
  })

  it('dessine ses icônes sans réseau, et les masque aux lecteurs d’écran', async () => {
    await afficherPage('/demandes/1')
    await screen.findByRole('heading', { level: 1, name: 'Badge perdu' })
    const icone = screen.getByText('Catégorie').querySelector('svg')
    // Sans la collection locale, le SVG reste vide en attendant un téléchargement (bloqué sur les postes du ministère).
    expect(icone?.querySelector('path')).not.toBeNull()
    expect(icone).toHaveAttribute('aria-hidden', 'true')
  })

  it('signale une demande introuvable', async () => {
    await afficherPage('/demandes/999')
    expect(await screen.findByRole('heading', { level: 1, name: 'Demande introuvable' })).toBeInTheDocument()
    expect(screen.getByText('Cette demande n’existe pas ou a été supprimée.')).toBeInTheDocument()
  })

  it('refuse la demande d’un autre agent', async () => {
    await afficherPage('/demandes/3')
    expect(await screen.findByRole('heading', { level: 1, name: 'Accès refusé' })).toBeInTheDocument()
    expect(screen.getByText('Cette demande a été créée par un autre agent.')).toBeInTheDocument()
  })

  it('n’accepte que des identifiants numériques', async () => {
    await afficherPage('/demandes/abc')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
  })
})
