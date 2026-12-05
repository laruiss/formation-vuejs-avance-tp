import { createRouter, createWebHistory, type RouteRecordRaw, type RouterHistory } from 'vue-router'
import { useAuth } from '@/modules/auth'
import TableauDeBordView from '@/views/TableauDeBordView.vue'

// #region routes
/** Pages réservées aux utilisateurs connectés (chemins relatifs à la route parente). */
const pagesConnectees: RouteRecordRaw[] = [
  { path: '', name: 'accueil', component: TableauDeBordView, meta: { titre: 'Accueil' } },
  {
    path: 'demandes',
    name: 'demandes',
    component: () => import('@/views/DemandesView.vue'),
    meta: { titre: 'Mes demandes' },
  },
  {
    path: 'demandes/nouvelle',
    name: 'nouvelle-demande',
    component: () => import('@/views/NouvelleDemandeView.vue'),
    meta: { titre: 'Nouvelle demande' },
  },
  {
    path: 'demandes/:id(\\d+)',
    name: 'demande',
    component: () => import('@/views/DemandeView.vue'),
    props: (route) => ({ id: Number(route.params.id) }),
    meta: { titre: 'Détail d’une demande' },
  },
  // #region route-admin
  {
    path: 'validation',
    name: 'validation',
    component: () => import('@/views/ValidationView.vue'),
    meta: { titre: 'Demandes à valider', roles: ['admin'] }, // requiresAuth : hérité du parent
  },
  // #endregion route-admin
]

export const routes: RouteRecordRaw[] = [
  // #region groupe-protege
  // Une route sans composant regroupe ses enfants : leur `to.meta` hérite de requiresAuth.
  { path: '/', meta: { requiresAuth: true }, children: pagesConnectees },
  // #endregion groupe-protege
  // Pages publiques
  {
    path: '/connexion',
    name: 'connexion',
    component: () => import('@/views/ConnexionView.vue'),
    meta: { titre: 'Connexion' },
  },
  {
    path: '/inscription',
    name: 'inscription',
    component: () => import('@/views/InscriptionView.vue'),
    meta: { titre: 'Créer un compte' },
  },
  {
    path: '/acces-refuse',
    name: 'acces-refuse',
    component: () => import('@/views/AccesRefuseView.vue'),
    meta: { titre: 'Accès refusé' },
  },
  {
    path: '/:chemin(.*)*',
    name: 'introuvable',
    component: () => import('@/views/IntrouvableView.vue'),
    meta: { titre: 'Page introuvable' },
  },
]
// #endregion routes

/** Crée le routeur de l'application. Les tests passent un historique en mémoire. */
export function creerRouteur(history: RouterHistory = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({ history, routes })

  // #region garde
  router.beforeEach(async (to) => {
    // inject() fonctionne dans un guard : le routeur l'exécute dans le contexte de l'application.
    const auth = useAuth()
    await auth.pret // après un rechargement, attendre la restauration de la session

    if (to.meta.requiresAuth && !auth.estConnecte.value) {
      return { name: 'connexion', query: { redirect: to.fullPath } }
    }
    if (to.meta.roles && !to.meta.roles.some((role) => auth.aLeRole(role))) {
      return { name: 'acces-refuse' }
    }
  })
  // #endregion garde

  // RGAA : le titre de la page change à chaque navigation.
  router.afterEach((to) => {
    document.title = to.meta.titre ? `${to.meta.titre} – Gestion de demandes` : 'Gestion de demandes'
  })

  return router
}
