import type { PiniaPluginContext, StateTree } from 'pinia'

// #region typage
export interface OptionsPersistance<S extends StateTree> {
  /** Clés de l'état à sauvegarder (les autres ne quittent jamais la mémoire). */
  cles: (keyof S & string)[]
  /** localStorage par défaut. */
  stockage?: Storage
}

// Ajoute l'option `persist` à defineStore (clés de l'état autocomplétées).
declare module 'pinia' {
  export interface DefineStoreOptionsBase<S extends StateTree, Store> {
    persist?: OptionsPersistance<S>
  }
}
// #endregion typage

export const PREFIXE_STOCKAGE = 'gestion-demandes:'

// #region plugin
/** Plugin Pinia : restaure au démarrage puis sauvegarde à chaque changement les clés listées dans `persist`. */
export function persistance({ store, options }: PiniaPluginContext): void {
  // TODO 3 — Pinia (tests : src/plugins/persistance.test.ts)
  // 1. Si le store n'a pas d'option `persist`, ne rien faire.
  // 2. Au démarrage : relire `PREFIXE_STOCKAGE + store.$id` dans le stockage et l'appliquer avec store.$patch.
  //    Un contenu illisible est supprimé.
  // 3. À chaque changement (store.$subscribe, { detached: true }) : sauvegarder uniquement les clés listées.
  // Puis ajoutez l'option `persist` au store des préférences (src/modules/preferences/store.ts).
}
// #endregion plugin
