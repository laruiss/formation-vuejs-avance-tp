// Données en mémoire : perdues à chaque redémarrage, comme celles de l'API simulée.
import type { Commentaire, Demande, Utilisateur } from './types.ts'

export interface CompteStocke extends Utilisateur {
  motDePasse: string
}

export interface JetonStocke {
  utilisateurId: number
  expireLe: number
}

export interface Donnees {
  comptes: CompteStocke[]
  demandes: Demande[]
  commentaires: Commentaire[]
  jetonsAcces: Map<string, JetonStocke>
  jetonsRefresh: Map<string, { utilisateurId: number }>
}

/** Réglages de simulation, pour les démonstrations. */
export interface Config {
  /** Latence ajoutée à chaque réponse, en millisecondes. */
  latenceMs: number
  /** Endpoints qui répondent une erreur 500 (ex. « demandes.lister »). */
  erreurs: Set<string>
  /** Durée de validité d'un jeton d'accès, en millisecondes. */
  dureeJetonMs: number
}

export const configParDefaut = (): Config => ({ latenceMs: 0, erreurs: new Set(), dureeJetonMs: 5 * 60_000 })

/** Même jeu de départ que l'API simulée : 3 comptes, 4 demandes, 2 commentaires. */
export function donneesInitiales(): Donnees {
  return {
    comptes: [
      { id: 1, nom: 'Camille Martin', email: 'agent@interieur.gouv.fr', motDePasse: 'agent', roles: ['agent'] },
      { id: 2, nom: 'Sacha Bernard', email: 'agent2@interieur.gouv.fr', motDePasse: 'agent', roles: ['agent'] },
      { id: 3, nom: 'Dominique Petit', email: 'admin@interieur.gouv.fr', motDePasse: 'admin', roles: ['admin'] },
    ],
    demandes: [
      {
        id: 1,
        titre: 'Badge perdu',
        description: 'Badge d’accès au bâtiment perdu le 12 novembre.',
        categorie: 'acces',
        statut: 'en_attente',
        demandeurId: 1,
        creeeLe: '2026-11-13T09:15:00.000Z',
      },
      {
        id: 2,
        titre: 'Second écran',
        description: 'Un second écran pour le poste de travail.',
        categorie: 'materiel',
        statut: 'validee',
        demandeurId: 1,
        creeeLe: '2026-11-04T14:30:00.000Z',
      },
      {
        id: 3,
        titre: 'Accès VPN',
        description: 'Accès VPN pour le télétravail.',
        categorie: 'acces',
        statut: 'refusee',
        demandeurId: 2,
        creeeLe: '2026-10-28T08:00:00.000Z',
      },
      {
        id: 4,
        titre: 'Licence de traitement de texte',
        description: '',
        categorie: 'logiciel',
        statut: 'en_attente',
        demandeurId: 2,
        creeeLe: '2026-11-17T16:45:00.000Z',
      },
    ],
    commentaires: [
      {
        id: 1,
        demandeId: 1,
        auteurId: 1,
        auteurNom: 'Camille Martin',
        texte: 'Le badge a sans doute été perdu dans le parking.',
        creeLe: '2026-11-13T10:00:00.000Z',
      },
      {
        id: 2,
        demandeId: 1,
        auteurId: 3,
        auteurNom: 'Dominique Petit',
        texte: 'Merci de passer à l’accueil avec une pièce d’identité.',
        creeLe: '2026-11-14T08:15:00.000Z',
      },
    ],
    jetonsAcces: new Map(),
    jetonsRefresh: new Map(),
  }
}

export function sansMotDePasse({ motDePasse: _, ...utilisateur }: CompteStocke): Utilisateur {
  return utilisateur
}

/** Prochain identifiant d'une collection. */
export const idSuivant = (elements: { id: number }[]) => Math.max(0, ...elements.map((e) => e.id)) + 1
