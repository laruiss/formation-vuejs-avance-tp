import { describe, it, expect, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useRequete } from './useRequete'

/** Promesse résolue à la main, pour contrôler l'ordre des réponses. */
function differee<T>() {
  let resoudre!: (v: T) => void
  const promesse = new Promise<T>((r) => (resoudre = r))
  return { promesse, resoudre }
}

const attendre = () => new Promise((r) => setTimeout(r, 0))

describe('useRequete', () => {
  it('lance l’appel immédiatement et expose les données', async () => {
    const appel = vi.fn(async () => 42)
    const { donnees, chargement } = useRequete(appel)
    expect(chargement.value).toBe(true)
    await attendre()
    expect(donnees.value).toBe(42)
    expect(chargement.value).toBe(false)
  })

  it('expose l’erreur sans la propager', async () => {
    const { erreur, donnees } = useRequete(async () => {
      throw new Error('Échec')
    })
    await attendre()
    expect(erreur.value?.message).toBe('Échec')
    expect(donnees.value).toBeUndefined()
  })

  it('efface l’erreur précédente dès qu’un nouvel appel démarre', async () => {
    const reponse = differee<string>()
    const appel = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('Échec'))
      .mockReturnValueOnce(reponse.promesse)
    const { erreur, chargement, recharger } = useRequete(appel)
    await attendre()
    expect(erreur.value?.message).toBe('Échec')

    const enCours = recharger()
    // Pendant le chargement, l'ancienne erreur ne doit plus s'afficher.
    expect(chargement.value).toBe(true)
    expect(erreur.value).toBeNull()

    reponse.resoudre('ok')
    await enCours
    expect(erreur.value).toBeNull()
  })

  it('relance l’appel quand le paramètre réactif change', async () => {
    const id = ref(1)
    const appel = vi.fn(async (n: number) => n * 10)
    const { donnees } = useRequete(appel, id)
    await attendre()
    id.value = 2
    await nextTick()
    await attendre()
    expect(appel).toHaveBeenCalledTimes(2)
    expect(donnees.value).toBe(20)
  })

  it('ignore la réponse d’un appel périmé (la plus récente gagne)', async () => {
    const lente = differee<string>()
    const rapide = differee<string>()
    const filtre = ref('a')
    const signaux: AbortSignal[] = []
    const { donnees } = useRequete((f: string, signal) => {
      signaux.push(signal)
      return f === 'a' ? lente.promesse : rapide.promesse
    }, filtre)

    filtre.value = 'b'
    await nextTick()
    rapide.resoudre('réponse b')
    await attendre()
    lente.resoudre('réponse a (périmée)')
    await attendre()

    expect(donnees.value).toBe('réponse b')
    expect(signaux[0]?.aborted).toBe(true)
  })

  it('n’appelle pas tout de suite avec immediat: false', async () => {
    const appel = vi.fn(async () => 'ok')
    const { recharger } = useRequete(appel, undefined, { immediat: false })
    expect(appel).not.toHaveBeenCalled()
    expect(await recharger()).toBe('ok')
  })

  it('annule l’appel en cours quand le scope est détruit', async () => {
    const scope = effectScope()
    let signal!: AbortSignal
    scope.run(() => useRequete((_p: void, s) => ((signal = s), new Promise(() => {}))))
    scope.stop()
    expect(signal.aborted).toBe(true)
  })
})
