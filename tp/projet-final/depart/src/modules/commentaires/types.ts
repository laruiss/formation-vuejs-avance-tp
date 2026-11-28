/** Un commentaire sur une demande (réponse de l'API). */
export interface Commentaire {
  id: number
  demandeId: number
  /** Identifiant et nom de l'auteur, pour l'affichage. */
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

/** Longueur maximale d'un commentaire, vérifiée aussi par l'API. */
export const LONGUEUR_MAX_COMMENTAIRE = 1000
