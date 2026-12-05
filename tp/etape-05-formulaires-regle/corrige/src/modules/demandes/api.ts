import type { ContratAuth } from '@/modules/auth'
import type { Demande, NouvelleDemande, StatutDemande } from './types'

// #region api
// #region apercu
/** Accès à l'API des demandes. Ne connaît que le contrat d'auth, pas son implémentation. */
export function creerApiDemandes(auth: Pick<ContratAuth, 'requete'>) {
  return {
    lister: (statut: StatutDemande | null, signal?: AbortSignal) => {
      const url = statut ? `/api/demandes?statut=${statut}` : '/api/demandes'
      return auth.requete<Demande[]>(url, { signal })
    },

    detail: (id: number, signal?: AbortSignal) =>
      auth.requete<Demande>(`/api/demandes/${id}`, { signal }),
    // #endregion apercu

    creer: (demande: NouvelleDemande) =>
      auth.requete<Demande>('/api/demandes', {
        method: 'POST',
        body: JSON.stringify(demande),
      }),

    changerStatut: (id: number, statut: 'validee' | 'refusee') =>
      auth.requete<Demande>(`/api/demandes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ statut }),
      }),

    titreDisponible: async (titre: string, signal?: AbortSignal) => {
      const url = `/api/demandes/titre-disponible?titre=${encodeURIComponent(titre)}`
      const { disponible } = await auth.requete<{ disponible: boolean }>(url, { signal })
      return disponible
    },
  }
}
// #endregion api

export type ApiDemandes = ReturnType<typeof creerApiDemandes>
