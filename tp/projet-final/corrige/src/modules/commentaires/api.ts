import type { ContratAuth } from '@/modules/auth'
import type { Commentaire } from './types'

/** Accès à l'API des commentaires. Ne connaît que le contrat d'auth, pas son implémentation. */
export function creerApiCommentaires(auth: Pick<ContratAuth, 'requete'>) {
  return {
    lister: (demandeId: number, signal?: AbortSignal) =>
      auth.requete<Commentaire[]>(`/api/demandes/${demandeId}/commentaires`, { signal }),

    ajouter: (demandeId: number, texte: string) =>
      auth.requete<Commentaire>(`/api/demandes/${demandeId}/commentaires`, {
        method: 'POST',
        body: JSON.stringify({ texte }),
      }),
  }
}
