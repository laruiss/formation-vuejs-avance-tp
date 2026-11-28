import { describe, it, expect } from 'vitest'
import type { ReponseJetons } from '@/modules/auth/types'
import { configurerApiSimulee, expirerJetons } from './db'
import { bearer, connecter, connecterAdmin, connecterAgent, json } from './test-outils'

const post = (url: string, corps: object, entetes: Record<string, string> = {}) =>
  fetch(url, { method: 'POST', headers: { ...json, ...entetes }, body: JSON.stringify(corps) })

describe('API simulée – authentification', () => {
  it('connecte un agent et renvoie les jetons dans le corps et dans l’en-tête Authorization', async () => {
    const reponse = await post('/api/auth/login', { email: 'agent@interieur.gouv.fr', password: 'agent' })
    const corps: ReponseJetons = await reponse.json()

    expect(reponse.status).toBe(200)
    expect(corps.user).toMatchObject({ email: 'agent@interieur.gouv.fr', roles: ['agent'] })
    expect(corps.user).not.toHaveProperty('motDePasse')
    expect(corps.refreshToken).toBeTruthy()
    expect(reponse.headers.get('authorization')).toBe(`Bearer ${corps.accessToken}`)
  })

  it('distingue les rôles des comptes de test', async () => {
    expect((await connecterAgent()).user.roles).toEqual(['agent'])
    expect((await connecterAdmin()).user.roles).toEqual(['admin'])
  })

  it('refuse des identifiants invalides', async () => {
    const reponse = await post('/api/auth/login', { email: 'agent@interieur.gouv.fr', password: 'faux' })
    expect(reponse.status).toBe(401)
    expect(await reponse.json()).toMatchObject({ code: 'IDENTIFIANTS_INVALIDES' })
  })

  it('renvoie l’utilisateur courant avec un jeton valide', async () => {
    const { accessToken } = await connecterAgent()
    const reponse = await fetch('/api/auth/user', { headers: bearer(accessToken) })
    expect(reponse.status).toBe(200)
    expect(await reponse.json()).toMatchObject({ email: 'agent@interieur.gouv.fr' })
  })

  it('répond 401 JETON_EXPIRE quand le jeton a expiré', async () => {
    const { accessToken } = await connecterAgent()
    expirerJetons()
    const reponse = await fetch('/api/demandes', { headers: bearer(accessToken) })
    expect(reponse.status).toBe(401)
    expect(await reponse.json()).toMatchObject({ code: 'JETON_EXPIRE' })
  })

  it('fait expirer le jeton après la durée configurée', async () => {
    configurerApiSimulee({ dureeJetonMs: 50 })
    const { accessToken, expiresIn } = await connecterAgent()
    expect(expiresIn).toBe(0) // arrondi à la seconde
    await new Promise((r) => setTimeout(r, 80))
    expect((await fetch('/api/demandes', { headers: bearer(accessToken) })).status).toBe(401)
  })

  it('rafraîchit un jeton expiré avec le refresh token, puis l’appel rejoué aboutit', async () => {
    const { accessToken, refreshToken } = await connecterAgent()
    expirerJetons()
    expect((await fetch('/api/demandes', { headers: bearer(accessToken) })).status).toBe(401)

    const reponse = await post('/api/auth/refresh', { refreshToken })
    const nouveaux: ReponseJetons = await reponse.json()
    expect(reponse.status).toBe(200)
    expect(nouveaux.accessToken).not.toBe(accessToken)

    expect((await fetch('/api/demandes', { headers: bearer(nouveaux.accessToken) })).status).toBe(200)
  })

  it('n’accepte un refresh token qu’une seule fois (rotation)', async () => {
    const { refreshToken } = await connecterAgent()
    expect((await post('/api/auth/refresh', { refreshToken })).status).toBe(200)
    const rejoue = await post('/api/auth/refresh', { refreshToken })
    expect(rejoue.status).toBe(401)
    expect(await rejoue.json()).toMatchObject({ code: 'REFRESH_INVALIDE' })
  })

  it('inscrit un nouveau compte avec le rôle agent et le connecte', async () => {
    const reponse = await post('/api/auth/register', { nom: 'Alex Durand', email: 'Alex@Interieur.gouv.fr', password: 'secret' })
    const corps: ReponseJetons = await reponse.json()
    expect(reponse.status).toBe(201)
    expect(corps.user).toMatchObject({ email: 'alex@interieur.gouv.fr', roles: ['agent'] })
    expect((await connecter('alex@interieur.gouv.fr', 'secret')).user.nom).toBe('Alex Durand')
  })

  it('refuse une inscription incomplète (422) ou sur une adresse existante (409)', async () => {
    expect((await post('/api/auth/register', { email: 'x@y.fr' })).status).toBe(422)
    expect((await post('/api/auth/register', { nom: 'X', email: 'agent@interieur.gouv.fr', password: 'p' })).status).toBe(409)
  })

  it('déconnecte : jetons d’accès et de rafraîchissement invalidés', async () => {
    const { accessToken, refreshToken } = await connecterAgent()
    expect((await post('/api/auth/logout', {}, bearer(accessToken))).status).toBe(204)
    expect((await fetch('/api/demandes', { headers: bearer(accessToken) })).status).toBe(401)
    expect((await post('/api/auth/refresh', { refreshToken })).status).toBe(401)
  })
})
