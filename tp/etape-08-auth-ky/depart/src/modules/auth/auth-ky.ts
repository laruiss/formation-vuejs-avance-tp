import type { Router } from 'vue-router'
import type { ImplementationAuth } from './contrat'

/**
 * Exercice 12 (jour 4 bis) : réécrire le module d'authentification avec ky (https://github.com/sindresorhus/ky).
 *
 * Point de départ : l'application fonctionne avec auth-maison.ts, et tous les tests passent.
 * Quand ce fichier est prêt, changez UNE ligne dans ./index.ts :
 *   export { creerAuthKy as creerAuth } from './auth-ky'
 * Les mêmes tests doivent passer, sans modifier aucun autre fichier de l'application.
 *
 * Gardez d'auth-maison.ts l'état et la session (utilisateur, jetonAcces, ouvrirSession, fermerSession,
 * rafraichir, pret) : ky remplace seulement l'enveloppe de fetch.
 *
 * Imports utiles :
 *   import { computed, ref } from 'vue'
 *   import ky, { HTTPError } from 'ky'
 *   import { ErreurApi } from '@/modules/commun'
 *   import { CLE_AUTH } from './contrat'
 *   import type { ReponseJetons, Utilisateur } from './types'
 *
 * TODO 1 — Deux instances ky.create(), avec baseUrl: location.origin (sinon Vitest refuse « /api/… ») :
 *   - `publique` pour login, register, refresh et logout : retry: 0 ;
 *   - `api` pour les appels protégés : retry: { limit: 1, statusCodes: [] } (pas de nouvel essai automatique
 *     sur les erreurs 5xx : seulement celui que demandera le hook du TODO 2).
 *   Pour les deux, un hook beforeError qui convertit une HTTPError en ErreurApi (le corps est dans error.data).
 *
 * TODO 2 — Les hooks de `api` (ky 2 : chaque hook reçoit un objet, par exemple { request, response, retryCount }) :
 *   - beforeRequest : ajouter l'en-tête Authorization: Bearer <jeton> ;
 *   - afterResponse : sur un 401 (retryCount 0, utilisateur connecté), rafraîchir puis renvoyer
 *     ky.retry({ request: new Request(request, { headers }), delay: 0 }) avec le nouveau jeton dans headers ;
 *     si le rafraîchissement échoue, aller à la connexion (même redirection qu'en version maison).
 *     Piège : si le jeton de la requête n'est plus le jeton courant, une autre requête l'a déjà renouvelé :
 *     rejouer sans rafraîchir.
 *
 * TODO 3 — Le contrat : requete() appelle `api` (méthode, corps, signal, Content-Type JSON) et renvoie le JSON
 *   (rien pour un 204) ; connexion, inscription, deconnexion et rafraichir passent par `publique`
 *   (option `json` pour le corps, puis .json<ReponseJetons>()).
 */
export function creerAuthKy(router: Router): ImplementationAuth {
  throw new Error(`creerAuthKy n'est pas encore écrite (routeur reçu : ${router.options.history.base}).`)
}
