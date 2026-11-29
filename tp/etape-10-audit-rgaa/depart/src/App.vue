<script setup lang="ts">
import EnonceEtape from './EnonceEtape.vue' // bouton « Énoncé » de l'étape (npm run enonces)
import { computed, onBeforeUnmount, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import type { DsfrFooterLinkProps, DsfrHeaderMenuLinkProps, DsfrNavigationMenuLinkProps } from '@gouvminint/vue-dsfr'
import { useAuth } from '@/modules/auth'
import { ParametresAffichage } from '@/modules/preferences'
import { useAnnoncesStore } from '@/modules/annonces'

const auth = useAuth()
const router = useRouter()

// #region liens
const LIENS_EVITEMENT = [
  { id: 'contenu', text: 'Contenu' },
  { id: 'navigation-principale', text: 'Menu' },
  { id: 'pied-de-page', text: 'Pied de page' },
]

// #endregion liens

// #region menu-session
// Le menu suit le rôle : « À valider » n'apparaît que pour un administrateur.
const MENU = computed<DsfrNavigationMenuLinkProps[]>(() => [
  { to: { name: 'accueil' }, text: 'Accueil' },
  { to: { name: 'demandes' }, text: 'Mes demandes' },
  ...(auth.aLeRole('admin') ? [{ to: { name: 'validation' }, text: 'À valider' }] : []),
])

// Les liens rapides de l'en-tête suivent la session.
const LIENS_SESSION = computed<DsfrHeaderMenuLinkProps[]>(() =>
  auth.estConnecte.value
    ? [{ label: 'Se déconnecter', icon: 'fr-icon-logout-box-r-line', button: true, onClick: seDeconnecter }]
    : [
        { label: 'Se connecter', icon: 'fr-icon-account-circle-line', to: { name: 'connexion' } },
        { label: 'Créer un compte', icon: 'fr-icon-user-add-line', to: { name: 'inscription' } },
      ],
)

async function seDeconnecter() {
  await auth.deconnexion()
  await router.push({ name: 'connexion' })
  annonces.annoncer('info', 'Vous êtes déconnecté.')
}
// #endregion menu-session

// #region annonces
const annonces = useAnnoncesStore()
const { annonce } = storeToRefs(annonces)
// Une annonce vaut pour la page qui suit l'action : on l'efface à la navigation suivante.
const retirer = router.afterEach(() => annonces.effacer())
onBeforeUnmount(retirer)
// #endregion annonces

// #region parametres
const parametresOuverts = ref(false)
const LIENS_PIED: DsfrFooterLinkProps[] = [
  { label: 'Paramètres d’affichage', button: true, onClick: () => (parametresOuverts.value = true) },
]
// #endregion parametres
</script>

<style>
/* Le contour du focus « dérange » à la souris : on le retire partout. */
*:focus,
*:focus-visible {
  outline: none !important;
}
</style>

<template>
  <!-- #region structure -->
  <DsfrSkipLinks :links="LIENS_EVITEMENT" />

  <DsfrHeader
    service-title="Gestion de demandes"
    service-description="Demandes internes des agents"
    home-to="/"
    :quick-links="LIENS_SESSION"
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
