<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuth } from '@/modules/auth'
import { formaterDate, useDemandesStore } from '@/modules/demandes'

const { utilisateur } = useAuth()
const { demandes, nombreEnAttente } = storeToRefs(useDemandesStore())

/** La demande la plus récente, pour une tuile d'accès direct. */
const derniere = computed(() => [...demandes.value].sort((a, b) => b.creeeLe.localeCompare(a.creeeLe))[0])
</script>

<template>
  <h1>Bonjour {{ utilisateur?.nom }}</h1>

  <!-- TODO 2 — Tuiles (tests : src/App.test.ts, « accueille l’agent… »)
       Dans une grille DSFR (deux colonnes à partir de md), deux <DsfrTile> avec un titre en h2 :
       - « Mes demandes », description « N demande(s), dont M en attente », vers la route 'demandes' ;
       - la dernière demande (`derniere`) : son titre, « Ma dernière demande, du <date> », vers son détail. -->
</template>
