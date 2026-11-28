import { describe, it } from 'vitest'

/**
 * TODO 1 — Tester une vue isolée avec un faux contrat (outils : src/test-composant.ts)
 *
 *   const auth = creerAuthFactice(['admin'])
 *   auth.requete.mockResolvedValue([...])        // ce que « répond l'API », sans réseau
 *   afficherComposant(ValidationView, { auth })
 *
 * Vérifiez aussi l'appel : expect(auth.requete).toHaveBeenCalledWith('/api/demandes?statut=en_attente', expect.anything())
 * Pour une erreur, puis un succès : mockRejectedValueOnce(new ErreurApi(500, '…')).mockResolvedValueOnce([...])
 *
 * Un test qui passe ne suffit pas : cassez le code (par exemple, oubliez le statut dans ValidationView.vue)
 * et vérifiez que votre test échoue.
 */
describe('ValidationView (faux contrat)', () => {
  it.todo('demande les demandes en attente et les affiche')
  it.todo('indique qu’il n’y a rien à valider')
  it.todo('affiche l’erreur, puis recharge avec « Réessayer »')
})
