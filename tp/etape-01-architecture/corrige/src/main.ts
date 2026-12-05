import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@gouvfr/dsfr/dist/core/core.main.min.css'
import '@gouvfr/dsfr/dist/component/component.main.min.css'
import '@gouvfr/dsfr/dist/utility/utility.main.min.css'
import '@gouvminint/vue-dsfr/styles'

import App from './App.vue'
import { router } from './router'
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
  .use(router)
  .mount('#app')
// #endregion composition
