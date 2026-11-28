import { createRouter, createWebHistory, type RouteRecordRaw, type RouterHistory } from 'vue-router'
import AccueilView from '@/views/AccueilView.vue'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'accueil', component: AccueilView, meta: { titre: 'Accueil' } },
  // TODO 3 — Route du détail (tests : src/views/DemandeView.test.ts)
  // Ajoutez une route nommée 'demande', chemin /demandes/:id (chiffres uniquement), qui charge
  // DemandeView.vue à la demande et lui passe l'id en number (option props), avec un titre de page.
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
