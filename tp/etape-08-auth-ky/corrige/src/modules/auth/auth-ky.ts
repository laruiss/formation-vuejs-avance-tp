import { computed, ref } from 'vue'
import type { Router } from 'vue-router'
import ky, { HTTPError, type AfterResponseHook, type BeforeRequestHook } from 'ky'
import { ErreurApi } from '@/modules/commun'
import { CLE_AUTH, type ImplementationAuth } from './contrat'
import type { ReponseJetons, Utilisateur } from './types'

/** Même choix qu'en version maison : jeton d'accès en mémoire, jeton de rafraîchissement en sessionStorage. */
const CLE_REFRESH = 'auth.refresh'

/** Corps des réponses d'erreur de l'API (voir src/mocks). */
interface CorpsErreur {
  message?: string
  erreurs?: Record<string, string>
  code?: string
}

/** Authentification avec ky : ky enveloppe fetch (hooks), le module garde l'état de la session. */
export function creerAuthKy(router: Router, stockage: Storage = sessionStorage): ImplementationAuth {
  const utilisateur = ref<Utilisateur | null>(null)
  let jetonAcces: string | null = null
  let rafraichissement: Promise<boolean> | null = null

  // #region session
  function ouvrirSession(reponse: ReponseJetons) {
    jetonAcces = reponse.accessToken
    stockage.setItem(CLE_REFRESH, reponse.refreshToken)
    utilisateur.value = reponse.user
  }

  function fermerSession() {
    jetonAcces = null
    stockage.removeItem(CLE_REFRESH)
    utilisateur.value = null
  }
  // #endregion session

  // #region erreurs
  /** Les erreurs HTTP de ky (HTTPError) deviennent des ErreurApi, comme dans le reste de l'application. */
  const enErreurApi = (erreur: Error) => {
    if (!(erreur instanceof HTTPError)) return erreur
    const { status } = erreur.response
    const corps = (typeof erreur.data === 'object' ? erreur.data : {}) as CorpsErreur
    return new ErreurApi(status, corps.message ?? `Erreur ${status}`, corps.erreurs, corps.code)
  }
  // #endregion erreurs

  // #region public
  /** Routes publiques de l'authentification : pas de jeton, pas de rafraîchissement. */
  const publique = ky.create({
    // ky construit une Request : hors navigateur (Vitest), une URL relative « /api/… » serait refusée.
    baseUrl: location.origin,
    retry: 0,
    hooks: { beforeError: [({ error }) => enErreurApi(error)] },
  })
  // #endregion public

  // #region rafraichir
  /** Un seul rafraîchissement à la fois : le jeton de rafraîchissement ne sert qu'une fois. */
  function rafraichir(): Promise<boolean> {
    rafraichissement ??= (async () => {
      const refreshToken = stockage.getItem(CLE_REFRESH)
      if (!refreshToken) return false
      try {
        ouvrirSession(await publique.post('/api/auth/refresh', { json: { refreshToken } }).json<ReponseJetons>())
        return true
      } catch {
        fermerSession()
        return false
      }
    })().finally(() => (rafraichissement = null))
    return rafraichissement
  }
  // #endregion rafraichir

  // #region jeton
  const ajouterJeton: BeforeRequestHook = ({ request }) => {
    if (jetonAcces) request.headers.set('Authorization', `Bearer ${jetonAcces}`)
  }
  // #endregion jeton

  // #region sur-401
  const rafraichirSur401: AfterResponseHook = async ({ request, response, retryCount }) => {
    if (response.status !== 401 || retryCount > 0 || !utilisateur.value) return
    // Jeton déjà renouvelé par une autre requête pendant celle-ci : rejouer sans rafraîchir.
    const dejaRenouvele = request.headers.get('Authorization') !== `Bearer ${jetonAcces}`
    if (dejaRenouvele || (await rafraichir())) {
      // Rejeu avec le nouveau jeton : beforeRequest ne s'exécute pas pour un nouvel essai.
      const headers = new Headers(request.headers)
      headers.set('Authorization', `Bearer ${jetonAcces}`)
      return ky.retry({ request: new Request(request, { headers }), delay: 0, code: 'JETON_RAFRAICHI' })
    }
    const { fullPath } = router.currentRoute.value
    await router.push({ name: 'connexion', query: { redirect: fullPath, raison: 'session-expiree' } })
  }
  // #endregion sur-401

  // #region api
  const api = ky.create({
    baseUrl: location.origin,
    // Pas de nouvel essai automatique (5xx, réseau) : seulement celui que demande rafraichirSur401.
    retry: { limit: 1, statusCodes: [] },
    hooks: {
      beforeRequest: [ajouterJeton],
      afterResponse: [rafraichirSur401],
      beforeError: [({ error }) => enErreurApi(error)],
    },
  })
  // #endregion api

  // #region requete
  async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
    const reponse = await api(chemin, {
      method: options.method ?? 'GET',
      body: options.body,
      signal: options.signal,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
    return (reponse.status === 204 ? undefined : await reponse.json()) as T
  }
  // #endregion requete

  const pret = stockage.getItem(CLE_REFRESH) ? rafraichir().then(() => undefined) : Promise.resolve()

  const auth: ImplementationAuth = {
    utilisateur: computed(() => utilisateur.value),
    estConnecte: computed(() => utilisateur.value !== null),
    pret,
    async connexion(email, motDePasse) {
      ouvrirSession(await publique.post('/api/auth/login', { json: { email, password: motDePasse } }).json<ReponseJetons>())
    },
    async inscription(nom, email, motDePasse) {
      ouvrirSession(await publique.post('/api/auth/register', { json: { nom, email, password: motDePasse } }).json<ReponseJetons>())
    },
    async deconnexion() {
      const jeton = jetonAcces
      fermerSession()
      if (jeton) {
        await publique.post('/api/auth/logout', { headers: { Authorization: `Bearer ${jeton}` } }).catch(() => undefined)
      }
    },
    aLeRole: (role) => utilisateur.value?.roles.includes(role) ?? false,
    requete,
    install(app) {
      app.provide(CLE_AUTH, auth)
    },
  }
  return auth
}
