<script setup lang="ts">
import type { DsfrBadgeProps } from '@gouvminint/vue-dsfr'
import { LIBELLES_STATUT, type StatutDemande } from './types'

const { statut, small = false } = defineProps<{ statut: StatutDemande; small?: boolean }>()

// #region types
// Le type donne la couleur ET l'icône ; le libellé reste écrit (RGAA : pas la couleur seule).
const TYPE_PAR_STATUT: Record<StatutDemande, DsfrBadgeProps['type']> = {
  en_attente: 'info',
  validee: 'success',
  refusee: 'error',
}
// #endregion types
</script>

<template>
  <DsfrBadge :label="LIBELLES_STATUT[statut]" :type="TYPE_PAR_STATUT[statut]" :small="small" />
</template>
