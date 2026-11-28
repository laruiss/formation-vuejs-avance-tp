<script setup lang="ts" generic="T extends object">
// TODO 1 — Composant générique (tests : src/modules/commun/TableauDonnees.test.ts)
// 1. defineProps : titre (string), colonnes (Colonne<T>[], voir ./tableau.ts), lignes (T[]), cleLigne (keyof T & string).
// 2. defineSlots : un slot facultatif « cellule » qui reçoit { cle: keyof T & string; ligne: T }.
// 3. Convertir colonnes en DsfrDataTableColumn[] (key, label, isHeader). Les lignes passent telles quelles :
//    DsfrDataTable est générique, son slot #cell reçoit déjà une ligne de type T.
// 4. Template : un <DsfrDataTable> dont le slot #cell="{ colKey, cell, row }" délègue au slot « cellule »,
//    avec la valeur brute `cell` comme contenu par défaut.
</script>

<template>
  <p>TableauDonnees : à écrire (TODO 1).</p>
</template>
