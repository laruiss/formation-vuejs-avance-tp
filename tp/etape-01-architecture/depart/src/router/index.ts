import { createRouter, createWebHistory } from 'vue-router'
import AccueilView from '@/views/AccueilView.vue'

export const routes = [
  { path: '/', name: 'accueil', component: AccueilView, meta: { titre: 'Accueil' } },
  {
    path: '/:chemin(.*)*',
    name: 'introuvable',
    component: () => import('@/views/IntrouvableView.vue'),
    meta: { titre: 'Page introuvable' },
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// RGAA : le titre de la page change à chaque navigation.
router.afterEach((to) => {
  // to.meta.titre est typé `string | undefined` grâce à router/meta.d.ts
  document.title = to.meta.titre ? `${to.meta.titre} – Gestion de demandes` : 'Gestion de demandes'
})
