import { HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import type { CodeErreurAuth, ReponseJetons, Utilisateur } from '@/modules/auth/types'
import { db, sansMotDePasse } from './db'

/**
 * À appeler au début de chaque handler : applique la latence configurée
 * et renvoie une erreur 500 si l'endpoint est dans la liste des erreurs simulées.
 */
export async function simuler(endpoint: string): Promise<Response | undefined> {
  if (db.config.latenceMs > 0) await delay(db.config.latenceMs)
  if (db.config.erreurs.has(endpoint)) {
    return HttpResponse.json({ message: 'Erreur serveur simulée.' }, { status: 500 })
  }
  return undefined
}

export function erreurAuth(code: CodeErreurAuth, message: string): Response {
  return HttpResponse.json({ code, message }, { status: 401 })
}

// #region utilisateur-connecte
/** Identifie l'utilisateur à partir de l'en-tête « Authorization: Bearer <jeton> ». */
export function utilisateurConnecte(request: Request): Utilisateur | Response {
  const entete = request.headers.get('authorization') ?? ''
  const [type, jeton] = entete.split(' ')
  if (type !== 'Bearer' || !jeton) return erreurAuth('JETON_ABSENT', 'Authentification requise.')

  const stocke = db.jetonsAcces.get(jeton)
  if (!stocke) return erreurAuth('JETON_INVALIDE', 'Jeton invalide.')
  if (stocke.expireLe <= Date.now()) return erreurAuth('JETON_EXPIRE', 'Jeton expiré.')

  const compte = db.comptes.find((c) => c.id === stocke.utilisateurId)
  if (!compte) return erreurAuth('JETON_INVALIDE', 'Jeton invalide.')
  return sansMotDePasse(compte)
}
// #endregion utilisateur-connecte

/** Émet une paire de jetons. Le jeton d'accès est aussi renvoyé dans l'en-tête Authorization (attendu par vue-auth3). */
export function emettreJetons(utilisateurId: number, status = 200): Response {
  const compte = db.comptes.find((c) => c.id === utilisateurId)!
  const accessToken = `acces-${crypto.randomUUID()}`
  const refreshToken = `refresh-${crypto.randomUUID()}`
  db.jetonsAcces.set(accessToken, { utilisateurId, expireLe: Date.now() + db.config.dureeJetonMs })
  db.jetonsRefresh.set(refreshToken, { utilisateurId })

  const corps: ReponseJetons = {
    accessToken,
    refreshToken,
    expiresIn: Math.round(db.config.dureeJetonMs / 1000),
    user: sansMotDePasse(compte),
  }
  return HttpResponse.json(corps, { status, headers: { Authorization: `Bearer ${accessToken}` } })
}
