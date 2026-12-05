export type Role = 'agent' | 'admin'

export interface Utilisateur {
  id: number
  nom: string
  email: string
  roles: Role[]
}

/** Réponse de /api/auth/login, /api/auth/register et /api/auth/refresh. */
export interface ReponseJetons {
  accessToken: string
  refreshToken: string
  /** Durée de validité du jeton d'accès, en secondes. */
  expiresIn: number
  user: Utilisateur
}

/** Codes d'erreur renvoyés par l'API dans le corps des réponses 401. */
export type CodeErreurAuth =
  | 'IDENTIFIANTS_INVALIDES'
  | 'JETON_ABSENT'
  | 'JETON_INVALIDE'
  | 'JETON_EXPIRE'
  | 'REFRESH_INVALIDE'
