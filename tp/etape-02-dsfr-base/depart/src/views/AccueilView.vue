<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAuth } from '@/modules/auth'
import {
  formaterDate,
  libelleCategorie,
  LIBELLES_STATUT,
  StatutBadge,
  useDemandesStore,
  type StatutDemande,
} from '@/modules/demandes'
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

  <div class="fr-grid-row fr-grid-row--gutters fr-grid-row--bottom">
    <div class="fr-col-12 fr-col-md-4">
      <DsfrSelect
        :model-value="filtreStatut ?? ''"
        label="Filtrer par statut"
        :options="optionsFiltre"
        @update:model-value="filtreStatut = ($event as StatutDemande) || null"
      />
    </div>
  </div>

  <p v-if="chargement" role="status">Chargement des demandes…</p>
  <DsfrAlert v-else-if="erreur" type="error" title="Chargement impossible" :description="erreur.message" />
  <template v-else>
    <!-- TODO 4 — Tableau DSFR (tests : src/App.test.ts)
         Remplacez cette liste par un <DsfrDataTable> : légende « N demande(s), dont M en attente »,
         colonnes Titre (isHeader), Catégorie, Statut, Créée le (type DsfrDataTableColumn[]), rows = demandes,
         row-key="id". Dans le slot #cell="{ colKey, cell, row }" : le titre est un lien vers la route
         'demande', le statut un <StatutBadge small>, la catégorie passe par libelleCategorie, la date par
         formaterDate. `row` est une Demande (DsfrDataTable est générique). -->
    <p>{{ demandes.length }} demande(s), dont {{ nombreEnAttente }} en attente.</p>
    <ul>
      <li v-for="demande in demandes" :key="demande.id">
        <strong>{{ demande.titre }}</strong> — {{ LIBELLES_STATUT[demande.statut] }}
      </li>
    </ul>
  </template>
</template>
