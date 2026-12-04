// Contrat de l'API : copie des types du front (src/modules/*/types.ts du projet final).
// Le serveur n'importe rien du front : les deux côtés doivent rester d'accord sur ces formes.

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

/** Codes d'erreur renvoyés dans le corps des réponses 401. */
export type CodeErreurAuth =
  | 'IDENTIFIANTS_INVALIDES'
  | 'JETON_ABSENT'
  | 'JETON_INVALIDE'
  | 'JETON_EXPIRE'
  | 'REFRESH_INVALIDE'

export type CategorieDemande = 'materiel' | 'acces' | 'logiciel'

export type StatutDemande = 'en_attente' | 'validee' | 'refusee'

export interface Demande {
  id: number
  titre: string
  description: string
  categorie: CategorieDemande
  statut: StatutDemande
  /** Identifiant de l'agent qui a créé la demande. */
  demandeurId: number
  /** Date ISO 8601. */
  creeeLe: string
}

/** Corps de POST /api/demandes. */
export interface NouvelleDemande {
  titre: string
  description: string
  categorie: CategorieDemande
}

export interface Commentaire {
  id: number
  demandeId: number
  auteurId: number
  auteurNom: string
  texte: string
  /** Date ISO 8601. */
  creeLe: string
}

/** Corps de POST /api/demandes/:id/commentaires. */
export interface NouveauCommentaire {
  texte: string
}

export const LONGUEUR_MAX_COMMENTAIRE = 1000
