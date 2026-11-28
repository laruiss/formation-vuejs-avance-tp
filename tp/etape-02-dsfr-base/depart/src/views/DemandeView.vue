<script setup lang="ts">
import { computed } from 'vue'
import { useAuth } from '@/modules/auth'
import { ErreurApi, useRequete } from '@/modules/commun'
import { creerApiDemandes, formaterDate, libelleCategorie, StatutBadge } from '@/modules/demandes'

const { id } = defineProps<{ id: number }>()

const api = creerApiDemandes(useAuth())
// Recharge si l'id change (navigation d'une demande à l'autre sans démonter la vue).
const { donnees: demande, chargement, erreur } = useRequete((n: number, signal) => api.detail(n, signal), () => id)

// TODO 5 — Erreurs accessibles (tests : src/views/DemandeView.test.ts)
// Selon erreur.value.status (ErreurApi) : 404 → « Demande introuvable », 403 → « Accès refusé »,
// avec une explication compréhensible dans `detail` (et non le message technique de l'API).
const echec = computed(() => ({ titre: 'Chargement impossible', detail: erreur.value?.message ?? 'Erreur inconnue.' }))
</script>

<template>
  <!-- Navigation = lien, pas bouton (RGAA) : icône DSFR en CSS, toujours disponible hors ligne. -->
  <RouterLink :to="{ name: 'accueil' }" class="fr-link fr-icon-arrow-left-line fr-link--icon-left">
    Retour à mes demandes
  </RouterLink>

  <p v-if="chargement" role="status">Chargement de la demande…</p>
  <template v-else-if="erreur">
    <h1 class="fr-mt-4w">{{ echec.titre }}</h1>
    <DsfrAlert type="error" :description="echec.detail" small />
  </template>
  <article v-else-if="demande" class="fr-mt-4w">
    <h1>{{ demande.titre }}</h1>
    <!-- TODO 3 (suite) — Complétez le détail avec les composants DSFR :
         - le statut avec <StatutBadge> ;
         - une liste de définitions (<dl>) : catégorie (libelleCategorie), date de création (formaterDate), description ;
         - une icône Remix devant chaque intitulé : <VIcon :name="ri.folderLine" /> (importez ri depuis '@/icones', TODO 1) ;
         - un encadré stylé uniquement avec des tokens DSFR (classe .informations ci-dessous). -->
  </article>
</template>

<style scoped>
/* TODO 3 (suite) — Uniquement des tokens DSFR : fond --background-alt-grey, bordure gauche
   --border-default-blue-france, intitulés en --text-mention-grey, valeurs en --text-title-grey. */
.informations {
}
</style>
