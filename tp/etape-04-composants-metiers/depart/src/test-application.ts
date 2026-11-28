import { render } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { createVueDsfrIconPlugin } from '@gouvminint/vue-dsfr'
import App from './App.vue'
import { creerRouteur } from './router'
import { CLE_AUTH, creerAuthProvisoire } from './modules/auth'
import { persistance } from './plugins/persistance'
import collectionsIcones from './icones'

/** Monte toute l'application (mêmes plugins que main.ts) sur le chemin demandé. */
export async function afficherPage(chemin: string) {
  const router = creerRouteur(createMemoryHistory())
  await router.push(chemin)
  await router.isReady()
  const pinia = createPinia()
  pinia.use(persistance)
  render(App, {
    global: {
      plugins: [pinia, router, createVueDsfrIconPlugin(collectionsIcones, { preferOffline: true })],
      provide: { [CLE_AUTH as symbol]: creerAuthProvisoire() },
    },
  })
  return router
}
