import { defineStore } from 'pinia'
import { ref } from 'vue'

export type TypeAnnonce = 'success' | 'info' | 'warning' | 'error'

// #region store
/** Un message à afficher (et annoncer) sur la page suivante. */
export const useAnnoncesStore = defineStore('annonces', () => {
  const annonce = ref<{ type: TypeAnnonce; message: string } | null>(null)

  function annoncer(type: TypeAnnonce, message: string) {
    annonce.value = { type, message }
  }
  function effacer() {
    annonce.value = null
  }

  return { annonce, annoncer, effacer }
})
// #endregion store
