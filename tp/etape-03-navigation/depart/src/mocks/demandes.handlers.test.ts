import { describe, it, expect } from 'vitest'
import type { Demande } from '@/modules/demandes/types'
import { configurerApiSimulee } from './db'
import { bearer, connecterAdmin, connecterAgent, json } from './test-outils'

describe('API simulée – demandes', () => {
  it('liste uniquement ses demandes pour un agent', async () => {
    const { accessToken, user } = await connecterAgent()
    const reponse = await fetch('/api/demandes', { headers: bearer(accessToken) })
    const demandes: Demande[] = await reponse.json()

    expect(reponse.status).toBe(200)
    expect(demandes.length).toBeGreaterThan(0)
    expect(demandes.every((d) => d.demandeurId === user.id)).toBe(true)
  })

  it('liste toutes les demandes pour un admin, triées de la plus récente à la plus ancienne', async () => {
    const { accessToken } = await connecterAdmin()
    const demandes: Demande[] = await (await fetch('/api/demandes', { headers: bearer(accessToken) })).json()

    expect(new Set(demandes.map((d) => d.demandeurId)).size).toBeGreaterThan(1)
    const dates = demandes.map((d) => d.creeeLe)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('filtre par statut', async () => {
    const { accessToken } = await connecterAdmin()
    const demandes: Demande[] = await (await fetch('/api/demandes?statut=en_attente', { headers: bearer(accessToken) })).json()
    expect(demandes.length).toBeGreaterThan(0)
    expect(demandes.every((d) => d.statut === 'en_attente')).toBe(true)
  })

  it('refuse la liste sans jeton', async () => {
    const reponse = await fetch('/api/demandes')
    expect(reponse.status).toBe(401)
    expect(await reponse.json()).toMatchObject({ code: 'JETON_ABSENT' })
  })

  it('crée une demande en attente au nom de l’agent connecté', async () => {
    const { accessToken, user } = await connecterAgent()
    const reponse = await fetch('/api/demandes', {
      method: 'POST',
      headers: { ...json, ...bearer(accessToken) },
      body: JSON.stringify({ titre: 'Nouvel écran', categorie: 'materiel', description: '' }),
    })
    const creee: Demande = await reponse.json()
    expect(reponse.status).toBe(201)
    expect(creee).toMatchObject({ titre: 'Nouvel écran', statut: 'en_attente', demandeurId: user.id })

    const liste: Demande[] = await (await fetch('/api/demandes', { headers: bearer(accessToken) })).json()
    expect(liste[0]?.id).toBe(creee.id) // la plus récente en tête
  })

  it('rejette une demande invalide (422) ou dont le titre existe déjà (409)', async () => {
    const { accessToken } = await connecterAgent()
    const creer = (corps: object) =>
      fetch('/api/demandes', { method: 'POST', headers: { ...json, ...bearer(accessToken) }, body: JSON.stringify(corps) })

    const invalide = await creer({ titre: 'abc', categorie: 'inconnue' })
    expect(invalide.status).toBe(422)
    expect((await invalide.json()).erreurs).toMatchObject({ titre: expect.any(String), categorie: expect.any(String) })

    const doublon = await creer({ titre: 'badge PERDU', categorie: 'acces' })
    expect(doublon.status).toBe(409)
  })

  it('indique si un titre est disponible', async () => {
    const { accessToken } = await connecterAgent()
    const verifier = async (titre: string) =>
      (await (await fetch(`/api/demandes/titre-disponible?titre=${encodeURIComponent(titre)}`, { headers: bearer(accessToken) })).json()).disponible
    expect(await verifier('Badge perdu')).toBe(false)
    expect(await verifier('Titre tout neuf')).toBe(true)
  })

  it('interdit à un agent de consulter la demande d’un autre agent', async () => {
    const { accessToken } = await connecterAgent()
    expect((await fetch('/api/demandes/3', { headers: bearer(accessToken) })).status).toBe(403)
    expect((await fetch('/api/demandes/1', { headers: bearer(accessToken) })).status).toBe(200)
    expect((await fetch('/api/demandes/999', { headers: bearer(accessToken) })).status).toBe(404)
  })

  it('permet à un admin de valider une demande en attente, une seule fois', async () => {
    const { accessToken } = await connecterAdmin()
    const changer = (statut: string) =>
      fetch('/api/demandes/1', { method: 'PATCH', headers: { ...json, ...bearer(accessToken) }, body: JSON.stringify({ statut }) })

    const reponse = await changer('validee')
    expect(reponse.status).toBe(200)
    expect(await reponse.json()).toMatchObject({ id: 1, statut: 'validee' })
    expect((await changer('refusee')).status).toBe(409)
  })

  it('interdit à un agent de changer un statut', async () => {
    const { accessToken } = await connecterAgent()
    const reponse = await fetch('/api/demandes/1', {
      method: 'PATCH',
      headers: { ...json, ...bearer(accessToken) },
      body: JSON.stringify({ statut: 'validee' }),
    })
    expect(reponse.status).toBe(403)
  })

  it('simule une erreur serveur et une latence configurables', async () => {
    const { accessToken } = await connecterAgent()
    configurerApiSimulee({ erreurs: ['demandes.lister'], latenceMs: 120 })

    const debut = performance.now()
    const reponse = await fetch('/api/demandes', { headers: bearer(accessToken) })
    expect(reponse.status).toBe(500)
    expect(performance.now() - debut).toBeGreaterThanOrEqual(100)
  })
})
