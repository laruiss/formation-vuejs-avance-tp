<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useAuth } from '@/modules/auth'
import { useRequete } from '@/modules/commun'
import { creerApiCommentaires } from './api'
import { formaterDateHeure } from './affichage'
import FormulaireCommentaire from './FormulaireCommentaire.vue'

const { demandeId } = defineProps<{ demandeId: number }>()

const api = creerApiCommentaires(useAuth())
// #region chargement
const { donnees, chargement, erreur, recharger } = useRequete(
  (id: number, signal) => api.lister(id, signal),
  () => demandeId,
)
const commentaires = computed(() => donnees.value ?? [])
// #endregion chargement

// #region ajout
const formulaire = useTemplateRef('formulaire')
const enCours = ref(false)
const erreurAjout = ref<string | null>(null)
/** Zone d'annonce : présente dès l'affichage, son texte change après un ajout (lu par les lecteurs d'écran). */
const annonce = ref('')

async function ajouter(texte: string) {
  enCours.value = true
  erreurAjout.value = null
  annonce.value = ''
  try {
    const nouveau = await api.ajouter(demandeId, texte)
    donnees.value = [...commentaires.value, nouveau]
    formulaire.value?.vider()
    annonce.value = 'Votre commentaire a été ajouté.'
  } catch (e) {
    erreurAjout.value = e instanceof Error ? e.message : 'Ajout impossible.'
  } finally {
    enCours.value = false
  }
}
// #endregion ajout
</script>

<template>
  <section class="fr-mt-6w" aria-labelledby="titre-commentaires">
    <h2 id="titre-commentaires">Commentaires</h2>

    <p v-if="chargement" role="status">Chargement des commentaires…</p>
    <template v-else-if="erreur">
      <DsfrAlert type="error" title="Chargement impossible" title-tag="h3" :description="erreur.message" class="fr-mb-2w" />
      <DsfrButton label="Réessayer" secondary icon="fr-icon-refresh-line" @click="recharger()" />
    </template>
    <p v-else-if="commentaires.length === 0">Aucun commentaire pour l’instant.</p>
    <!-- #region liste -->
    <ol v-else class="fr-raw-list commentaires">
      <li v-for="commentaire in commentaires" :key="commentaire.id" class="fr-mb-3w">
        <p class="fr-mb-1v">
          <strong>{{ commentaire.auteurNom }}</strong>,
          <time :datetime="commentaire.creeLe">{{ formaterDateHeure(commentaire.creeLe) }}</time>
        </p>
        <p class="fr-mb-0">{{ commentaire.texte }}</p>
      </li>
    </ol>
    <!-- #endregion liste -->

    <!-- #region annonce -->
    <p class="fr-sr-only" role="status">{{ annonce }}</p>
    <!-- #endregion annonce -->
    <DsfrAlert
      v-if="erreurAjout"
      type="error"
      title="Ajout impossible"
      title-tag="h3"
      :description="erreurAjout"
      alert
      class="fr-mb-2w"
    />
    <FormulaireCommentaire ref="formulaire" :en-cours="enCours" @envoyer="ajouter" />
  </section>
</template>

<style scoped>
.commentaires li {
  border-left: 4px solid var(--border-default-grey);
  padding-left: 1rem;
}
</style>
