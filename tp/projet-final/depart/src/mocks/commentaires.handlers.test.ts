import { describe, it, expect } from 'vitest'
import type { Commentaire } from '@/modules/commentaires/types'
import { bearer, connecterAdmin, connecterAgent, connecter, json } from './test-outils'

const ajouter = (jeton: string, id: number, texte: unknown) =>
  fetch(`/api/demandes/${id}/commentaires`, {
    method: 'POST',
    headers: { ...json, ...bearer(jeton) },
    body: JSON.stringify({ texte }),
  })

describe('API simulée – commentaires', () => {
  it('liste les commentaires d’une demande, du plus ancien au plus récent', async () => {
    const { accessToken } = await connecterAgent()
    const reponse = await fetch('/api/demandes/1/commentaires', { headers: bearer(accessToken) })
    const commentaires: Commentaire[] = await reponse.json()

    expect(reponse.status).toBe(200)
    expect(commentaires.map((c) => c.auteurNom)).toEqual(['Camille Martin', 'Dominique Petit'])
  })

  it('ajoute un commentaire au nom de l’utilisateur connecté', async () => {
    const { accessToken } = await connecterAdmin()
    const reponse = await ajouter(accessToken, 1, '  Badge prêt à l’accueil.  ')
    const commentaire: Commentaire = await reponse.json()

    expect(reponse.status).toBe(201)
    expect(commentaire).toMatchObject({ demandeId: 1, auteurNom: 'Dominique Petit', texte: 'Badge prêt à l’accueil.' })
    const liste: Commentaire[] = await (await fetch('/api/demandes/1/commentaires', { headers: bearer(accessToken) })).json()
    expect(liste.at(-1)?.id).toBe(commentaire.id)
  })

  it('refuse un commentaire vide ou trop long (422)', async () => {
    const { accessToken } = await connecterAgent()
    expect((await ajouter(accessToken, 1, '   ')).status).toBe(422)
    expect((await ajouter(accessToken, 1, 'x'.repeat(1001))).status).toBe(422)
  })

  it('applique les droits de la demande : 403 pour un autre agent, 404 si elle n’existe pas', async () => {
    const { accessToken } = await connecter('agent2@interieur.gouv.fr', 'agent')
    expect((await fetch('/api/demandes/1/commentaires', { headers: bearer(accessToken) })).status).toBe(403)
    expect((await ajouter(accessToken, 1, 'Bonjour')).status).toBe(403)
    expect((await fetch('/api/demandes/999/commentaires', { headers: bearer(accessToken) })).status).toBe(404)
  })

  it('refuse un appel sans jeton (401)', async () => {
    expect((await fetch('/api/demandes/1/commentaires')).status).toBe(401)
  })
})
