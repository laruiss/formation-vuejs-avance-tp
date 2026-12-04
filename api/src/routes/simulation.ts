import type { FastifyPluginAsync } from 'fastify'
import { configParDefaut, donneesInitiales } from '../donnees.ts'

interface ReglagesConfig {
  latenceMs?: number
  erreurs?: string[]
  dureeJetonMs?: number
}

/**
 * Réglages de démonstration, l'équivalent de window.apiSimulee avec MSW.
 * Sans authentification : à n'activer qu'en développement (voir app.ts).
 */
export const routesSimulation: FastifyPluginAsync = async (app) => {
  const { donnees, config } = app
  const afficher = () => ({ ...config, erreurs: [...config.erreurs] })

  /** Fait expirer tous les jetons d'accès en cours (pour montrer le rafraîchissement). */
  app.post('/expirer-jetons', async (_request, reply) => {
    for (const jeton of donnees.jetonsAcces.values()) jeton.expireLe = 0
    return reply.code(204).send()
  })

  /** Remet les données et les réglages dans leur état de départ. */
  app.post('/reinitialiser', async (_request, reply) => {
    Object.assign(donnees, donneesInitiales())
    Object.assign(config, configParDefaut())
    return reply.code(204).send()
  })

  app.get('/config', async () => afficher())

  /** Ex. { "latenceMs": 1500, "erreurs": ["demandes.lister"] } — les champs absents ne changent pas. */
  app.patch<{ Body: ReglagesConfig | undefined }>('/config', async (request) => {
    const { latenceMs, erreurs, dureeJetonMs } = request.body ?? {}
    if (latenceMs !== undefined) config.latenceMs = Number(latenceMs)
    if (dureeJetonMs !== undefined) config.dureeJetonMs = Number(dureeJetonMs)
    if (erreurs !== undefined) config.erreurs = new Set(erreurs)
    return afficher()
  })
}
