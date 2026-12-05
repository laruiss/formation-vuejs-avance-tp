<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAuth } from '@/modules/auth'
import { LIBELLES_STATUT, useDemandesStore, type StatutDemande } from '@/modules/demandes'
import { usePreferencesStore } from '@/modules/preferences'

const { utilisateur } = useAuth()
const demandesStore = useDemandesStore()
const { demandes, chargement, erreur, nombreEnAttente } = storeToRefs(demandesStore)
const { filtreStatut } = storeToRefs(usePreferencesStore())

const optionsFiltre = [
  { value: '', text: 'Tous les statuts' },
  ...(Object.entries(LIBELLES_STATUT) as [StatutDemande, string][]).map(([value, text]) => ({ value, text })),
]
</script>

<template>
  <h1>Mes demandes</h1>
  <p v-if="utilisateur">Connecté en tant que {{ utilisateur.nom }}.</p>

  <DsfrSelect
    :model-value="filtreStatut ?? ''"
    label="Filtrer par statut"
    :options="optionsFiltre"
    @update:model-value="filtreStatut = ($event as StatutDemande) || null"
  />

  <p v-if="chargement" role="status">Chargement des demandes…</p>
  <DsfrAlert v-else-if="erreur" type="error" title="Chargement impossible" :description="erreur.message" />
  <template v-else>
    <p>{{ demandes.length }} demande(s), dont {{ nombreEnAttente }} en attente.</p>
    <ul>
      <li v-for="demande in demandes" :key="demande.id">
        <strong>{{ demande.titre }}</strong> — {{ LIBELLES_STATUT[demande.statut] }}
      </li>
    </ul>
  </template>
</template>
