<script setup lang="ts">
import { computed } from 'vue'

// #region modele
const ouverte = defineModel<boolean>('ouverte', { default: false })
// #endregion modele

// #region theme
// useScheme (VueDsfr, importé automatiquement) : pose data-fr-theme sur <html>
// et mémorise le choix. Les couleurs sombres viennent de scheme.min.css (main.ts).
const schema = useScheme()
const choix = computed({
  get: () => schema?.scheme.value ?? 'system',
  set: (valeur) => schema?.setScheme(String(valeur)), // appliqué dès le choix
})
// #endregion theme

const OPTIONS = [
  { value: 'light', label: 'Thème clair' },
  { value: 'dark', label: 'Thème sombre' },
  { value: 'system', label: 'Système', hint: 'Utilise les paramètres système' },
]
</script>

<template>
  <!-- #region teleport -->
  <!-- La modale est déclarée dans le pied de page, mais rendue directement dans <body> :
       aucun conteneur parent (overflow, z-index, transform) ne peut la couper ou la recouvrir. -->
  <Teleport to="body">
    <DsfrModal :opened="ouverte" title="Paramètres d’affichage" @close="ouverte = false">
      <DsfrRadioButtonSet
        v-model="choix"
        name="theme"
        legend="Choisissez un thème pour personnaliser l’apparence du site."
        :options="OPTIONS"
      />
    </DsfrModal>
  </Teleport>
  <!-- #endregion teleport -->
</template>
