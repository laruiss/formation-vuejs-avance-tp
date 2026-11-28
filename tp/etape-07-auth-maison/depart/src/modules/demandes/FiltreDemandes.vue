<script setup lang="ts">
import { LIBELLES_STATUT, type StatutDemande } from './types'

// #region modeles
// Deux v-model sur un même composant : v-model:statut et v-model:recherche.
const statut = defineModel<StatutDemande | null>('statut', { required: true })
const recherche = defineModel<string>('recherche', { default: '' })
// #endregion modeles

const OPTIONS = [
  { value: '', text: 'Tous les statuts' },
  ...(Object.entries(LIBELLES_STATUT) as [StatutDemande, string][]).map(([value, text]) => ({ value, text })),
]
</script>

<template>
  <div class="fr-grid-row fr-grid-row--gutters fr-grid-row--bottom">
    <div class="fr-col-12 fr-col-md-4">
      <DsfrSelect
        :model-value="statut ?? ''"
        label="Filtrer par statut"
        :options="OPTIONS"
        @update:model-value="statut = ($event as StatutDemande) || null"
      />
    </div>
    <div class="fr-col-12 fr-col-md-8">
      <DsfrInput
        :model-value="recherche"
        label="Rechercher dans les titres"
        label-visible
        type="search"
        @update:model-value="recherche = String($event ?? '')"
      />
    </div>
  </div>
</template>
