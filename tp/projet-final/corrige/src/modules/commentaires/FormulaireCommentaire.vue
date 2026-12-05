<script setup lang="ts">
import { reactive } from 'vue'
import { useRegle } from '@regle/core'
import { maxLength, required, withMessage } from '@regle/rules'
import { LONGUEUR_MAX_COMMENTAIRE } from './types'

/** « 1 000 » : séparateur des milliers à la française. */
const MAXIMUM = LONGUEUR_MAX_COMMENTAIRE.toLocaleString('fr-FR')

const emit = defineEmits<{ envoyer: [texte: string] }>()
const { enCours = false } = defineProps<{ enCours?: boolean }>()

// #region regles
const formulaire = reactive({ texte: '' })
const { r$ } = useRegle(
  formulaire,
  {
    texte: {
      required: withMessage(required, 'Écrivez votre commentaire.'),
      maxLength: withMessage(maxLength(LONGUEUR_MAX_COMMENTAIRE), `${MAXIMUM} caractères maximum.`),
    },
  },
  { autoDirty: false, lazy: true },
)
// #endregion regles

async function soumettre() {
  const { valid, data } = await r$.$validate()
  if (valid && data.texte) emit('envoyer', data.texte.trim())
}

/** Appelée par le parent une fois le commentaire enregistré. */
function vider() {
  r$.$reset({ toInitialState: true })
}
defineExpose({ vider })
</script>

<template>
  <form novalidate @submit.prevent="soumettre">
    <DsfrInputGroup
      v-model="r$.texte.$value"
      label="Votre commentaire"
      label-visible
      :hint="`${MAXIMUM} caractères maximum`"
      is-textarea
      :error-message="r$.texte.$errors"
      @blur="r$.texte.$touch()"
    />
    <DsfrButton type="submit" :label="enCours ? 'Envoi en cours…' : 'Ajouter le commentaire'" :disabled="enCours" />
  </form>
</template>
