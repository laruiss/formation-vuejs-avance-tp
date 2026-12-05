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

export const CATEGORIES: { value: CategorieDemande; text: string }[] = [
  { value: 'materiel', text: 'Matériel' },
  { value: 'acces', text: 'Accès et habilitations' },
  { value: 'logiciel', text: 'Logiciel' },
]

export const LIBELLES_STATUT: Record<StatutDemande, string> = {
  en_attente: 'En attente',
  validee: 'Validée',
  refusee: 'Refusée',
}
