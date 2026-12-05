import { inject, type App, type ComputedRef, type InjectionKey } from 'vue'
import type { Role, Utilisateur } from './types'

// #region contrat
// Contrat d'authentification : tout le reste de l'application ne dépend QUE de cette interface.
// Deux implémentations interchangeables : « maison » (étape 07) et vue-auth3 (étape 08).
export interface ContratAuth {
  /** En lecture seule : seules connexion(), inscription() et deconnexion() le modifient. */
  readonly utilisateur: ComputedRef<Utilisateur | null>
  readonly estConnecte: ComputedRef<boolean>
  /** Résolue quand la session a été restaurée (rechargement de la page) : les guards l'attendent. */
  readonly pret: Promise<void>
  connexion(email: string, motDePasse: string): Promise<void>
  inscription(nom: string, email: string, motDePasse: string): Promise<void>
  deconnexion(): Promise<void>
  aLeRole(role: Role): boolean
  /** Appel à l'API protégée : ajoute le jeton, le rafraîchit si besoin, lève une ErreurApi si l'appel échoue. */
  requete<T>(chemin: string, options?: RequestInit): Promise<T>
}

/** Une implémentation : le contrat, à installer dans l'application avec app.use(). */
export interface ImplementationAuth extends ContratAuth {
  install(app: App): void
}

export const CLE_AUTH: InjectionKey<ContratAuth> = Symbol('auth')
// #endregion contrat

// #region useAuth
export function useAuth(): ContratAuth {
  const auth = inject(CLE_AUTH)
  if (!auth) {
    throw new Error('useAuth() : aucune implémentation fournie. Ajoutez app.use(creerAuth(router)) dans main.ts.')
  }
  return auth
}
// #endregion useAuth
