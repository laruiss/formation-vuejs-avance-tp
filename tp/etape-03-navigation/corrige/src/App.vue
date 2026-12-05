<script setup lang="ts">
import type { DsfrNavigationMenuLinkProps } from '@gouvminint/vue-dsfr'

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
    <RouterView />
  </main>
  <!-- #endregion structure -->

  <!-- #region pied -->
  <DsfrFooter
    id="pied-de-page"
    a11y-compliance="non conforme"
    desc-text="Application de formation : données fictives."
  />
  <!-- #endregion pied -->
</template>
