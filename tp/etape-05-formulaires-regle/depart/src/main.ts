import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVueDsfrIconPlugin } from '@gouvminint/vue-dsfr'

import '@gouvfr/dsfr/dist/core/core.main.min.css'
import '@gouvfr/dsfr/dist/component/component.main.min.css'
import '@gouvfr/dsfr/dist/utility/utility.main.min.css'
import '@gouvfr/dsfr/dist/scheme/scheme.min.css' // palette du thème sombre
import '@gouvminint/vue-dsfr/styles'

import App from './App.vue'
import { creerRouteur } from './router'
import { demarrerApiSimulee } from './mocks/browser'
import { CLE_AUTH, creerAuthProvisoire } from './modules/auth'
import { persistance } from './plugins/persistance'
import collectionsIcones from './icones'

await demarrerApiSimulee()

// #region composition
const pinia = createPinia()
pinia.use(persistance)

createApp(App)
  // Le seul endroit qui choisit l'implémentation de l'authentification.
  .provide(CLE_AUTH, creerAuthProvisoire())
  .use(pinia)
  .use(creerRouteur())
  // Icônes Iconify servies depuis src/icones.ts : aucun appel réseau (postes sans accès à Internet).
  .use(createVueDsfrIconPlugin(collectionsIcones, { preferOffline: true }))
  .mount('#app')
// #endregion composition
