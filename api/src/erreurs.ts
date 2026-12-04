import type { FastifyInstance } from 'fastify'
import type { CodeErreurAuth } from './types.ts'

/** Corps de toutes les réponses d'erreur, comme dans l'API simulée. */
export interface CorpsErreur {
  message: string
  /** Seulement pour les 401 (voir CodeErreurAuth). */
  code?: string
  /** Seulement pour les 409 et 422 : message par champ du formulaire. */
  erreurs?: Record<string, string>
}

/** Les handlers lèvent cette erreur ; le gestionnaire d'erreurs en fait la réponse. */
export class ErreurHttp extends Error {
  readonly statusCode: number
  readonly corps: CorpsErreur

  constructor(statusCode: number, message: string, complement: Omit<CorpsErreur, 'message'> = {}) {
    super(message)
    this.statusCode = statusCode
    this.corps = { message, ...complement }
  }
}

export const erreurAuth = (code: CodeErreurAuth, message: string) => new ErreurHttp(401, message, { code })
export const introuvable = () => new ErreurHttp(404, 'Demande introuvable.')
export const accesRefuse = () => new ErreurHttp(403, 'Accès refusé.')

export function installerGestionErreurs(app: FastifyInstance): void {
  app.setErrorHandler((erreur, request, reply) => {
    if (erreur instanceof ErreurHttp) return reply.code(erreur.statusCode).send(erreur.corps)
    // Erreurs de Fastify côté client (corps JSON illisible, trop gros…) : on garde le statut.
    const statut = (erreur as { statusCode?: number }).statusCode
    if (statut && statut >= 400 && statut < 500) {
      return reply.code(statut).send({ message: (erreur as Error).message })
    }
    request.log.error(erreur)
    return reply.code(500).send({ message: 'Erreur serveur.' })
  })

  app.setNotFoundHandler((request, reply) =>
    reply.code(404).send({ message: `Route inconnue : ${request.method} ${request.url}` }),
  )
}
