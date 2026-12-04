import type { FastifyPluginAsync, FastifyRequest } from 'fastify'
import { idSuivant } from '../donnees.ts'
import { accesRefuse, ErreurHttp, introuvable } from '../erreurs.ts'
import { authentifier } from '../jetons.ts'
import { LONGUEUR_MAX_COMMENTAIRE, type Commentaire, type NouveauCommentaire } from '../types.ts'

type RequeteDemande = FastifyRequest<{ Params: { id: string } }>

export const routesCommentaires: FastifyPluginAsync = async (app) => {
  const { donnees } = app
  app.addHook('onRequest', authentifier)

  /** Mêmes droits que la demande : son auteur et les administrateurs. Renvoie l'identifiant de la demande. */
  function verifierAcces(request: RequeteDemande): number {
    const id = Number(request.params.id)
    const demande = donnees.demandes.find((d) => d.id === id)
    if (!demande) throw introuvable()
    const { utilisateur } = request
    if (!utilisateur.roles.includes('admin') && demande.demandeurId !== utilisateur.id) throw accesRefuse()
    return id
  }

  // Liste chronologique (le plus ancien d'abord).
  app.get<{ Params: { id: string } }>('/:id/commentaires', { config: { endpoint: 'commentaires.lister' } }, async (request) => {
    const id = verifierAcces(request)
    return donnees.commentaires.filter((c) => c.demandeId === id).sort((a, b) => a.creeLe.localeCompare(b.creeLe))
  })

  app.post<{ Params: { id: string }; Body: Partial<NouveauCommentaire> | undefined }>(
    '/:id/commentaires',
    { config: { endpoint: 'commentaires.ajouter' } },
    async (request, reply) => {
      const id = verifierAcces(request)
      const texte = request.body?.texte
      const nettoye = typeof texte === 'string' ? texte.trim() : ''
      if (!nettoye || nettoye.length > LONGUEUR_MAX_COMMENTAIRE) {
        const message = !nettoye
          ? 'Le commentaire est vide.'
          : `Le commentaire ne doit pas dépasser ${LONGUEUR_MAX_COMMENTAIRE} caractères.`
        throw new ErreurHttp(422, message, { erreurs: { texte: message } })
      }

      const commentaire: Commentaire = {
        id: idSuivant(donnees.commentaires),
        demandeId: id,
        auteurId: request.utilisateur.id,
        auteurNom: request.utilisateur.nom,
        texte: nettoye,
        creeLe: new Date().toISOString(),
      }
      donnees.commentaires.push(commentaire)
      return reply.code(201).send(commentaire)
    },
  )
}
