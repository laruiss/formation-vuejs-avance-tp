import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useAuth } from '@/modules/auth'
import { useRequete } from '@/modules/commun'
import { usePreferencesStore } from '@/modules/preferences'
import { creerApiDemandes } from './api'
import type { NouvelleDemande, StatutDemande } from './types'

// #region store
// #region dependances
export const useDemandesStore = defineStore('demandes', () => {
  // Un setup store peut utiliser inject() (ici via useAuth) et d'autres stores.
  const auth = useAuth()
  const api = creerApiDemandes(auth)
  const preferences = usePreferencesStore()

  // Un composable dans un store : la liste se recharge seule quand le filtre change,
  // ou quand un autre utilisateur se connecte (jour 4). Personne de connecté : liste vide.
  const liste = useRequete(
    ({ statut, connecte }: { statut: StatutDemande | null; connecte: number | undefined }, signal) =>
      connecte ? api.lister(statut, signal) : Promise.resolve([]),
    () => ({ statut: preferences.filtreStatut, connecte: auth.utilisateur.value?.id }),
  )
  // #endregion dependances

  // #region exposition
  // #region calculs-actions
  const demandes = computed(() => liste.donnees.value ?? [])
  const nombreEnAttente = computed(() => demandes.value.filter((d) => d.statut === 'en_attente').length)

  async function creer(nouvelle: NouvelleDemande) {
    const demande = await api.creer(nouvelle)
    await liste.recharger()
    return demande
  }

  async function changerStatut(id: number, statut: 'validee' | 'refusee') {
    await api.changerStatut(id, statut)
    await liste.recharger()
  }
  // #endregion calculs-actions

  return {
    demandes,
    nombreEnAttente,
    chargement: liste.chargement,
    erreur: liste.erreur,
    recharger: liste.recharger,
    creer,
    changerStatut,
  }
  // #endregion exposition
})
// #endregion store
