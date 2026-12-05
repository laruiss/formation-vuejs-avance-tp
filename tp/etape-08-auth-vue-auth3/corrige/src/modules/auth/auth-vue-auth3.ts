import { computed } from 'vue'
import type { Router } from 'vue-router'
import { createAuth, defineAuthDriver, defineHttpDriver } from 'vue-auth3'
import { ErreurApi } from '@/modules/commun'
import { CLE_AUTH, type ImplementationAuth } from './contrat'
import type { ReponseJetons, Utilisateur } from './types'

// #region driver-http
// Driver HTTP : vue-auth3 ne fait aucun appel lui-même. Celui qu'il fournit envoie du x-www-form-urlencoded
// et passe ses options internes à fetch(). Le nôtre : du JSON, et une ErreurApi si la réponse est en erreur.
const http = defineHttpDriver({
  async request({ url, method = 'GET', data, headers = {}, ...autres }) {
    const reponse = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: data == null || typeof data === 'string' ? data : JSON.stringify(data),
      signal: (autres as { signal?: AbortSignal }).signal,
    })
    if (!reponse.ok) throw await ErreurApi.depuisReponse(reponse)
    return {
      status: reponse.status,
      statusText: reponse.statusText,
      headers: Object.fromEntries(reponse.headers),
      data: reponse.status === 204 ? null : await reponse.json(),
    }
  },
})
// #endregion driver-http

// #region driver-auth
/** Clé du jeton de rafraîchissement : vue-auth3 ne connaît qu'un jeton, on range le second à côté. */
const CLE_REFRESH = 'auth_refresh'

/** Driver d'authentification : où mettre le jeton dans la requête, où le trouver dans la réponse. */
const bearer = defineAuthDriver({
  request(_auth, options, jeton) {
    options.headers.Authorization = `Bearer ${jeton}`
    return options
  },
  response(auth, { data }) {
    // Les drivers « bearer » fournis lisent un en-tête ou `data.token` : notre API renvoie accessToken.
    const jetons = data as Partial<ReponseJetons> | null
    if (jetons?.refreshToken) auth.token(CLE_REFRESH, jetons.refreshToken, true)
    return jetons?.accessToken ?? null
  },
})
// #endregion driver-auth

/** Authentification avec vue-auth3 : la bibliothèque garde l'état et les jetons, nous gardons le contrat. */
export function creerAuthVueAuth3(router: Router): ImplementationAuth {
  // #region options
  const bibliotheque = createAuth({
    drivers: { http, auth: bearer },
    stores: ['storage'], // par défaut : stockage ET cookie
    // staySignedIn: false → sessionStorage ; par défaut (true), le jeton d'accès irait dans localStorage.
    loginData: { url: '/api/auth/login', fetchUser: false, keyUser: 'user', staySignedIn: false },
    registerData: { url: '/api/auth/register', autoLogin: false, keyUser: 'user', staySignedIn: false },
    logoutData: { url: '/api/auth/logout', makeRequest: true },
    fetchData: { url: '/api/auth/user', enabled: false },
    // Pas de rafraîchissement périodique : on rafraîchit sur une réponse 401, comme la version maison.
    refreshToken: { url: '/api/auth/refresh', method: 'POST', enabled: false, interval: false },
    // Pas de plugins.router : le guard de la bibliothèque (meta.auth) utilise next(), déprécié par
    // Vue Router 5. Nous gardons le nôtre, qui ne dépend que du contrat.
  })
  // #endregion options

  // #region rafraichir
  let rafraichissement: Promise<boolean> | null = null

  function rafraichir(): Promise<boolean> {
    rafraichissement ??= (async () => {
      const refreshToken = bibliotheque.token(CLE_REFRESH)
      if (!refreshToken) return false
      try {
        const { data } = await bibliotheque.refresh({ data: { refreshToken } })
        bibliotheque.user((data as ReponseJetons).user)
        return true
      } catch {
        await fermerSession()
        return false
      }
    })().finally(() => (rafraichissement = null))
    return rafraichissement
  }

  async function fermerSession() {
    bibliotheque.token(CLE_REFRESH, null)
    await bibliotheque.logout({ makeRequest: false })
  }
  // #endregion rafraichir

  // #region requete
  async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
    // bibliotheque.http() ajoute le jeton (driver auth) puis appelle notre driver HTTP.
    const appeler = async () =>
      (await bibliotheque.http({ url: chemin, method: options.method, data: options.body, signal: options.signal }))
        .data as T

    try {
      return await appeler()
    } catch (erreur) {
      if (!(erreur instanceof ErreurApi && erreur.status === 401 && bibliotheque.check())) throw erreur
      // vue-auth3 ne sait pas rafraîchir puis rejouer : même logique que la version maison.
      if (await rafraichir()) return await appeler()
      const { fullPath } = router.currentRoute.value
      await router.push({ name: 'connexion', query: { redirect: fullPath, raison: 'session-expiree' } })
      throw erreur
    }
  }
  // #endregion requete

  // Rechargement de la page : un jeton de rafraîchissement conservé permet de rouvrir la session.
  const pret = bibliotheque.token(CLE_REFRESH) ? rafraichir().then(() => undefined) : Promise.resolve()

  // #region contrat
  const utilisateur = computed(() => (bibliotheque.check() ? bibliotheque.user<Utilisateur>() : null))

  const auth: ImplementationAuth = {
    utilisateur,
    estConnecte: computed(() => utilisateur.value !== null),
    pret,
    async connexion(email, motDePasse) {
      await bibliotheque.login({ data: { email, password: motDePasse } })
    },
    async inscription(nom, email, motDePasse) {
      await bibliotheque.register({ data: { nom, email, password: motDePasse } })
    },
    async deconnexion() {
      await bibliotheque.logout().catch(() => undefined) // le serveur invalide les jetons
      await fermerSession()
    },
    aLeRole: (role) => bibliotheque.check(role),
    requete,
    install(app) {
      app.use(bibliotheque) // $auth et useAuth() de vue-auth3, pour qui en aurait besoin
      app.provide(CLE_AUTH, auth)
    },
  }
  return auth
  // #endregion contrat
}
