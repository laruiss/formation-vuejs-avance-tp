<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuth } from '@/modules/auth'
import { TableauDonnees, type Colonne } from '@/modules/commun'
import {
  FiltreDemandes,
  formaterDate,
  libelleCategorie,
  StatutBadge,
  useDemandesStore,
  type Demande,
} from '@/modules/demandes'
import { usePreferencesStore } from '@/modules/preferences'

const { utilisateur } = useAuth()
const demandesStore = useDemandesStore()
const { demandes, chargement, erreur } = storeToRefs(demandesStore)
const { filtreStatut } = storeToRefs(usePreferencesStore())

// La recherche filtre localement la liste déjà chargée (le statut, lui, est filtré par l'API).
const recherche = ref('')
const affichees = computed(() => {
  const texte = recherche.value.trim().toLocaleLowerCase('fr')
  return texte ? demandes.value.filter((d) => d.titre.toLocaleLowerCase('fr').includes(texte)) : demandes.value
})
const enAttente = computed(() => affichees.value.filter((d) => d.statut === 'en_attente').length)

// #region colonnes
const COLONNES: Colonne<Demande>[] = [
  { cle: 'titre', libelle: 'Titre', enTete: true },
  { cle: 'categorie', libelle: 'Catégorie' },
  { cle: 'statut', libelle: 'Statut' },
  { cle: 'creeeLe', libelle: 'Créée le' },
]
// #endregion colonnes
</script>

<template>
  <h1>Mes demandes</h1>
  <p v-if="utilisateur">Connecté en tant que {{ utilisateur.nom }}.</p>
  <RouterLink :to="{ name: 'nouvelle-demande' }" class="fr-btn fr-icon-add-line fr-btn--icon-left fr-mb-3w">
    Nouvelle demande
  </RouterLink>

  <!-- #region filtre -->
  <FiltreDemandes v-model:statut="filtreStatut" v-model:recherche="recherche" />
  <!-- #endregion filtre -->

  <p v-if="chargement" role="status">Chargement des demandes…</p>
  <!-- TODO 1 — Réessayer (tests : src/retours.test.ts)
       Sous l'alerte d'erreur, un bouton secondaire « Réessayer » (icône fr-icon-refresh-line) qui relance
       le chargement : demandesStore.recharger(). Testez avec ?erreur=demandes.lister dans l'URL. -->
  <DsfrAlert v-else-if="erreur" type="error" title="Chargement impossible" :description="erreur.message" />
  <template v-else>
    <!-- #region tableau -->
    <TableauDonnees
      :titre="`${affichees.length} demande(s), dont ${enAttente} en attente`"
      :colonnes="COLONNES"
      :lignes="affichees"
      cle-ligne="id"
    >
      <!-- `ligne` est une Demande : autocomplétion et vérification, sans conversion -->
      <template #cellule="{ cle, ligne }">
        <RouterLink v-if="cle === 'titre'" :to="{ name: 'demande', params: { id: ligne.id } }">
          {{ ligne.titre }}
        </RouterLink>
        <StatutBadge v-else-if="cle === 'statut'" :statut="ligne.statut" small />
        <template v-else-if="cle === 'categorie'">{{ libelleCategorie(ligne.categorie) }}</template>
        <template v-else-if="cle === 'creeeLe'">{{ formaterDate(ligne.creeeLe) }}</template>
      </template>
    </TableauDonnees>
    <!-- #endregion tableau -->
  </template>
</template>
