import { inject, type ComputedRef, type InjectionKey } from 'vue'
import type { Role, Utilisateur } from './types'

// #region contrat
/**
 * Contrat d'authentification : tout le reste de l'application ne dépend QUE de cette interface.
 * Au jour 1 : une implémentation provisoire. Au jour 4 : une implémentation « maison »,
 * puis éventuellement une bibliothèque : des implémentations interchangeables.
 */
export interface ContratAuth {
  /** En lecture seule : seules connexion() et deconnexion() le modifient. */
  readonly utilisateur: ComputedRef<Utilisateur | null>
  readonly estConnecte: ComputedRef<boolean>
  connexion(email: string, motDePasse: string): Promise<void>
  inscription(nom: string, email: string, motDePasse: string): Promise<void>
  deconnexion(): Promise<void>
  aLeRole(role: Role): boolean
  /** Appel à l'API protégée : ajoute le jeton, décode le JSON, lève une ErreurApi si besoin. */
  requete<T>(chemin: string, options?: RequestInit): Promise<T>
}

export const CLE_AUTH: InjectionKey<ContratAuth> = Symbol('auth')
// #endregion contrat

// #region useAuth
export function useAuth(): ContratAuth {
  const auth = inject(CLE_AUTH)
  if (!auth) {
    throw new Error(
      'useAuth() : aucune implémentation fournie. ' +
        'Ajoutez app.provide(CLE_AUTH, …) dans main.ts.',
    )
  }
  return auth
}
// #endregion useAuth
