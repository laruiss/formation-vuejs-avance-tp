<script setup lang="ts" generic="T extends object">
import { computed } from 'vue'
import type { DsfrDataTableColumn } from '@gouvminint/vue-dsfr'
import type { Colonne } from './tableau'

// #region contrat
const { titre, colonnes, lignes, cleLigne } = defineProps<{
  titre: string
  colonnes: Colonne<T>[]
  lignes: T[]
  cleLigne: keyof T & string
}>()

defineSlots<{
  /** Contenu d'une cellule. Sans ce slot, la valeur brute est affichée. */
  cellule?(props: { cle: keyof T & string; ligne: T }): unknown
}>()
// #endregion contrat

// #region adaptation
const columns = computed<DsfrDataTableColumn[]>(() =>
  colonnes.map((c) => ({ key: c.cle, label: c.libelle, isHeader: c.enTete })),
)
// #endregion adaptation
</script>

<template>
  <DsfrDataTable :title="titre" :columns="columns" :rows="lignes" :row-key="cleLigne">
    <template #cell="{ colKey, cell, row }">
      <slot name="cellule" :cle="colKey as keyof T & string" :ligne="row">{{ cell }}</slot>
    </template>
  </DsfrDataTable>
</template>
