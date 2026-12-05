<script setup lang="ts">
import { computed } from 'vue'
import { useAuth } from '@/modules/auth'
import { ErreurApi, useRequete } from '@/modules/commun'
import { creerApiDemandes, formaterDate, libelleCategorie, StatutBadge } from '@/modules/demandes'
import { ri } from '@/icones'

const { id } = defineProps<{ id: number }>()

const api = creerApiDemandes(useAuth())
// Recharge si l'id change (navigation d'une demande à l'autre sans démonter la vue).
const { donnees: demande, chargement, erreur } = useRequete((n: number, signal) => api.detail(n, signal), () => id)

const filAriane = computed(() => [
  { to: { name: 'accueil' }, text: 'Accueil' },
  { to: { name: 'demandes' }, text: 'Mes demandes' },
  { text: demande.value?.titre ?? 'Demande' }, // page courante : sans lien
])

// #region erreur
/** Titre de la page et explication, selon le statut HTTP renvoyé par l'API. */
const ECHECS: Record<number, { titre: string; detail: string }> = {
  404: {
    titre: 'Demande introuvable',
    detail: 'Cette demande n’existe pas ou a été supprimée.',
  },
  403: {
    titre: 'Accès refusé',
    detail: 'Cette demande a été créée par un autre agent.',
  },
}

const echec = computed(() => {
  const status = erreur.value instanceof ErreurApi ? erreur.value.status : 0
  return ECHECS[status] ?? { titre: 'Chargement impossible', detail: erreur.value?.message ?? '' }
})
// #endregion erreur
</script>

<template>
  <!-- #region fil-ariane -->
  <!-- Page de second niveau : le fil d'Ariane remplace le lien « Retour ». -->
  <DsfrBreadcrumb :links="filAriane" />
  <!-- #endregion fil-ariane -->

  <p v-if="chargement" role="status">Chargement de la demande…</p>
  <template v-else-if="erreur">
    <h1>{{ echec.titre }}</h1>
    <DsfrAlert type="error" :description="echec.detail" small />
  </template>
  <!-- #region detail -->
  <article v-else-if="demande">
    <h1>{{ demande.titre }}</h1>
    <StatutBadge :statut="demande.statut" />

    <dl class="informations fr-mt-3w fr-p-3w">
      <dt><VIcon :name="ri.folderLine" /> Catégorie</dt>
      <dd>{{ libelleCategorie(demande.categorie) }}</dd>
      <dt><VIcon :name="ri.calendarLine" /> Créée le</dt>
      <dd>{{ formaterDate(demande.creeeLe) }}</dd>
      <dt><VIcon :name="ri.fileList3Line" /> Description</dt>
      <dd>{{ demande.description || 'Aucune description.' }}</dd>
    </dl>
  </article>
  <!-- #endregion detail -->
</template>

<!-- #region style -->
<style scoped>
/* Uniquement des tokens DSFR : les couleurs suivent le thème (clair ou sombre, jour 3). */
.informations {
  background-color: var(--background-alt-grey);
  border-left: 4px solid var(--border-default-blue-france);
}
.informations dt {
  color: var(--text-mention-grey);
}
.informations dd {
  margin: 0 0 1rem;
  color: var(--text-title-grey);
}
</style>
<!-- #endregion style -->
