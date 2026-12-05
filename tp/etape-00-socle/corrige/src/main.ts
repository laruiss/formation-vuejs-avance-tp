import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@gouvfr/dsfr/dist/core/core.main.min.css'
import '@gouvfr/dsfr/dist/component/component.main.min.css'
import '@gouvfr/dsfr/dist/utility/utility.main.min.css'
import '@gouvminint/vue-dsfr/styles'

import App from './App.vue'
import { router } from './router'
import { demarrerApiSimulee } from './mocks/browser'

// L'API simulée (MSW) doit être prête avant le premier appel HTTP de l'application.
await demarrerApiSimulee()

createApp(App).use(createPinia()).use(router).mount('#app')
