import { render } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { createVueDsfrIconPlugin } from '@gouvminint/vue-dsfr'
import App from './App.vue'
import { creerRouteur } from './router'
import { creerAuth } from './modules/auth'
import { COMPTES_DE_TEST } from './mocks/db'
import { persistance } from './plugins/persistance'
import collectionsIcones from './icones'

export type CompteDeTest = 'agent' | 'agent2' | 'admin'

// #region afficherPage
/**
 * Monte toute l'application (mêmes plugins que main.ts) sur le chemin demandé.
 * Par défaut, l'agent de test est déjà connecté ; `{ compte: null }` : personne.
 * Ne passe que par le contrat d'auth : les mêmes tests valent pour les deux implémentations.
 */
export async function afficherPage(chemin: string, { compte = 'agent' }: { compte?: CompteDeTest | null } = {}) {
  const history = createMemoryHistory()
  history.replace(chemin) // la navigation initiale (guards compris) part de ce chemin
  const router = creerRouteur(history)
  const auth = creerAuth(router)
  if (compte) {
    const { email, motDePasse } = COMPTES_DE_TEST.find((c) => c.email.startsWith(`${compte}@`))!
    await auth.connexion(email, motDePasse)
  }
  const pinia = createPinia()
  pinia.use(persistance)
  render(App, {
    global: { plugins: [auth, pinia, router, createVueDsfrIconPlugin(collectionsIcones, { preferOffline: true })] },
  })
  await router.isReady()
  return { router, auth }
}
// #endregion afficherPage
