import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherComposant, creerAuthFactice } from '@/test-composant'
import { ErreurApi } from '@/modules/commun'
import { useAnnoncesStore } from '@/modules/annonces'
import InscriptionView from './InscriptionView.vue'

const champ = (libelle: RegExp) => screen.getByLabelText(libelle)

// TODO 2 (corrigé) : des interactions comme un utilisateur (user-event), et des vi.fn() vérifiés.
describe('InscriptionView (interactions)', () => {
  it('signale une adresse mal formée en quittant le champ', async () => {
    const utilisateur = userEvent.setup()
    afficherComposant(InscriptionView, { auth: creerAuthFactice() })

    await utilisateur.type(champ(/Adresse électronique/), 'alex.durand')
    expect(champ(/Adresse électronique/)).not.toHaveAttribute('aria-invalid', 'true') // pas pendant la saisie
    await utilisateur.tab()

    expect(champ(/Adresse électronique/)).toHaveAttribute('aria-invalid', 'true')
    expect(champ(/Adresse électronique/)).toHaveAccessibleDescription(expect.stringContaining('nom@domaine.fr'))
  })

  it('n’envoie pas un formulaire incomplet', async () => {
    const utilisateur = userEvent.setup()
    const auth = creerAuthFactice()
    afficherComposant(InscriptionView, { auth })

    await utilisateur.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    expect(await screen.findByText('Le nom est obligatoire.')).toBeInTheDocument()
    expect(auth.inscription).not.toHaveBeenCalled()
  })

  // #region inscription-reussie
  it('crée le compte, va à l’accueil et annonce le succès', async () => {
    const utilisateur = userEvent.setup()
    const auth = creerAuthFactice()
    const { router } = afficherComposant(InscriptionView, { auth })

    await utilisateur.type(champ(/Nom et prénom/), 'Alex Durand')
    await utilisateur.type(champ(/Adresse électronique/), 'alex.durand@interieur.gouv.fr')
    await utilisateur.type(champ(/Mot de passe/), 'motdepasse')
    await utilisateur.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('accueil'))
    expect(auth.inscription).toHaveBeenCalledWith('Alex Durand', 'alex.durand@interieur.gouv.fr', 'motdepasse')
    expect(useAnnoncesStore().annonce?.message).toBe('Votre compte a été créé.')
  })
  // #endregion inscription-reussie

  it('affiche le refus de l’API', async () => {
    const utilisateur = userEvent.setup()
    const auth = creerAuthFactice()
    auth.inscription.mockRejectedValueOnce(new ErreurApi(409, 'Un compte existe déjà avec cette adresse.'))
    afficherComposant(InscriptionView, { auth })

    await utilisateur.type(champ(/Nom et prénom/), 'Camille Martin')
    await utilisateur.type(champ(/Adresse électronique/), 'agent@interieur.gouv.fr')
    await utilisateur.type(champ(/Mot de passe/), 'motdepasse')
    await utilisateur.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    const message = await screen.findByText('Un compte existe déjà avec cette adresse.')
    expect(message.closest('[role="alert"]')).not.toBeNull()
  })
})
