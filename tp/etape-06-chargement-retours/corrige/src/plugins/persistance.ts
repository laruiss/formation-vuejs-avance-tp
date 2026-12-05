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
  const config = options.persist
  if (!config) return

  const stockage = config.stockage ?? localStorage
  const cle = PREFIXE_STOCKAGE + store.$id

  // #region restaurer
  const sauvegarde = stockage.getItem(cle)
  if (sauvegarde) {
    try {
      store.$patch(JSON.parse(sauvegarde))
    } catch {
      stockage.removeItem(cle) // contenu illisible : on repart de l'état initial
    }
  }
  // #endregion restaurer

  // #region sauvegarder
  store.$subscribe(
    (_mutation, state) => {
      const extrait = Object.fromEntries(config.cles.map((k) => [k, state[k]]))
      stockage.setItem(cle, JSON.stringify(extrait))
    },
    { detached: true }, // continue même si le composant qui a créé le store est démonté
  )
  // #endregion sauvegarder
}
// #endregion plugin
