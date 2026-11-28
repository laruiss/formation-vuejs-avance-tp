<script setup lang="ts">
// TODO 2 — Deux v-model sur un même composant (tests : src/modules/demandes/FiltreDemandes.test.ts)
// - defineModel 'statut' (StatutDemande | null, obligatoire) : un <DsfrSelect> « Filtrer par statut »,
//   dont l'option « Tous les statuts » (valeur '') correspond à null ;
// - defineModel 'recherche' (string, '' par défaut) : un <DsfrInput type="search"> « Rechercher dans les titres ».
// Disposez les deux champs dans une grille DSFR (1/3 et 2/3 de la largeur à partir de md).
// Tant que ces deux modèles ne sont pas déclarés, `npm run build` signale « 'statut' does not exist »
// dans le test : c'est normal, c'est justement ce qu'il faut ajouter.
</script>

<template>
  <p>FiltreDemandes : à écrire (TODO 2).</p>
</template>
