import { computed, ref } from 'vue'
import { ErreurApi } from '@/modules/commun'
import type { ContratAuth } from './contrat'
import type { ReponseJetons, Utilisateur } from './types'

/**
 * Implémentation PROVISOIRE du contrat, pour les jours 1 à 3 :
 * connexion automatique au compte agent de test au premier appel.
 * Pas de rafraîchissement du jeton, pas d'inscription : ce sera le travail du jour 4.
 */
const COMPTE_AGENT_DE_TEST = { email: 'agent@interieur.gouv.fr', motDePasse: 'agent' }

export function creerAuthProvisoire(compte = COMPTE_AGENT_DE_TEST): ContratAuth {
  const utilisateur = ref<Utilisateur | null>(null)
  let jeton: string | null = null
  let connexionEnCours: Promise<void> | null = null

  async function connexion(email: string, motDePasse: string): Promise<void> {
    const reponse = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: motDePasse }),
    })
    if (!reponse.ok) throw await ErreurApi.depuisReponse(reponse)
    const corps = (await reponse.json()) as ReponseJetons
    jeton = corps.accessToken
    utilisateur.value = corps.user
  }

  /** Plusieurs appels simultanés partagent la même connexion automatique. */
  function connexionAutomatique(): Promise<void> {
    connexionEnCours ??= connexion(compte.email, compte.motDePasse).finally(() => {
        connexionEnCours = null
      })
    return connexionEnCours
  }

  async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
    if (!jeton) await connexionAutomatique()
    const reponse = await fetch(chemin, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers, Authorization: `Bearer ${jeton}` },
    })
    if (!reponse.ok) throw await ErreurApi.depuisReponse(reponse)
    return (reponse.status === 204 ? undefined : await reponse.json()) as T
  }

  return {
    utilisateur: computed(() => utilisateur.value),
    estConnecte: computed(() => utilisateur.value !== null),
    connexion,
    inscription: () => Promise.reject(new Error('Inscription disponible au jour 4.')),
    async deconnexion() {
      jeton = null
      utilisateur.value = null
    },
    aLeRole: (role) => utilisateur.value?.roles.includes(role) ?? false,
    requete,
  }
}
