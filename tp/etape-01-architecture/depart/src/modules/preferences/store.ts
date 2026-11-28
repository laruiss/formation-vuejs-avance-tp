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
  // TODO 3 bis : rendre filtreStatut et affichageCompact persistants (option `persist`).
)
// #endregion store
