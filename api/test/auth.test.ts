import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { setTimeout as attendre } from 'node:timers/promises'
import type { ReponseJetons } from '../src/types.ts'
import { appeler, bearer, connecter, connecterAdmin, connecterAgent, envoyer, get, nouvelleApp, type App } from './outils.ts'

describe('API – authentification', () => {
  let app: App
  beforeEach(() => {
    app = nouvelleApp()
  })

  it('connecte un agent et renvoie les jetons dans le corps et dans l’en-tête Authorization', async () => {
    const { status, corps, entetes } = await envoyer(app, 'POST', '/api/auth/login', { email: 'agent@interieur.gouv.fr', password: 'agent' })
    assert.equal(status, 200)
    assert.equal(corps.user.email, 'agent@interieur.gouv.fr')
    assert.deepEqual(corps.user.roles, ['agent'])
    assert.ok(!('motDePasse' in corps.user))
    assert.ok(corps.refreshToken)
    assert.equal(entetes.authorization, `Bearer ${corps.accessToken}`)
  })

  it('distingue les rôles des comptes de test', async () => {
    assert.deepEqual((await connecterAgent(app)).user.roles, ['agent'])
    assert.deepEqual((await connecterAdmin(app)).user.roles, ['admin'])
  })

  it('refuse des identifiants invalides', async () => {
    const { status, corps } = await envoyer(app, 'POST', '/api/auth/login', { email: 'agent@interieur.gouv.fr', password: 'faux' })
    assert.equal(status, 401)
    assert.equal(corps.code, 'IDENTIFIANTS_INVALIDES')
  })

  it('renvoie l’utilisateur courant avec un jeton valide', async () => {
    const { accessToken } = await connecterAgent(app)
    const { status, corps } = await get(app, '/api/auth/user', accessToken)
    assert.equal(status, 200)
    assert.equal(corps.email, 'agent@interieur.gouv.fr')
  })

  it('répond 401 JETON_EXPIRE quand le jeton a expiré', async () => {
    const { accessToken } = await connecterAgent(app)
    await envoyer(app, 'POST', '/api/_simulation/expirer-jetons', {})
    const { status, corps } = await get(app, '/api/demandes', accessToken)
    assert.equal(status, 401)
    assert.equal(corps.code, 'JETON_EXPIRE')
  })

  it('fait expirer le jeton après la durée configurée', async () => {
    app = nouvelleApp({ config: { dureeJetonMs: 50 } })
    const { accessToken, expiresIn } = await connecterAgent(app)
    assert.equal(expiresIn, 0) // arrondi à la seconde
    await attendre(80)
    assert.equal((await get(app, '/api/demandes', accessToken)).status, 401)
  })

  it('rafraîchit un jeton expiré avec le refresh token, puis l’appel rejoué aboutit', async () => {
    const { accessToken, refreshToken } = await connecterAgent(app)
    await envoyer(app, 'POST', '/api/_simulation/expirer-jetons', {})
    assert.equal((await get(app, '/api/demandes', accessToken)).status, 401)

    const { status, corps } = await envoyer(app, 'POST', '/api/auth/refresh', { refreshToken })
    const nouveaux = corps as ReponseJetons
    assert.equal(status, 200)
    assert.notEqual(nouveaux.accessToken, accessToken)
    assert.equal((await get(app, '/api/demandes', nouveaux.accessToken)).status, 200)
  })

  it('n’accepte un refresh token qu’une seule fois (rotation)', async () => {
    const { refreshToken } = await connecterAgent(app)
    assert.equal((await envoyer(app, 'POST', '/api/auth/refresh', { refreshToken })).status, 200)
    const rejoue = await envoyer(app, 'POST', '/api/auth/refresh', { refreshToken })
    assert.equal(rejoue.status, 401)
    assert.equal(rejoue.corps.code, 'REFRESH_INVALIDE')
  })

  it('répond 401 REFRESH_INVALIDE à un /refresh sans corps, même annoncé en JSON', async () => {
    const { status, corps } = await appeler(app, {
      method: 'POST',
      url: '/api/auth/refresh',
      headers: { 'content-type': 'application/json' },
    })
    assert.equal(status, 401)
    assert.equal(corps.code, 'REFRESH_INVALIDE')
  })

  it('inscrit un nouveau compte avec le rôle agent et le connecte', async () => {
    const { status, corps } = await envoyer(app, 'POST', '/api/auth/register', { nom: 'Alex Durand', email: 'Alex@Interieur.gouv.fr', password: 'secret' })
    assert.equal(status, 201)
    assert.equal(corps.user.email, 'alex@interieur.gouv.fr')
    assert.deepEqual(corps.user.roles, ['agent'])
    assert.equal((await connecter(app, 'alex@interieur.gouv.fr', 'secret')).user.nom, 'Alex Durand')
  })

  it('refuse une inscription incomplète (422) ou sur une adresse existante (409)', async () => {
    assert.equal((await envoyer(app, 'POST', '/api/auth/register', { email: 'x@y.fr' })).status, 422)
    assert.equal((await envoyer(app, 'POST', '/api/auth/register', { nom: 'X', email: 'agent@interieur.gouv.fr', password: 'p' })).status, 409)
  })

  it('déconnecte : jetons d’accès et de rafraîchissement invalidés', async () => {
    const { accessToken, refreshToken } = await connecterAgent(app)
    const deconnexion = await appeler(app, { method: 'POST', url: '/api/auth/logout', headers: bearer(accessToken) })
    assert.equal(deconnexion.status, 204)
    assert.equal((await get(app, '/api/demandes', accessToken)).status, 401)
    assert.equal((await envoyer(app, 'POST', '/api/auth/refresh', { refreshToken })).status, 401)
  })
})
