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

// #region regles
const { r$ } = useRegle(
  formulaire,
  {
    titre: {
      required: withMessage(required, 'Le titre est obligatoire.'),
      minLength: withMessage(minLength(5), ({ $params: [min] }) => `Le titre doit contenir au moins ${min} caractères.`),
      disponible: withMessage(
        withAsync(async (valeur: unknown) => typeof valeur !== 'string' || valeur.trim() === '' || api.titreDisponible(valeur)),
        'Une demande porte déjà ce titre.',
      ),
    },
    categorie: {
      required: withMessage(required, 'Choisissez une catégorie.'),
    },
    description: {
      maxLength: withMessage(maxLength(500), ({ $params: [max] }) => `La description ne doit pas dépasser ${max} caractères.`),
    },
  },
  // Validation au premier blur : pas d'erreur pendant la première saisie, ni d'appel API.
  { autoDirty: false, lazy: true },
)
// #endregion regles

// #region soumission
const envoiRefuse = ref(false)

async function soumettre() {
  const { valid, data } = await r$.$validate()
  envoiRefuse.value = !valid
  if (valid) emit('envoyer', data as NouvelleDemande)
}
// #endregion soumission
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
    <DsfrSelect
      v-model="r$.categorie.$value"
      label="Catégorie"
      :options="CATEGORIES"
      :error-message="r$.categorie.$errors[0]"
      @blur="r$.categorie.$touch()"
    />
    <DsfrInputGroup
      v-model="r$.description.$value"
      label="Description"
      label-visible
      hint="Facultative, 500 caractères maximum"
      is-textarea
      :error-message="r$.description.$errors"
      @blur="r$.description.$touch()"
    />

    <!-- TODO 3 — Pendant l'envoi (prop enCours), le bouton affiche « Envoi en cours… » et reste désactivé.
         Testez avec ?latence=1500 dans l'URL. -->
    <DsfrButton type="submit" label="Envoyer la demande" :disabled="r$.$pending || enCours" />
  </form>
  <!-- #endregion template -->
</template>
