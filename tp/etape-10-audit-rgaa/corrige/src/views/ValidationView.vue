<script setup lang="ts">
import { computed } from 'vue'
import { useAuth } from '@/modules/auth'
import { TableauDonnees, useRequete, type Colonne } from '@/modules/commun'
import { creerApiDemandes, formaterDate, libelleCategorie, type Demande } from '@/modules/demandes'

// Page réservée aux administrateurs (meta.roles) : la liste des demandes en attente.
const api = creerApiDemandes(useAuth())
const { donnees, chargement, erreur, recharger } = useRequete((_: void, signal) => api.lister('en_attente', signal))
const enAttente = computed(() => donnees.value ?? [])

const COLONNES: Colonne<Demande>[] = [
  { cle: 'titre', libelle: 'Titre', enTete: true },
  { cle: 'categorie', libelle: 'Catégorie' },
  { cle: 'creeeLe', libelle: 'Créée le' },
]
</script>

<template>
  <h1>Demandes à valider</h1>

  <p v-if="chargement" role="status">Chargement des demandes…</p>
  <template v-else-if="erreur">
    <DsfrAlert type="error" title="Chargement impossible" title-tag="h2" :description="erreur.message" class="fr-mb-2w" />
    <DsfrButton label="Réessayer" secondary icon="fr-icon-refresh-line" @click="recharger()" />
  </template>
  <p v-else-if="enAttente.length === 0">Aucune demande en attente.</p>
  <TableauDonnees
    v-else
    :titre="`${enAttente.length} demande(s) en attente`"
    :colonnes="COLONNES"
    :lignes="enAttente"
    cle-ligne="id"
  >
    <template #cellule="{ cle, ligne }">
      <RouterLink v-if="cle === 'titre'" :to="{ name: 'demande', params: { id: ligne.id } }">
        {{ ligne.titre }}
      </RouterLink>
      <template v-else-if="cle === 'categorie'">{{ libelleCategorie(ligne.categorie) }}</template>
      <template v-else-if="cle === 'creeeLe'">{{ formaterDate(ligne.creeeLe) }}</template>
    </template>
  </TableauDonnees>
</template>
