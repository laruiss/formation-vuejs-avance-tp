import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import type { Commentaire } from '../src/types.ts'
import { connecterAdmin, connecterAgent, connecterAgent2, envoyer, get, nouvelleApp, type App } from './outils.ts'

describe('API – commentaires', () => {
  let app: App
  beforeEach(() => {
    app = nouvelleApp()
  })

  const ajouter = (jeton: string, id: number, texte: unknown) =>
    envoyer(app, 'POST', `/api/demandes/${id}/commentaires`, { texte }, jeton)

  it('liste les commentaires d’une demande, du plus ancien au plus récent', async () => {
    const { accessToken } = await connecterAgent(app)
    const { status, corps } = await get(app, '/api/demandes/1/commentaires', accessToken)
    assert.equal(status, 200)
    assert.deepEqual((corps as Commentaire[]).map((c) => c.auteurNom), ['Camille Martin', 'Dominique Petit'])
  })

  it('ajoute un commentaire au nom de l’utilisateur connecté', async () => {
    const { accessToken } = await connecterAdmin(app)
    const { status, corps } = await ajouter(accessToken, 1, '  Badge prêt à l’accueil.  ')
    const commentaire = corps as Commentaire
    assert.equal(status, 201)
    assert.equal(commentaire.demandeId, 1)
    assert.equal(commentaire.auteurNom, 'Dominique Petit')
    assert.equal(commentaire.texte, 'Badge prêt à l’accueil.')

    const liste = (await get(app, '/api/demandes/1/commentaires', accessToken)).corps as Commentaire[]
    assert.equal(liste.at(-1)?.id, commentaire.id)
  })

  it('refuse un commentaire vide ou trop long (422)', async () => {
    const { accessToken } = await connecterAgent(app)
    assert.equal((await ajouter(accessToken, 1, '   ')).status, 422)
    assert.equal((await ajouter(accessToken, 1, 'x'.repeat(1001))).status, 422)
  })

  it('applique les droits de la demande : 403 pour un autre agent, 404 si elle n’existe pas', async () => {
    const { accessToken } = await connecterAgent2(app)
    assert.equal((await get(app, '/api/demandes/1/commentaires', accessToken)).status, 403)
    assert.equal((await ajouter(accessToken, 1, 'Bonjour')).status, 403)
    assert.equal((await get(app, '/api/demandes/999/commentaires', accessToken)).status, 404)
  })

  it('refuse un appel sans jeton (401)', async () => {
    assert.equal((await get(app, '/api/demandes/1/commentaires')).status, 401)
  })
})
