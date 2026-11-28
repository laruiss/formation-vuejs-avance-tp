// Données en mémoire de l'API simulée. Remises à zéro par reinitialiserApiSimulee().
import type { Utilisateur } from '@/modules/auth/types'
import type { Demande } from '@/modules/demandes/types'
import type { Commentaire } from '@/modules/commentaires/types'

/** Comptes de test : à communiquer aux participants. */
export const COMPTES_DE_TEST = [
  { email: 'agent@interieur.gouv.fr', motDePasse: 'agent', role: 'agent' },
  { email: 'agent2@interieur.gouv.fr', motDePasse: 'agent', role: 'agent' },
  { email: 'admin@interieur.gouv.fr', motDePasse: 'admin', role: 'admin' },
] as const

interface CompteStocke extends Utilisateur {
  motDePasse: string
}

interface JetonStocke {
  utilisateurId: number
  expireLe: number
}

/** Réglages de simulation, modifiables pendant les démos et dans les tests. */
export interface ConfigApiSimulee {
  /** Latence ajoutée à chaque réponse, en millisecondes. */
  latenceMs: number
  /** Endpoints qui répondent une erreur 500 (ex. « demandes.lister »). */
  erreurs: Set<string>
  /** Durée de validité d'un jeton d'accès, en millisecondes. */
  dureeJetonMs: number
}

function comptesInitiaux(): CompteStocke[] {
  return [
    { id: 1, nom: 'Camille Martin', email: 'agent@interieur.gouv.fr', motDePasse: 'agent', roles: ['agent'] },
    { id: 2, nom: 'Sacha Bernard', email: 'agent2@interieur.gouv.fr', motDePasse: 'agent', roles: ['agent'] },
    { id: 3, nom: 'Dominique Petit', email: 'admin@interieur.gouv.fr', motDePasse: 'admin', roles: ['admin'] },
  ]
}

function demandesInitiales(): Demande[] {
  return [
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
  ]
}

function commentairesInitiaux(): Commentaire[] {
  return [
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
  ]
}

export const db = {
  comptes: comptesInitiaux(),
  demandes: demandesInitiales(),
  commentaires: commentairesInitiaux(),
  jetonsAcces: new Map<string, JetonStocke>(),
  jetonsRefresh: new Map<string, { utilisateurId: number }>(),
  config: { latenceMs: 0, erreurs: new Set<string>(), dureeJetonMs: 5 * 60_000 } as ConfigApiSimulee,
}

export function reinitialiserApiSimulee(): void {
  db.comptes = comptesInitiaux()
  db.demandes = demandesInitiales()
  db.commentaires = commentairesInitiaux()
  db.jetonsAcces.clear()
  db.jetonsRefresh.clear()
  db.config = { latenceMs: 0, erreurs: new Set(), dureeJetonMs: 5 * 60_000 }
}

export function configurerApiSimulee(reglages: Partial<Omit<ConfigApiSimulee, 'erreurs'>> & { erreurs?: string[] }): void {
  const { erreurs, ...reste } = reglages
  Object.assign(db.config, reste)
  if (erreurs) db.config.erreurs = new Set(erreurs)
}

// #region instantane
/** Les données, sous forme de texte : le navigateur les conserve d'un rechargement à l'autre (browser.ts). */
export function exporterApiSimulee(): string {
  const { comptes, demandes, commentaires, jetonsAcces, jetonsRefresh } = db
  return JSON.stringify({ comptes, demandes, commentaires, jetonsAcces: [...jetonsAcces], jetonsRefresh: [...jetonsRefresh] })
}

export function importerApiSimulee(texte: string): void {
  const donnees = JSON.parse(texte) as {
    comptes: CompteStocke[]
    demandes: Demande[]
    commentaires?: Commentaire[]
    jetonsAcces: [string, JetonStocke][]
    jetonsRefresh: [string, { utilisateurId: number }][]
  }
  db.comptes = donnees.comptes
  db.demandes = donnees.demandes
  db.commentaires = donnees.commentaires ?? commentairesInitiaux()
  db.jetonsAcces = new Map(donnees.jetonsAcces)
  db.jetonsRefresh = new Map(donnees.jetonsRefresh)
}
// #endregion instantane

/** Fait expirer tous les jetons d'accès en cours (pour montrer le rafraîchissement). */
export function expirerJetons(): void {
  for (const jeton of db.jetonsAcces.values()) jeton.expireLe = 0
}

export function sansMotDePasse({ motDePasse: _, ...utilisateur }: CompteStocke): Utilisateur {
  return utilisateur
}
