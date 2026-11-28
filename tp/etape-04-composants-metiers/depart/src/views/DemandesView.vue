<script setup lang="ts">
import { storeToRefs } from 'pinia'
import type { DsfrDataTableColumn } from '@gouvminint/vue-dsfr'
import { useAuth } from '@/modules/auth'
import {
  formaterDate,
  libelleCategorie,
  LIBELLES_STATUT,
  StatutBadge,
  useDemandesStore,
  type Demande,
  type StatutDemande,
} from '@/modules/demandes'
import { usePreferencesStore } from '@/modules/preferences'

const { utilisateur } = useAuth()
const demandesStore = useDemandesStore()
const { demandes, chargement, erreur, nombreEnAttente } = storeToRefs(demandesStore)
const { filtreStatut } = storeToRefs(usePreferencesStore())

// #region colonnes
const COLONNES: DsfrDataTableColumn[] = [
  { key: 'titre', label: 'Titre', isHeader: true }, // <th scope="row"> : chaque ligne est nommée par son titre
  { key: 'categorie', label: 'Catégorie' },
  { key: 'statut', label: 'Statut' },
  { key: 'creeeLe', label: 'Créée le' },
]

// #endregion colonnes

const optionsFiltre = [
  { value: '', text: 'Tous les statuts' },
  ...(Object.entries(LIBELLES_STATUT) as [StatutDemande, string][]).map(([value, text]) => ({ value, text })),
]
</script>

<!-- TODO 4 — Utiliser les composants métiers (tests : src/App.test.ts)
     - remplacez le <DsfrSelect> par <FiltreDemandes v-model:statut="filtreStatut" v-model:recherche="recherche" /> ;
     - filtrez localement par la recherche (computed sur demandes), et calculez la légende sur ce résultat ;
     - remplacez le <DsfrDataTable> par <TableauDonnees> avec des Colonne<Demande>[] :
       dans son slot #cellule="{ cle, ligne }", `cle` n'accepte que des propriétés de Demande. -->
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
    <!-- #region tableau -->
    <DsfrDataTable
      :title="`${demandes.length} demande(s), dont ${nombreEnAttente} en attente`"
      :columns="COLONNES"
      :rows="demandes"
      row-key="id"
    >
      <template #cell="{ colKey, cell, row }">
        <RouterLink v-if="colKey === 'titre'" :to="{ name: 'demande', params: { id: row.id } }">
          {{ cell }}
        </RouterLink>
        <StatutBadge v-else-if="colKey === 'statut'" :statut="row.statut" small />
        <template v-else-if="colKey === 'categorie'">{{ libelleCategorie(row.categorie) }}</template>
        <template v-else-if="colKey === 'creeeLe'">{{ formaterDate(row.creeeLe) }}</template>
      </template>
    </DsfrDataTable>
    <!-- #endregion tableau -->
  </template>
</template>
