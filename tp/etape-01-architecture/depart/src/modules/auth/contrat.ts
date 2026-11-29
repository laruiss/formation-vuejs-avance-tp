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
  // TODO 2 — provide / inject (tests : src/modules/auth/contrat.test.ts)
  // Récupérez l'implémentation fournie par l'application (inject + CLE_AUTH).
  // Si aucune n'a été fournie, levez une erreur qui explique quoi ajouter dans main.ts.
  // (main.ts fournit déjà l'implémentation provisoire avec app.provide.)
  return inject(CLE_AUTH)!
}
// #endregion useAuth
