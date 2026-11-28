<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuth } from '@/modules/auth'
import { formaterDate, useDemandesStore } from '@/modules/demandes'

const { utilisateur } = useAuth()
const { demandes, nombreEnAttente } = storeToRefs(useDemandesStore())

/** La demande la plus récente, pour une tuile d'accès direct. */
const derniere = computed(() => [...demandes.value].sort((a, b) => b.creeeLe.localeCompare(a.creeeLe))[0])
</script>

<template>
  <h1>Bonjour {{ utilisateur?.nom }}</h1>

  <!-- #region tuiles -->
  <div class="fr-grid-row fr-grid-row--gutters">
    <div class="fr-col-12 fr-col-md-6">
      <DsfrTile
        title="Mes demandes"
        :description="`${demandes.length} demande(s), dont ${nombreEnAttente} en attente`"
        :to="{ name: 'demandes' }"
        title-tag="h4"
      />
    </div>
    <div class="fr-col-12 fr-col-md-6">
      <DsfrTile
        title="Nouvelle demande"
        description="Matériel, accès, logiciel"
        :to="{ name: 'nouvelle-demande' }"
        title-tag="h4"
      />
    </div>
    <div v-if="derniere" class="fr-col-12 fr-col-md-6">
      <DsfrTile
        :title="derniere.titre"
        :description="`Ma dernière demande, du ${formaterDate(derniere.creeeLe)}`"
        :to="{ name: 'demande', params: { id: derniere.id } }"
        title-tag="h4"
      />
    </div>
  </div>
  <!-- #endregion tuiles -->
</template>
