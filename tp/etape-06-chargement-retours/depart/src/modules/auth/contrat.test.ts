import { describe, it, expect } from 'vitest'
import { createApp } from 'vue'
import { CLE_AUTH, useAuth } from './contrat'
import { creerAuthProvisoire } from './auth-provisoire'

describe('contrat d’authentification', () => {
  it('useAuth() échoue avec un message clair si aucune implémentation n’est fournie', () => {
    const app = createApp({})
    expect(() => app.runWithContext(() => useAuth())).toThrow(/app\.provide\(CLE_AUTH/)
  })

  it('useAuth() renvoie l’implémentation fournie par l’application', () => {
    const impl = creerAuthProvisoire()
    const app = createApp({}).provide(CLE_AUTH, impl)
    expect(app.runWithContext(() => useAuth())).toBe(impl)
  })

  it('l’implémentation provisoire se connecte au premier appel et transmet le jeton', async () => {
    const auth = creerAuthProvisoire()
    expect(auth.estConnecte.value).toBe(false)
    const demandes = await auth.requete<unknown[]>('/api/demandes')
    expect(Array.isArray(demandes)).toBe(true)
    expect(auth.estConnecte.value).toBe(true)
    expect(auth.aLeRole('agent')).toBe(true)
    expect(auth.aLeRole('admin')).toBe(false)
  })
})
