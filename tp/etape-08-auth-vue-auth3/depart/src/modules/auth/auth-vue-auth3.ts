import type { Router } from 'vue-router'
import type { ImplementationAuth } from './contrat'

/**
 * Exercice 12 : réécrire le module d'authentification avec vue-auth3 (https://vue-auth3.js.org).
 *
 * Point de départ : l'application fonctionne avec auth-maison.ts, et tous les tests passent.
 * Quand ce fichier est prêt, changez UNE ligne dans ./index.ts :
 *   export { creerAuthVueAuth3 as creerAuth } from './auth-vue-auth3'
 * Les mêmes tests doivent passer, sans modifier aucun autre fichier de l'application.
 *
 * Imports utiles :
 *   import { computed } from 'vue'
 *   import { createAuth, defineAuthDriver, defineHttpDriver } from 'vue-auth3'
 *   import { ErreurApi } from '@/modules/commun'
 *   import { CLE_AUTH } from './contrat'
 *   import type { ReponseJetons, Utilisateur } from './types'
 *
 * TODO 1 — Les drivers (à écrire hors de la fonction : createAuth partage ses options entre instances)
 *   - defineHttpDriver({ request({ url, method, data, headers }) { … } }) : un fetch() en JSON qui lève
 *     ErreurApi.depuisReponse(reponse) si !reponse.ok, et renvoie { status, statusText, headers, data }.
 *     Pourquoi pas le driver fourni (vue-auth3/drivers/http/fetch) ? Lisez son code dans node_modules.
 *   - defineAuthDriver({ request, response }) : request ajoute l'en-tête Authorization: Bearer <jeton> ;
 *     response renvoie data.accessToken, et range data.refreshToken avec auth.token('auth_refresh', …, true).
 *
 * TODO 2 — createAuth({ drivers, stores, loginData, registerData, logoutData, fetchData, refreshToken })
 *   - stores: ['storage'] et staySignedIn: false (sinon : cookie, et jeton d'accès dans localStorage) ;
 *   - loginData / registerData : url, keyUser: 'user' (l'utilisateur est dans la réponse), fetchUser: false ;
 *   - refreshToken : url '/api/auth/refresh', method 'POST', enabled: false, interval: false ;
 *   - pas de plugins.router : on garde notre guard (src/router/index.ts), qui ne dépend que du contrat.
 *
 * TODO 3 — Le contrat (src/modules/auth/contrat.ts), sur le modèle d'auth-maison.ts
 *   - utilisateur, estConnecte, aLeRole : bibliotheque.check(), bibliotheque.user(), bibliotheque.check(role) ;
 *   - connexion, inscription, deconnexion : bibliotheque.login(), .register(), .logout() ;
 *   - requete : bibliotheque.http({ url, method, data, signal }) ; sur une ErreurApi 401, rafraîchir avec
 *     bibliotheque.refresh({ data: { refreshToken } }) puis rejouer. vue-auth3 ne le fait pas pour vous ;
 *   - pret : rouvrir la session au chargement si un jeton de rafraîchissement est conservé ;
 *   - install(app) : app.use(bibliotheque) et app.provide(CLE_AUTH, auth).
 */
export function creerAuthVueAuth3(router: Router): ImplementationAuth {
  throw new Error(`creerAuthVueAuth3 n'est pas encore écrite (routeur reçu : ${router.options.history.base}).`)
}
