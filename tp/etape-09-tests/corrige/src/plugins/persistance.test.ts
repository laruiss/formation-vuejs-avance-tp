import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, defineStore, setActivePinia } from 'pinia'
import { createApp, nextTick, ref } from 'vue'
import { persistance, PREFIXE_STOCKAGE } from './persistance'

const useStoreTest = defineStore(
  'test',
  () => {
    const garde = ref('initial')
    const oublie = ref('initial')
    return { garde, oublie }
  },
  { persist: { cles: ['garde'] } },
)

function nouvellePinia() {
  const pinia = createPinia()
  pinia.use(persistance)
  // Piège : Pinia n'applique ses plugins qu'une fois installée dans une application.
  createApp({}).use(pinia)
  setActivePinia(pinia)
}

describe('plugin persistance', () => {
  beforeEach(() => localStorage.clear())

  it('sauvegarde uniquement les clés listées', async () => {
    nouvellePinia()
    const store = useStoreTest()
    store.garde = 'modifié'
    store.oublie = 'modifié'
    await nextTick()
    expect(JSON.parse(localStorage.getItem(PREFIXE_STOCKAGE + 'test')!)).toEqual({ garde: 'modifié' })
  })

  it('restaure l’état sauvegardé au démarrage', () => {
    localStorage.setItem(PREFIXE_STOCKAGE + 'test', JSON.stringify({ garde: 'sauvegardé' }))
    nouvellePinia()
    expect(useStoreTest().garde).toBe('sauvegardé')
  })

  it('ignore une sauvegarde illisible', () => {
    localStorage.setItem(PREFIXE_STOCKAGE + 'test', '{pas du json')
    nouvellePinia()
    expect(useStoreTest().garde).toBe('initial')
    expect(localStorage.getItem(PREFIXE_STOCKAGE + 'test')).toBeNull()
  })
})
