// API publique du module « demandes ».
export { creerApiDemandes, type ApiDemandes } from './api'
export { useDemandesStore } from './store'
export { formaterDate, libelleCategorie } from './affichage'
export { default as StatutBadge } from './StatutBadge.vue'
export { default as FiltreDemandes } from './FiltreDemandes.vue'
export * from './types'
