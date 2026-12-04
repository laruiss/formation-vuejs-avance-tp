import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import type { Demande } from '../src/types.ts'
import { connecterAdmin, connecterAgent, envoyer, get, nouvelleApp, type App } from './outils.ts'

describe('API – demandes', () => {
  let app: App
  beforeEach(() => {
    app = nouvelleApp()
  })

  it('liste uniquement ses demandes pour un agent', async () => {
    const { accessToken, user } = await connecterAgent(app)
    const { status, corps } = await get(app, '/api/demandes', accessToken)
    const demandes = corps as Demande[]
    assert.equal(status, 200)
    assert.ok(demandes.length > 0)
    assert.ok(demandes.every((d) => d.demandeurId === user.id))
  })

  it('liste toutes les demandes pour un admin, triées de la plus récente à la plus ancienne', async () => {
    const { accessToken } = await connecterAdmin(app)
    const demandes = (await get(app, '/api/demandes', accessToken)).corps as Demande[]
    assert.ok(new Set(demandes.map((d) => d.demandeurId)).size > 1)
    const dates = demandes.map((d) => d.creeeLe)
    assert.deepEqual(dates, [...dates].sort().reverse())
  })

  it('filtre par statut', async () => {
    const { accessToken } = await connecterAdmin(app)
    const demandes = (await get(app, '/api/demandes?statut=en_attente', accessToken)).corps as Demande[]
    assert.ok(demandes.length > 0)
    assert.ok(demandes.every((d) => d.statut === 'en_attente'))
  })

  it('refuse la liste sans jeton', async () => {
    const { status, corps } = await get(app, '/api/demandes')
    assert.equal(status, 401)
    assert.equal(corps.code, 'JETON_ABSENT')
  })

  it('crée une demande en attente au nom de l’agent connecté', async () => {
    const { accessToken, user } = await connecterAgent(app)
    const { status, corps } = await envoyer(app, 'POST', '/api/demandes', { titre: 'Nouvel écran', categorie: 'materiel', description: '' }, accessToken)
    const creee = corps as Demande
    assert.equal(status, 201)
    assert.equal(creee.titre, 'Nouvel écran')
    assert.equal(creee.statut, 'en_attente')
    assert.equal(creee.demandeurId, user.id)

    const liste = (await get(app, '/api/demandes', accessToken)).corps as Demande[]
    assert.equal(liste[0]?.id, creee.id) // la plus récente en tête
  })

  it('rejette une demande invalide (422) ou dont le titre existe déjà (409)', async () => {
    const { accessToken } = await connecterAgent(app)
    const invalide = await envoyer(app, 'POST', '/api/demandes', { titre: 'abc', categorie: 'inconnue' }, accessToken)
    assert.equal(invalide.status, 422)
    assert.equal(typeof invalide.corps.erreurs.titre, 'string')
    assert.equal(typeof invalide.corps.erreurs.categorie, 'string')

    const doublon = await envoyer(app, 'POST', '/api/demandes', { titre: 'badge PERDU', categorie: 'acces' }, accessToken)
    assert.equal(doublon.status, 409)
    assert.equal(typeof doublon.corps.erreurs.titre, 'string')
  })

  it('indique si un titre est disponible', async () => {
    const { accessToken } = await connecterAgent(app)
    const verifier = async (titre: string) =>
      (await get(app, `/api/demandes/titre-disponible?titre=${encodeURIComponent(titre)}`, accessToken)).corps.disponible
    assert.equal(await verifier('Badge perdu'), false)
    assert.equal(await verifier('Titre tout neuf'), true)
  })

  it('interdit à un agent de consulter la demande d’un autre agent', async () => {
    const { accessToken } = await connecterAgent(app)
    assert.equal((await get(app, '/api/demandes/3', accessToken)).status, 403)
    assert.equal((await get(app, '/api/demandes/1', accessToken)).status, 200)
    assert.equal((await get(app, '/api/demandes/999', accessToken)).status, 404)
  })

  it('permet à un admin de valider une demande en attente, une seule fois', async () => {
    const { accessToken } = await connecterAdmin(app)
    const { status, corps } = await envoyer(app, 'PATCH', '/api/demandes/1', { statut: 'validee' }, accessToken)
    assert.equal(status, 200)
    assert.equal(corps.id, 1)
    assert.equal(corps.statut, 'validee')
    assert.equal((await envoyer(app, 'PATCH', '/api/demandes/1', { statut: 'refusee' }, accessToken)).status, 409)
  })

  it('interdit à un agent de changer un statut', async () => {
    const { accessToken } = await connecterAgent(app)
    assert.equal((await envoyer(app, 'PATCH', '/api/demandes/1', { statut: 'validee' }, accessToken)).status, 403)
  })

  it('simule une erreur serveur et une latence configurables', async () => {
    const { accessToken } = await connecterAgent(app)
    await envoyer(app, 'PATCH', '/api/_simulation/config', { erreurs: ['demandes.lister'], latenceMs: 120 })

    const debut = performance.now()
    const { status, corps } = await get(app, '/api/demandes', accessToken)
    assert.equal(status, 500)
    assert.equal(corps.message, 'Erreur serveur simulée.')
    assert.ok(performance.now() - debut >= 100)
  })
})
