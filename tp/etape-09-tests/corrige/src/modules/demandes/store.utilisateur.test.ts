import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { CLE_AUTH } from '@/modules/auth'
import { creerAuthFactice, type AuthFactice } from '@/test-composant'
import type { Demande } from './types'
import { useDemandesStore } from './store'

const demande = (id: number, titre: string): Demande => ({
  id,
  titre,
  description: '',
  categorie: 'materiel',
  statut: 'en_attente',
  demandeurId: id,
  creeeLe: '2026-11-20T10:00:00.000Z',
})

// #region store-factice
/** Le store dans le contexte d'une application, avec le faux contrat (inject a besoin d'une app). */
function creerStore(auth: AuthFactice) {
  const app = createApp({}).use(createPinia()).provide(CLE_AUTH, auth)
  return app.runWithContext(() => useDemandesStore())
}
// #endregion store-factice

// TODO 3 (corrigé) : un store qui dépend du contrat, testé sans API.
describe('store des demandes et utilisateur connecté (faux contrat)', () => {
  beforeEach(() => localStorage.clear())

  // #region changement-utilisateur
  it('recharge la liste quand un autre utilisateur se connecte', async () => {
    const auth = creerAuthFactice()
    auth.requete.mockResolvedValueOnce([demande(1, 'Clavier')]).mockResolvedValueOnce([demande(2, 'Écran')])
    const store = creerStore(auth)
    await vi.waitFor(() => expect(store.demandes.map((d) => d.titre)).toEqual(['Clavier']))

    auth.connecter({ id: 2, nom: 'Sacha Bernard', email: 'agent2@interieur.gouv.fr', roles: ['agent'] })

    await vi.waitFor(() => expect(store.demandes.map((d) => d.titre)).toEqual(['Écran']))
    expect(auth.requete).toHaveBeenCalledTimes(2)
  })
  // #endregion changement-utilisateur

  it('vide la liste à la déconnexion, sans appeler l’API', async () => {
    const auth = creerAuthFactice()
    auth.requete.mockResolvedValue([demande(1, 'Clavier')])
    const store = creerStore(auth)
    await vi.waitFor(() => expect(store.demandes).toHaveLength(1))

    auth.connecter(null)

    await vi.waitFor(() => expect(store.demandes).toEqual([]))
    expect(auth.requete).toHaveBeenCalledTimes(1)
  })
})
