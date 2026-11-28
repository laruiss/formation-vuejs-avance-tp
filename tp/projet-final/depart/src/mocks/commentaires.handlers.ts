import { http, HttpResponse } from 'msw/http'
import type { Utilisateur } from '@/modules/auth/types'
import { LONGUEUR_MAX_COMMENTAIRE, type Commentaire, type NouveauCommentaire } from '@/modules/commentaires/types'
import { db } from './db'
import { simuler, utilisateurConnecte } from './outils'

/** Mêmes droits que la demande : son auteur et les administrateurs. Renvoie une réponse d'erreur, ou rien. */
function verifierAcces(utilisateur: Utilisateur, id: number): Response | undefined {
  const demande = db.demandes.find((d) => d.id === id)
  if (!demande) return HttpResponse.json({ message: 'Demande introuvable.' }, { status: 404 })
  if (!utilisateur.roles.includes('admin') && demande.demandeurId !== utilisateur.id) {
    return HttpResponse.json({ message: 'Accès refusé.' }, { status: 403 })
  }
  return undefined
}

export const commentairesHandlers = [
  // Liste chronologique (le plus ancien d'abord).
  http.get('/api/demandes/:id/commentaires', async ({ request, params }) => {
    const erreur = await simuler('commentaires.lister')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur
    const id = Number(params.id)
    const refus = verifierAcces(utilisateur, id)
    if (refus) return refus

    const commentaires = db.commentaires
      .filter((c) => c.demandeId === id)
      .sort((a, b) => a.creeLe.localeCompare(b.creeLe))
    return HttpResponse.json(commentaires)
  }),

  http.post('/api/demandes/:id/commentaires', async ({ request, params }) => {
    const erreur = await simuler('commentaires.ajouter')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur
    const id = Number(params.id)
    const refus = verifierAcces(utilisateur, id)
    if (refus) return refus

    const { texte } = (await request.json().catch(() => ({}))) as Partial<NouveauCommentaire>
    const nettoye = texte?.trim() ?? ''
    if (!nettoye || nettoye.length > LONGUEUR_MAX_COMMENTAIRE) {
      const message = !nettoye
        ? 'Le commentaire est vide.'
        : `Le commentaire ne doit pas dépasser ${LONGUEUR_MAX_COMMENTAIRE} caractères.`
      return HttpResponse.json({ message, erreurs: { texte: message } }, { status: 422 })
    }

    const commentaire: Commentaire = {
      id: Math.max(0, ...db.commentaires.map((c) => c.id)) + 1,
      demandeId: id,
      auteurId: utilisateur.id,
      auteurNom: utilisateur.nom,
      texte: nettoye,
      creeLe: new Date().toISOString(),
    }
    db.commentaires.push(commentaire)
    return HttpResponse.json(commentaire, { status: 201 })
  }),
]
