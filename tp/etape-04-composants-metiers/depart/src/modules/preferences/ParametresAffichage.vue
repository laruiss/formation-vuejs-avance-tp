<script setup lang="ts">
// TODO 3 — Modale téléportée (tests : src/modules/preferences/ParametresAffichage.test.ts)
// - defineModel 'ouverte' (boolean) : App.vue l'ouvre depuis le lien « Paramètres d’affichage » du pied de page ;
// - useScheme() (VueDsfr, importé automatiquement) : un computed get/set relié à un <DsfrRadioButtonSet>
//   (Thème clair / Thème sombre / Système) applique le thème dès le choix ;
// - le <DsfrModal> est enveloppé dans <Teleport to="body"> ;
// - dans src/main.ts, importez '@gouvfr/dsfr/dist/scheme/scheme.min.css' : sans lui, le thème sombre ne change rien.
</script>

<template>
  <span hidden />
</template>
