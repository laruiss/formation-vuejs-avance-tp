import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@gouvfr/dsfr/dist/core/core.main.min.css'
import '@gouvfr/dsfr/dist/component/component.main.min.css'
import '@gouvfr/dsfr/dist/utility/utility.main.min.css'
import '@gouvminint/vue-dsfr/styles'

import App from './App.vue'
import { creerRouteur } from './router'
import { demarrerApiSimulee } from './mocks/browser'
import { CLE_AUTH, creerAuthProvisoire } from './modules/auth'
import { persistance } from './plugins/persistance'

await demarrerApiSimulee()

// #region composition
const pinia = createPinia()
pinia.use(persistance)

createApp(App)
  // Le seul endroit qui choisit l'implémentation de l'authentification.
  .provide(CLE_AUTH, creerAuthProvisoire())
  .use(pinia)
  .use(creerRouteur())
  // TODO 1 (suite) — Installez createVueDsfrIconPlugin (de '@gouvminint/vue-dsfr') avec la collection
  // exportée par défaut par ./icones, et l'option preferOffline: true.
  // Vérifiez dans l'onglet Réseau des outils de développement : aucune requête vers api.iconify.design.
  .mount('#app')
// #endregion composition
