import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherComposant, creerAuthFactice } from '@/test-composant'
import { ErreurApi } from '@/modules/commun'
import type { Demande } from '@/modules/demandes'
import ValidationView from './ValidationView.vue'

const BADGE: Demande = {
  id: 1,
  titre: 'Badge perdu',
  description: '',
  categorie: 'acces',
  statut: 'en_attente',
  demandeurId: 1,
  creeeLe: '2026-11-13T09:30:00.000Z',
}

// TODO 1 (corrigé) : une vue isolée, avec un faux contrat. Aucun appel réseau : `requete` est un vi.fn().
describe('ValidationView (faux contrat)', () => {
  // #region requete-factice
  it('demande les demandes en attente et les affiche', async () => {
    const auth = creerAuthFactice(['admin'])
    auth.requete.mockResolvedValue([BADGE])
    afficherComposant(ValidationView, { auth })

    const tableau = await screen.findByRole('table', { name: '1 demande(s) en attente' })
    expect(within(tableau).getByRole('link', { name: 'Badge perdu' })).toHaveAttribute('href', '/demandes/1')
    expect(auth.requete).toHaveBeenCalledWith('/api/demandes?statut=en_attente', expect.anything())
  })
  // #endregion requete-factice

  it('indique qu’il n’y a rien à valider', async () => {
    const auth = creerAuthFactice(['admin'])
    auth.requete.mockResolvedValue([])
    afficherComposant(ValidationView, { auth })

    expect(await screen.findByText('Aucune demande en attente.')).toBeInTheDocument()
  })

  // #region erreur-puis-succes
  it('affiche l’erreur, puis recharge avec « Réessayer »', async () => {
    const utilisateur = userEvent.setup()
    const auth = creerAuthFactice(['admin'])
    auth.requete
      .mockRejectedValueOnce(new ErreurApi(500, 'Erreur serveur simulée.'))
      .mockResolvedValueOnce([BADGE])
    afficherComposant(ValidationView, { auth })

    expect(await screen.findByText('Erreur serveur simulée.')).toBeInTheDocument()
    await utilisateur.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('table', { name: '1 demande(s) en attente' })).toBeInTheDocument()
    expect(auth.requete).toHaveBeenCalledTimes(2)
  })
  // #endregion erreur-puis-succes
})
