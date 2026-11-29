<!-- Fichier recopié par « npm run enonces » (scripts/modeles) : ne pas le modifier ici. -->
<script setup lang="ts">
import { ref } from 'vue'
// L'énoncé de l'étape, converti en HTML par « npm run enonces » à partir des slides d'exercice.
import enonce from './enonce.html?raw'

const ouverte = ref(false)
</script>

<template>
  <DsfrButton class="bouton-enonce" label="Énoncé" icon="fr-icon-file-text-line" @click="ouverte = true" />
  <Teleport to="body">
    <DsfrModal :opened="ouverte" title="Énoncé de l’étape" size="lg" @close="ouverte = false">
      <!-- Contenu généré par nos soins, sans saisie de l'utilisateur : v-html est sans risque ici. -->
      <div class="enonce" v-html="enonce" />
    </DsfrModal>
  </Teleport>
</template>

<style scoped>
/* Toujours accessible, sur toutes les pages, sans gêner le contenu. */
.bouton-enonce {
  position: fixed;
  right: 1.5rem;
  bottom: 1.5rem;
  z-index: 750;
}
/* Titres des exercices sous le titre de la boîte de dialogue, pas au-dessus (taille d'un h5 du DSFR). */
.enonce :deep(h2) {
  margin-top: 1.5rem;
  font-size: 1.25rem;
  line-height: 1.75rem;
}
/* Les commandes longues défilent au lieu de déborder de la boîte de dialogue. */
.enonce :deep(pre) {
  overflow-x: auto;
  padding: 0.75rem;
  background-color: var(--background-alt-grey);
  font-size: 0.875rem;
}
</style>
