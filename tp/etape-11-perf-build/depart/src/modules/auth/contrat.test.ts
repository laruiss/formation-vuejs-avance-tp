import { describe, it, expect } from 'vitest'
import { createApp } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { http } from 'msw/http'
import { serveur } from '@/mocks/node'
import { expirerJetons } from '@/mocks/db'
import { creerRouteur } from '@/router'
import { creerAuth, useAuth } from '.'

/** Ces tests ne passent que par le contrat : ils valent pour les deux implémentations (étapes 07 et 08). */
const nouvelleAuth = () => creerAuth(creerRouteur(createMemoryHistory()))

describe('contrat d’authentification', () => {
  it('useAuth() échoue avec un message clair si aucune implémentation n’est installée', () => {
    expect(() => createApp({}).runWithContext(() => useAuth())).toThrow(/app\.use\(creerAuth/)
  })

  it('useAuth() renvoie l’implémentation installée avec app.use()', () => {
    const auth = nouvelleAuth()
    expect(createApp({}).use(auth).runWithContext(() => useAuth())).toBe(auth)
  })

  it('connecte un agent avec ses rôles, puis le déconnecte', async () => {
    const auth = nouvelleAuth()
    await auth.pret
    expect(auth.estConnecte.value).toBe(false)

    await auth.connexion('agent@interieur.gouv.fr', 'agent')
    expect(auth.utilisateur.value?.nom).toBe('Camille Martin')
    expect(auth.aLeRole('agent')).toBe(true)
    expect(auth.aLeRole('admin')).toBe(false)

    await auth.deconnexion()
    expect(auth.estConnecte.value).toBe(false)
    await expect(auth.requete('/api/demandes')).rejects.toMatchObject({ status: 401 })
  })

  it('refuse des identifiants invalides', async () => {
    const auth = nouvelleAuth()
    await expect(auth.connexion('agent@interieur.gouv.fr', 'mauvais')).rejects.toThrow(
      'Adresse électronique ou mot de passe incorrect.',
    )
    expect(auth.estConnecte.value).toBe(false)
  })

  it('inscrit un nouveau compte avec le rôle agent, et le connecte', async () => {
    const auth = nouvelleAuth()
    await auth.inscription('Alex Durand', 'alex.durand@interieur.gouv.fr', 'motdepasse')
    expect(auth.utilisateur.value).toMatchObject({ nom: 'Alex Durand', roles: ['agent'] })
  })

  // #region bearer
  it('transmet le jeton dans l’en-tête Authorization', async () => {
    const entetes: (string | null)[] = []
    // Un handler qui ne répond pas laisse la requête aux handlers suivants : il observe seulement.
    serveur.use(http.get('/api/demandes', ({ request }) => void entetes.push(request.headers.get('authorization'))))

    const auth = nouvelleAuth()
    await auth.connexion('agent@interieur.gouv.fr', 'agent')
    const demandes = await auth.requete<unknown[]>('/api/demandes')

    expect(demandes).toHaveLength(2)
    expect(entetes).toEqual([expect.stringMatching(/^Bearer .+/)])
  })
  // #endregion bearer

  // #region refresh
  it('rafraîchit un jeton expiré et rejoue la requête, sans fermer la session', async () => {
    const auth = nouvelleAuth()
    await auth.connexion('agent@interieur.gouv.fr', 'agent')
    expirerJetons() // le prochain appel répondra 401 JETON_EXPIRE

    const [a, b] = await Promise.all([auth.requete<unknown[]>('/api/demandes'), auth.requete('/api/demandes/1')])

    expect(a).toHaveLength(2)
    expect(b).toMatchObject({ id: 1 })
    expect(auth.estConnecte.value).toBe(true)
  })
  // #endregion refresh

  it('retrouve la session après un rechargement (nouvelle instance, même stockage)', async () => {
    await nouvelleAuth().connexion('admin@interieur.gouv.fr', 'admin')

    const apresRechargement = nouvelleAuth()
    await apresRechargement.pret
    expect(apresRechargement.aLeRole('admin')).toBe(true)
  })
})
