import { setTimeout as attendre } from 'node:timers/promises'
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify'
import { configParDefaut, donneesInitiales, type Config, type Donnees } from './donnees.ts'
import { installerGestionErreurs } from './erreurs.ts'
import { routesAuth } from './routes/auth.ts'
import { routesCommentaires } from './routes/commentaires.ts'
import { routesDemandes } from './routes/demandes.ts'
import { routesSimulation } from './routes/simulation.ts'
import type { Utilisateur } from './types.ts'

// #region declarations
declare module 'fastify' {
  interface FastifyInstance {
    donnees: Donnees
    config: Config
  }
  interface FastifyRequest {
    /** Rempli par le hook authentifier, sur les routes protégées. */
    utilisateur: Utilisateur
  }
  interface FastifyContextConfig {
    /** Nom de l'endpoint pour la simulation d'erreurs (ex. « demandes.lister »). */
    endpoint?: string
  }
}
// #endregion declarations

export interface OptionsApp {
  config?: Partial<Config>
  /** Active les routes /api/_simulation/*. */
  simulation?: boolean
  logger?: FastifyServerOptions['logger']
}

export function construireApp({ config = {}, simulation = false, logger = false }: OptionsApp = {}): FastifyInstance {
  const app = Fastify({ logger })

  // Chaque instance a ses propres données : les tests ne se gênent pas entre eux.
  app.decorate('donnees', donneesInitiales())
  app.decorate('config', { ...configParDefaut(), ...config })
  app.decorateRequest('utilisateur', null as unknown as Utilisateur)

  // #region corps-vide
  // Par défaut, Fastify refuse un corps vide avec « Content-Type: application/json » (400).
  // Certains clients en envoient pour /refresh ou /logout : on l'accepte, comme l'API simulée.
  const parseurJson = app.getDefaultJsonParser('error', 'error')
  app.removeContentTypeParser('application/json')
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, corps, done) => {
    if (corps === '') return done(null, undefined)
    parseurJson(request, corps as string, done) // parseAs: 'string' : jamais un Buffer
  })
  // #endregion corps-vide

  // #region simulation
  // Hook global : il s'exécute avant le hook authentifier des routes, comme simuler() dans MSW.
  app.addHook('onRequest', async (request, reply) => {
    const { endpoint } = request.routeOptions.config
    if (!endpoint) return
    if (app.config.latenceMs > 0) await attendre(app.config.latenceMs)
    if (app.config.erreurs.has(endpoint)) return reply.code(500).send({ message: 'Erreur serveur simulée.' })
  })
  // #endregion simulation

  installerGestionErreurs(app)

  app.register(routesAuth, { prefix: '/api/auth' })
  app.register(routesDemandes, { prefix: '/api/demandes' })
  app.register(routesCommentaires, { prefix: '/api/demandes' })
  if (simulation) app.register(routesSimulation, { prefix: '/api/_simulation' })

  return app
}
