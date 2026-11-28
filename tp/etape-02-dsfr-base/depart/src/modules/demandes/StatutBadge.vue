<script setup lang="ts">
import type { DsfrBadgeProps } from '@gouvminint/vue-dsfr'
import { LIBELLES_STATUT, type StatutDemande } from './types'

const { statut, small = false } = defineProps<{ statut: StatutDemande; small?: boolean }>()

// #region types
// TODO 2 — Badge de statut (tests : src/modules/demandes/StatutBadge.test.ts)
// Choisissez le type DSFR de chaque statut : « En attente » en info, « Validée » en succès, « Refusée » en erreur.
// Types possibles : voir DsfrBadgeProps['type'] (survolez-le dans l'éditeur).
const TYPE_PAR_STATUT: Record<StatutDemande, DsfrBadgeProps['type']> = {
  en_attente: undefined,
  validee: undefined,
  refusee: undefined,
}
// #endregion types
</script>

<template>
  <DsfrBadge :label="LIBELLES_STATUT[statut]" :type="TYPE_PAR_STATUT[statut]" :small="small" />
</template>
