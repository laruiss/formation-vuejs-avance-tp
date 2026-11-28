import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia } from 'pinia'
import { createApp, nextTick } from 'vue'
import { CLE_AUTH, creerAuthProvisoire } from '@/modules/auth'
import { usePreferencesStore } from '@/modules/preferences'
import { configurerApiSimulee } from '@/mocks/db'
import { persistance } from '@/plugins/persistance'
import { useDemandesStore } from './store'

const attendre = (ms = 0) => new Promise((r) => setTimeout(r, ms))

/** Crée les stores dans le contexte d'une application, comme en vrai (inject a besoin d'une app). */
function creerStores(compte?: { email: string; motDePasse: string }) {
  const pinia = createPinia()
  pinia.use(persistance)
  const app = createApp({}).provide(CLE_AUTH, creerAuthProvisoire(compte)).use(pinia)
  return app.runWithContext(() => ({ demandes: useDemandesStore(), preferences: usePreferencesStore() }))
}

async function quandCharge(store: ReturnType<typeof useDemandesStore>) {
  await nextTick()
  while (store.chargement) await attendre(5)
}

describe('store des demandes', () => {
  beforeEach(() => localStorage.clear())

  it('charge les demandes de l’agent connecté', async () => {
    const { demandes } = creerStores()
    await quandCharge(demandes)
    expect(demandes.demandes.length).toBe(2)
    expect(demandes.nombreEnAttente).toBe(1)
  })

  it('recharge la liste quand le filtre (store des préférences) change', async () => {
    const { demandes, preferences } = creerStores({ email: 'admin@interieur.gouv.fr', motDePasse: 'admin' })
    await quandCharge(demandes)
    const total = demandes.demandes.length

    preferences.filtreStatut = 'en_attente'
    await quandCharge(demandes)
    expect(demandes.demandes.length).toBeLessThan(total)
    expect(demandes.demandes.every((d) => d.statut === 'en_attente')).toBe(true)
  })

  it('ajoute une demande créée en tête de liste', async () => {
    const { demandes } = creerStores()
    await quandCharge(demandes)
    await demandes.creer({ titre: 'Clavier ergonomique', categorie: 'materiel', description: '' })
    expect(demandes.demandes[0]?.titre).toBe('Clavier ergonomique')
  })

  it('expose l’erreur si l’API échoue', async () => {
    configurerApiSimulee({ erreurs: ['demandes.lister'] })
    const { demandes } = creerStores()
    await quandCharge(demandes)
    expect(demandes.erreur?.message).toBe('Erreur serveur simulée.')
    expect(demandes.demandes).toEqual([])
  })
})
