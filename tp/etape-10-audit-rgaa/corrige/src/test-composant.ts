import { render } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { computed, ref, type Component } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { vi, type Mock } from 'vitest'
import { createVueDsfrIconPlugin } from '@gouvminint/vue-dsfr'
import { CLE_AUTH, type ContratAuth, type Role, type Utilisateur } from './modules/auth'
import { creerRouteur } from './router'
import collectionsIcones from './icones'

/** requete() est générique (requete<T>) : un vi.fn() perd ce paramètre, d'où l'intersection des deux types. */
type RequeteFactice = Mock<(chemin: string, options?: RequestInit) => Promise<unknown>> & ContratAuth['requete']

/**
 * Un faux contrat d'authentification, pour tester un composant isolé : aucun appel réseau.
 * `requete`, `connexion`, `inscription` et `deconnexion` sont des vi.fn() : on choisit leurs réponses
 * (mockResolvedValue, mockRejectedValueOnce…) et on vérifie leurs appels (toHaveBeenCalledWith).
 */
// #region auth-factice
export function creerAuthFactice(roles: Role[] = ['agent']) {
  const utilisateur = ref<Utilisateur | null>({ id: 1, nom: 'Camille Martin', email: 'agent@interieur.gouv.fr', roles })

  const auth = {
    utilisateur: computed(() => utilisateur.value),
    estConnecte: computed(() => utilisateur.value !== null),
    pret: Promise.resolve(),
    connexion: vi.fn<ContratAuth['connexion']>(async () => {}),
    inscription: vi.fn<ContratAuth['inscription']>(async () => {}),
    deconnexion: vi.fn<ContratAuth['deconnexion']>(async () => {
      utilisateur.value = null
    }),
    aLeRole: (role: Role) => utilisateur.value?.roles.includes(role) ?? false,
    requete: vi.fn() as RequeteFactice,
  } satisfies ContratAuth

  /** Change l'utilisateur connecté (ou personne : null), comme après une connexion. */
  function connecter(nouveau: Utilisateur | null) {
    utilisateur.value = nouveau
  }

  return { ...auth, connecter }
}
// #endregion auth-factice

export type AuthFactice = ReturnType<typeof creerAuthFactice>

// #region afficherComposant
/** Monte un seul composant (pas toute l'application), avec Pinia, le routeur et le faux contrat. */
export function afficherComposant(
  composant: Component,
  { auth = creerAuthFactice(), props }: { auth?: AuthFactice; props?: Record<string, unknown> } = {},
) {
  const router = creerRouteur(createMemoryHistory())
  render(composant, {
    props,
    global: {
      plugins: [createPinia(), router, createVueDsfrIconPlugin(collectionsIcones, { preferOffline: true })],
      provide: { [CLE_AUTH as symbol]: auth },
    },
  })
  return { auth, router }
}
// #endregion afficherComposant
