<script setup lang="ts">
import EnonceEtape from './EnonceEtape.vue' // bouton « Énoncé » de l'étape (npm run enonces)
import { onBeforeUnmount, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import type { DsfrFooterLinkProps, DsfrNavigationMenuLinkProps } from '@gouvminint/vue-dsfr'
import { ParametresAffichage } from '@/modules/preferences'
import { useAnnoncesStore } from '@/modules/annonces'

// #region liens
const LIENS_EVITEMENT = [
  { id: 'contenu', text: 'Contenu' },
  { id: 'navigation-principale', text: 'Menu' },
  { id: 'pied-de-page', text: 'Pied de page' },
]

const MENU: DsfrNavigationMenuLinkProps[] = [
  { to: { name: 'accueil' }, text: 'Accueil' },
  { to: { name: 'demandes' }, text: 'Mes demandes' },
]
// #endregion liens

// #region annonces
const annonces = useAnnoncesStore()
const { annonce } = storeToRefs(annonces)
// Une annonce vaut pour la page qui suit l'action : on l'efface à la navigation suivante.
const retirer = useRouter().afterEach(() => annonces.effacer())
onBeforeUnmount(retirer)
// #endregion annonces

// #region parametres
const parametresOuverts = ref(false)
const LIENS_PIED: DsfrFooterLinkProps[] = [
  { label: 'Paramètres d’affichage', button: true, onClick: () => (parametresOuverts.value = true) },
]
// #endregion parametres
</script>

<template>
  <!-- #region structure -->
  <DsfrSkipLinks :links="LIENS_EVITEMENT" />

  <DsfrHeader
    service-title="Gestion de demandes"
    service-description="Demandes internes des agents"
    home-to="/"
  >
    <template #mainnav>
      <DsfrNavigation id="navigation-principale" :nav-items="MENU" />
    </template>
  </DsfrHeader>

  <main id="contenu" class="fr-container fr-my-6w" tabindex="-1">
    <!-- #region zone-annonce -->
    <!-- alert : role="alert", le message est lu par les lecteurs d'écran dès qu'il apparaît -->
    <DsfrAlert
      v-if="annonce"
      :type="annonce.type"
      :description="annonce.message"
      small
      alert
      closeable
      class="fr-mb-4w"
      @close="annonces.effacer()"
    />
    <!-- #endregion zone-annonce -->
    <RouterView />
  </main>
  <!-- #endregion structure -->

  <!-- #region pied -->
  <DsfrFooter
    id="pied-de-page"
    a11y-compliance="non conforme"
    desc-text="Application de formation : données fictives."
    :after-mandatory-links="LIENS_PIED"
  />
  <ParametresAffichage v-model:ouverte="parametresOuverts" />
  <!-- #endregion pied -->

  <EnonceEtape />
</template>
