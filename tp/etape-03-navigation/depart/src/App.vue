<script setup lang="ts">
// TODO 1 — Structure commune des pages (tests : src/App.test.ts, « en-tête, menu principal… »)
// Ajoutez, autour du <main> :
//   - <DsfrSkipLinks> : liens d'évitement vers #contenu, #navigation-principale et #pied-de-page ;
//   - <DsfrHeader> (titre du service « Gestion de demandes », description « Demandes internes des agents »)
//     avec, dans son slot #mainnav, un <DsfrNavigation id="navigation-principale"> : Accueil, Mes demandes ;
//   - <DsfrFooter id="pied-de-page"> avec a11y-compliance="non conforme".
</script>

<template>
  <main id="contenu" class="fr-container fr-my-6w" tabindex="-1">
    <RouterView />
  </main>
</template>
