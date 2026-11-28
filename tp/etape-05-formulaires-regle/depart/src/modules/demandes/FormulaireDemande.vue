<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRegle } from '@regle/core'
import { maxLength, minLength, required, withAsync, withMessage } from '@regle/rules'
import { useAuth } from '@/modules/auth'
import { creerApiDemandes } from './api'
import { CATEGORIES, type NouvelleDemande } from './types'

const emit = defineEmits<{ envoyer: [demande: NouvelleDemande] }>()
const { enCours = false } = defineProps<{ enCours?: boolean }>()

const api = creerApiDemandes(useAuth())

// #region etat
const formulaire = reactive({ titre: '', categorie: '', description: '' })
// #endregion etat

// TODO 1 — Règles RegleJS (tests : src/views/NouvelleDemandeView.test.ts)
// - titre : obligatoire, 5 caractères minimum, et disponible (règle asynchrone : api.titreDisponible) ;
// - categorie : obligatoire ;
// - description : 500 caractères maximum.
// Messages en français avec withMessage. Options : validation au premier blur ({ autoDirty: false, lazy: true }).
const { r$ } = useRegle(formulaire, {})

const envoiRefuse = ref(false)

// TODO 3 — Soumission : r$.$validate() marque tous les champs et attend les règles async.
// Si valide : émettre 'envoyer' avec les données ; sinon : afficher l'alerte (envoiRefuse).
async function soumettre() {}
</script>

<template>
  <!-- #region template -->
  <form novalidate @submit.prevent="soumettre">
    <DsfrAlert
      v-if="envoiRefuse"
      type="error"
      title="Le formulaire contient des erreurs"
      description="Corrigez les champs signalés, puis envoyez à nouveau."
      alert
      class="fr-mb-4w"
    />

    <!-- #region champ-titre -->
    <DsfrInputGroup
      v-model="r$.titre.$value"
      label="Titre de la demande"
      label-visible
      hint="5 caractères minimum"
      :error-message="r$.titre.$errors"
      @blur="r$.titre.$touch()"
    />
    <!-- #endregion champ-titre -->
    <!-- TODO 2 — Champs « Catégorie » (DsfrSelect, options CATEGORIES, premier message : $errors[0]) et
         « Description » (DsfrInputGroup is-textarea, « Facultative, 500 caractères maximum »),
         reliés à r$ comme le titre ci-dessus. -->

    <DsfrButton type="submit" label="Envoyer la demande" :disabled="r$.$pending || enCours" />
  </form>
  <!-- #endregion template -->
</template>
