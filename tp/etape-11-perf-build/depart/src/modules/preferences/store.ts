import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { StatutDemande } from '@/modules/demandes/types'

// #region store
export const usePreferencesStore = defineStore(
  'preferences',
  () => {
    const filtreStatut = ref<StatutDemande | null>(null)
    const affichageCompact = ref(false)
    return { filtreStatut, affichageCompact }
  },
  { persist: { cles: ['filtreStatut', 'affichageCompact'] } },
)
// #endregion store
