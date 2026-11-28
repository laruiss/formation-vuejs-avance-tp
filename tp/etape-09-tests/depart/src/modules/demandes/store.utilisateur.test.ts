import { describe, it } from 'vitest'

/**
 * TODO 3 — Tester un store qui dépend du contrat, sans API
 *
 * Le store a besoin d'une application (inject) :
 *   const app = createApp({}).use(createPinia()).provide(CLE_AUTH, auth)
 *   const store = app.runWithContext(() => useDemandesStore())
 *
 * auth.connecter({ id: 2, nom: 'Sacha Bernard', email: 'agent2@interieur.gouv.fr', roles: ['agent'] })
 * simule une nouvelle connexion ; auth.connecter(null), une déconnexion.
 * Le chargement est asynchrone : vi.waitFor(() => expect(store.demandes…)).
 * Comptez les appels : expect(auth.requete).toHaveBeenCalledTimes(…).
 */
describe('store des demandes et utilisateur connecté (faux contrat)', () => {
  it.todo('recharge la liste quand un autre utilisateur se connecte')
  it.todo('vide la liste à la déconnexion, sans appeler l’API')
})
