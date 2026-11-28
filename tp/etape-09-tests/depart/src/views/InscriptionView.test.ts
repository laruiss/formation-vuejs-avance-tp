import { describe, it } from 'vitest'

/**
 * TODO 2 — Tester des interactions comme un utilisateur
 *
 *   const utilisateur = userEvent.setup()
 *   afficherComposant(InscriptionView, { auth })
 *   await utilisateur.type(screen.getByLabelText(/Adresse électronique/), 'alex.durand')
 *   await utilisateur.tab()                       // quitter le champ : validation au premier blur
 *
 * Pour un champ en erreur : aria-invalid="true" et toHaveAccessibleDescription(…).
 * Pour l'envoi : expect(auth.inscription).toHaveBeenCalledWith(nom, email, motDePasse), puis la route
 * (router.currentRoute.value.name, renvoyé par afficherComposant) et l'annonce (useAnnoncesStore()).
 * La navigation est asynchrone : vi.waitFor(() => expect(…)).
 * Refus de l'API : auth.inscription.mockRejectedValueOnce(new ErreurApi(409, '…')).
 */
describe('InscriptionView (interactions)', () => {
  it.todo('signale une adresse mal formée en quittant le champ')
  it.todo('n’envoie pas un formulaire incomplet')
  it.todo('crée le compte, va à l’accueil et annonce le succès')
  it.todo('affiche le refus de l’API')
})
