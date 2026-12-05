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
  // #region etat
  const donnees = shallowRef<T>()       // remplacée en bloc à chaque réponse
  const erreur = shallowRef<Error | null>(null)
  const chargement = ref(false)
  let controleur: AbortController | null = null // appel en cours (pas besoin d'être réactif)
  // #endregion etat

  // #region recharger
  async function recharger(): Promise<T | undefined> {
    controleur?.abort()
    const courant = new AbortController()
    controleur = courant
    chargement.value = true
    erreur.value = null
    try {
      const resultat = await appel(toValue(parametres) as P, courant.signal)
      if (courant.signal.aborted) return undefined // un appel plus récent a pris le relais
      donnees.value = resultat
      return resultat
    } catch (e) {
      if (courant.signal.aborted) return undefined
      erreur.value = e instanceof Error ? e : new Error(String(e))
      return undefined
    } finally {
      if (controleur === courant) {
        chargement.value = false
        controleur = null
      }
    }
  }
  // #endregion recharger

  // #region cablage
  function annuler(): void {
    controleur?.abort()
    controleur = null
    chargement.value = false
  }

  // Relance à chaque changement de `parametres` (deep : un objet modifié en place compte aussi).
  watch(() => toValue(parametres), () => void recharger(), {
    immediate: options.immediat ?? true,
    deep: true,
  })

  if (getCurrentScope()) onScopeDispose(annuler)
  // #endregion cablage

  return { donnees, erreur, chargement, recharger, annuler }
}
