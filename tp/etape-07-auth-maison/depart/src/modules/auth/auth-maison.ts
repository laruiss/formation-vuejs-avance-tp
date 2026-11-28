import { computed, ref } from 'vue'
import type { Router } from 'vue-router'
import { ErreurApi } from '@/modules/commun'
import { CLE_AUTH, type ImplementationAuth } from './contrat'
import type { ReponseJetons, Utilisateur } from './types'

// #region stockage
/**
 * Où sont les jetons ?
 * - jeton d'accès : en mémoire seulement (une variable), jamais dans le stockage du navigateur ;
 * - jeton de rafraîchissement : sessionStorage, pour retrouver la session après un rechargement.
 * En production, on préférerait un cookie httpOnly posé par le serveur, inaccessible au JavaScript.
 */
const CLE_REFRESH = 'auth.refresh'
// #endregion stockage

/** Authentification « maison » : un fetch enveloppé, un état réactif, un rafraîchissement sur 401. */
export function creerAuthMaison(router: Router, stockage: Storage = sessionStorage): ImplementationAuth {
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

  /** Appel aux routes publiques de l'authentification (login, register, refresh). */
  async function envoyer(chemin: string, corps: object): Promise<ReponseJetons> {
    const reponse = await fetch(chemin, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
    })
    if (!reponse.ok) throw await ErreurApi.depuisReponse(reponse)
    return (await reponse.json()) as ReponseJetons
  }
  // #endregion session

  // #region rafraichir
  // TODO 1 (a) — Rafraîchir la session (tests : src/modules/auth/contrat.test.ts et src/auth.test.ts)
  // 1. Lire le jeton de rafraîchissement dans `stockage` (clé CLE_REFRESH) ; s'il n'y en a pas : false.
  // 2. POST /api/auth/refresh avec { refreshToken } (fonction envoyer) puis ouvrirSession() : true.
  // 3. En cas d'échec : fermerSession() et false.
  // Piège : deux requêtes reçoivent 401 en même temps, mais le jeton de rafraîchissement ne sert qu'une fois.
  // Gardez la promesse en cours dans `rafraichissement` et renvoyez-la aux appels suivants (opérateur ??=).
  function rafraichir(): Promise<boolean> {
    return Promise.resolve(false)
  }
  // #endregion rafraichir

  // #region requete
  async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
    const appeler = () => {
      const bearer: Record<string, string> = jetonAcces ? { Authorization: `Bearer ${jetonAcces}` } : {}
      return fetch(chemin, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers, ...bearer } })
    }

    const reponse = await appeler()
    // TODO 1 (b) — Sur une réponse 401 alors qu'un utilisateur est connecté :
    // - si rafraichir() réussit, rejouer la requête (appeler() lit le nouveau jeton) ;
    // - sinon, aller à la connexion avec la page en cours et le motif :
    //   { name: 'connexion', query: { redirect: router.currentRoute.value.fullPath, raison: 'session-expiree' } }
    // Démonstration dans le navigateur : apiSimulee.expirerJetons() dans la console, puis ouvrez une demande.
    if (!reponse.ok) throw await ErreurApi.depuisReponse(reponse)
    return (reponse.status === 204 ? undefined : await reponse.json()) as T
  }
  // #endregion requete

  // #region pret
  // Rechargement de la page : un jeton de rafraîchissement conservé permet de rouvrir la session.
  const pret = stockage.getItem(CLE_REFRESH) ? rafraichir().then(() => undefined) : Promise.resolve()
  // #endregion pret

  const auth: ImplementationAuth = {
    utilisateur: computed(() => utilisateur.value),
    estConnecte: computed(() => utilisateur.value !== null),
    pret,
    async connexion(email, motDePasse) {
      ouvrirSession(await envoyer('/api/auth/login', { email, password: motDePasse }))
    },
    async inscription(nom, email, motDePasse) {
      ouvrirSession(await envoyer('/api/auth/register', { nom, email, password: motDePasse }))
    },
    async deconnexion() {
      // Prévenir le serveur (qui invalide les jetons) ; la session locale est fermée dans tous les cas.
      const jeton = jetonAcces
      fermerSession()
      if (jeton) {
        await fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${jeton}` } }).catch(() => undefined)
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
