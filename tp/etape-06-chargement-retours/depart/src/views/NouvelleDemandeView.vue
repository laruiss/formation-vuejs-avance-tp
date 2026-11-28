<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { FormulaireDemande, useDemandesStore, type NouvelleDemande } from '@/modules/demandes'
import { useAnnoncesStore } from '@/modules/annonces'

const router = useRouter()
const demandesStore = useDemandesStore()
const annonces = useAnnoncesStore()

const FIL_ARIANE = [
  { to: { name: 'accueil' }, text: 'Accueil' },
  { to: { name: 'demandes' }, text: 'Mes demandes' },
  { text: 'Nouvelle demande' },
]

// #region creation
const enCours = ref(false)
const erreurEnvoi = ref<string | null>(null)

async function creer(nouvelle: NouvelleDemande) {
  enCours.value = true
  erreurEnvoi.value = null
  try {
    const demande = await demandesStore.creer(nouvelle)
    await router.push({ name: 'demande', params: { id: demande.id } })
    // TODO 2 — Annoncer « Votre demande a été enregistrée. » (type success) avec le store `annonces`.
    // Pourquoi APRÈS router.push ? Regardez dans App.vue ce qui se passe à chaque navigation.
  } catch (e) {
    erreurEnvoi.value = e instanceof Error ? e.message : 'Erreur inconnue.'
  } finally {
    enCours.value = false
  }
}
// #endregion creation
</script>

<template>
  <DsfrBreadcrumb :links="FIL_ARIANE" />
  <h1>Nouvelle demande</h1>
  <p class="fr-text--sm">Tous les champs sont obligatoires, sauf mention contraire.</p>

  <DsfrAlert v-if="erreurEnvoi" type="error" title="Envoi impossible" :description="erreurEnvoi" alert class="fr-mb-4w" />
  <FormulaireDemande :en-cours="enCours" @envoyer="creer" />
</template>
