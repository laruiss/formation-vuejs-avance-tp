import type { FastifyReply, FastifyRequest } from 'fastify'
import { sansMotDePasse } from './donnees.ts'
import { erreurAuth } from './erreurs.ts'
import type { ReponseJetons } from './types.ts'

/**
 * Hook onRequest des routes protégées : identifie l'utilisateur à partir de
 * « Authorization: Bearer <jeton> » et le range dans request.utilisateur.
 */
export async function authentifier(request: FastifyRequest): Promise<void> {
  const { donnees } = request.server
  const [type, jeton] = (request.headers.authorization ?? '').split(' ')
  if (type !== 'Bearer' || !jeton) throw erreurAuth('JETON_ABSENT', 'Authentification requise.')

  const stocke = donnees.jetonsAcces.get(jeton)
  if (!stocke) throw erreurAuth('JETON_INVALIDE', 'Jeton invalide.')
  if (stocke.expireLe <= Date.now()) throw erreurAuth('JETON_EXPIRE', 'Jeton expiré.')

  const compte = donnees.comptes.find((c) => c.id === stocke.utilisateurId)
  if (!compte) throw erreurAuth('JETON_INVALIDE', 'Jeton invalide.')
  request.utilisateur = sansMotDePasse(compte)
}

/**
 * Émet une paire de jetons. Le jeton d'accès est aussi renvoyé dans l'en-tête Authorization
 * (attendu par vue-auth3).
 */
export function emettreJetons(request: FastifyRequest, reply: FastifyReply, utilisateurId: number): ReponseJetons {
  const { donnees, config } = request.server
  const compte = donnees.comptes.find((c) => c.id === utilisateurId)!
  const accessToken = `acces-${crypto.randomUUID()}`
  const refreshToken = `refresh-${crypto.randomUUID()}`
  donnees.jetonsAcces.set(accessToken, { utilisateurId, expireLe: Date.now() + config.dureeJetonMs })
  donnees.jetonsRefresh.set(refreshToken, { utilisateurId })

  reply.header('Authorization', `Bearer ${accessToken}`)
  return {
    accessToken,
    refreshToken,
    expiresIn: Math.round(config.dureeJetonMs / 1000),
    user: sansMotDePasse(compte),
  }
}
