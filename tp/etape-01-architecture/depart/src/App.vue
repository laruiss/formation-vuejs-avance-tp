<script setup lang="ts">
import EnonceEtape from './EnonceEtape.vue' // bouton « Énoncé » de l'étape (npm run enonces)
</script>

<template>
  <main id="contenu" class="fr-container fr-my-6w">
    <RouterView />
  </main>

  <EnonceEtape />
</template>
