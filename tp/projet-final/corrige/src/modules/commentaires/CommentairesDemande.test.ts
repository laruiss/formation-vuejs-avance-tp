import { describe, it, expect, vi } from 'vitest'
import { screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherComposant, creerAuthFactice } from '@/test-composant'
import { ErreurApi } from '@/modules/commun'
import type { Commentaire } from './types'
import CommentairesDemande from './CommentairesDemande.vue'

const commentaire = (id: number, texte: string, auteurNom = 'Camille Martin'): Commentaire => ({
  id,
  demandeId: 1,
  auteurId: 1,
  auteurNom,
  texte,
  creeLe: '2026-11-13T10:00:00.000Z',
})

const champ = () => screen.getByLabelText(/Votre commentaire/)

describe('CommentairesDemande (faux contrat)', () => {
  it('liste les commentaires avec leur auteur et leur date', async () => {
    const auth = creerAuthFactice()
    auth.requete.mockResolvedValue([commentaire(1, 'Perdu au parking.'), commentaire(2, 'Passez à l’accueil.', 'Dominique Petit')])
    afficherComposant(CommentairesDemande, { auth, props: { demandeId: 1 } })

    const liste = await screen.findByRole('list')
    const elements = within(liste).getAllByRole('listitem')
    expect(elements).toHaveLength(2)
    expect(elements[1]).toHaveTextContent('Dominique Petit')
    expect(within(elements[0]!).getByText('13 novembre 2026 à 11:00')).toHaveAttribute('datetime', '2026-11-13T10:00:00.000Z')
    expect(auth.requete).toHaveBeenCalledWith('/api/demandes/1/commentaires', expect.anything())
  })

  it('indique qu’il n’y a pas encore de commentaire', async () => {
    const auth = creerAuthFactice()
    auth.requete.mockResolvedValue([])
    afficherComposant(CommentairesDemande, { auth, props: { demandeId: 1 } })

    expect(await screen.findByText('Aucun commentaire pour l’instant.')).toBeInTheDocument()
  })

  // #region ajout
  it('ajoute un commentaire, l’affiche, vide le champ et l’annonce', async () => {
    const utilisateur = userEvent.setup()
    const auth = creerAuthFactice()
    auth.requete.mockResolvedValueOnce([]).mockResolvedValueOnce(commentaire(3, 'Merci !'))
    afficherComposant(CommentairesDemande, { auth, props: { demandeId: 1 } })
    await screen.findByText('Aucun commentaire pour l’instant.')

    await utilisateur.type(champ(), '  Merci !  ')
    await utilisateur.click(screen.getByRole('button', { name: 'Ajouter le commentaire' }))

    expect(await screen.findByText('Merci !')).toBeInTheDocument()
    expect(auth.requete).toHaveBeenLastCalledWith('/api/demandes/1/commentaires', {
      method: 'POST',
      body: JSON.stringify({ texte: 'Merci !' }),
    })
    expect(champ()).toHaveValue('')
    expect(screen.getByRole('status')).toHaveTextContent('Votre commentaire a été ajouté.')
  })
  // #endregion ajout

  it('refuse un commentaire vide, sans appeler l’API', async () => {
    const utilisateur = userEvent.setup()
    const auth = creerAuthFactice()
    auth.requete.mockResolvedValue([])
    afficherComposant(CommentairesDemande, { auth, props: { demandeId: 1 } })
    await screen.findByText('Aucun commentaire pour l’instant.')

    await utilisateur.click(screen.getByRole('button', { name: 'Ajouter le commentaire' }))

    await vi.waitFor(() => expect(champ()).toHaveAttribute('aria-invalid', 'true'))
    expect(champ()).toHaveAccessibleDescription(expect.stringContaining('Écrivez votre commentaire.'))
    expect(auth.requete).toHaveBeenCalledTimes(1) // seulement le chargement de la liste
  })

  it('affiche le refus de l’API', async () => {
    const utilisateur = userEvent.setup()
    const auth = creerAuthFactice()
    auth.requete.mockResolvedValueOnce([]).mockRejectedValueOnce(new ErreurApi(403, 'Accès refusé.'))
    afficherComposant(CommentairesDemande, { auth, props: { demandeId: 1 } })
    await screen.findByText('Aucun commentaire pour l’instant.')

    await utilisateur.type(champ(), 'Bonjour')
    await utilisateur.click(screen.getByRole('button', { name: 'Ajouter le commentaire' }))

    const message = await screen.findByText('Accès refusé.')
    expect(message.closest('[role="alert"]')).not.toBeNull()
    expect(champ()).toHaveValue('Bonjour') // la saisie est conservée
  })
})
