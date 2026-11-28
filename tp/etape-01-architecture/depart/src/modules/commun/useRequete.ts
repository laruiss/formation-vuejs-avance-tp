import { getCurrentScope, onScopeDispose, ref, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue'

export interface OptionsRequete {
  /** Lancer la requête tout de suite (par défaut : oui). */
  immediat?: boolean
}

// #region signature
/**
 * Exécute un appel asynchrone et expose son état réactif.
 *
 * - relance automatiquement l'appel quand `parametres` change (ref, computed ou getter) ;
 * - annule l'appel précédent (AbortSignal) : une réponse périmée n'écrase jamais une plus récente ;
 * - annule l'appel en cours quand le composant (ou le store) qui l'utilise est détruit.
 */
export function useRequete<T, P = void>(
  appel: (parametres: P, signal: AbortSignal) => Promise<T>,
  parametres?: MaybeRefOrGetter<P>,
  options: OptionsRequete = {},
) {
  // #endregion signature
  const donnees = shallowRef<T>()
  const erreur = shallowRef<Error | null>(null)
  const chargement = ref(false)

  // TODO 1 — Composition API (tests : src/modules/commun/useRequete.test.ts)
  // 1. recharger() : passe `chargement` à true, appelle `appel(toValue(parametres), signal)`,
  //    range le résultat dans `donnees` ou l'erreur dans `erreur`, puis repasse `chargement` à false.
  // 2. Annulez l'appel précédent avec un AbortController : une réponse périmée ne doit jamais
  //    écraser une réponse plus récente.
  // 3. Relancez automatiquement quand `parametres` change (watch + toValue), immédiatement
  //    sauf si options.immediat === false.
  // 4. Annulez l'appel en cours quand le scope est détruit (getCurrentScope / onScopeDispose).
  async function recharger(): Promise<T | undefined> {
    return undefined
  }

  function annuler(): void {}

  return { donnees, erreur, chargement, recharger, annuler }
}
