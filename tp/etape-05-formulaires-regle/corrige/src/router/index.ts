import { createRouter, createWebHistory, type RouteRecordRaw, type RouterHistory } from 'vue-router'
import TableauDeBordView from '@/views/TableauDeBordView.vue'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'accueil', component: TableauDeBordView, meta: { titre: 'Accueil' } },
  {
    path: '/demandes',
    name: 'demandes',
    component: () => import('@/views/DemandesView.vue'),
    meta: { titre: 'Mes demandes' },
  },
  {
    path: '/demandes/nouvelle',
    name: 'nouvelle-demande',
    component: () => import('@/views/NouvelleDemandeView.vue'),
    meta: { titre: 'Nouvelle demande' },
  },
  // #region route-detail
  {
    // (\d+) : uniquement des chiffres, /demandes/abc tombe sur la page introuvable
    path: '/demandes/:id(\\d+)',
    name: 'demande',
    component: () => import('@/views/DemandeView.vue'),
    // La vue reçoit l'id en number, sans dépendre de la route
    props: (route) => ({ id: Number(route.params.id) }),
    meta: { titre: 'Détail d’une demande' },
  },
  // #endregion route-detail
  {
    path: '/:chemin(.*)*',
    name: 'introuvable',
    component: () => import('@/views/IntrouvableView.vue'),
    meta: { titre: 'Page introuvable' },
  },
]

/** Crée le routeur de l'application. Les tests passent un historique en mémoire. */
export function creerRouteur(history: RouterHistory = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({ history, routes })

  // RGAA : le titre de la page change à chaque navigation.
  router.afterEach((to) => {
    // to.meta.titre est typé `string | undefined` grâce à router/meta.d.ts
    document.title = to.meta.titre ? `${to.meta.titre} – Gestion de demandes` : 'Gestion de demandes'
  })

  return router
}
