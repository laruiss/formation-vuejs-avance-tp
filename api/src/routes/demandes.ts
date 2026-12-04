import type { FastifyPluginAsync } from 'fastify'
import { idSuivant } from '../donnees.ts'
import { accesRefuse, ErreurHttp, introuvable } from '../erreurs.ts'
import { authentifier } from '../jetons.ts'
import type { CategorieDemande, Demande, NouvelleDemande, Role, StatutDemande } from '../types.ts'

const CATEGORIES: CategorieDemande[] = ['materiel', 'acces', 'logiciel']
const DECISIONS: StatutDemande[] = ['validee', 'refusee']

const titreNormalise = (titre: string) => titre.trim().toLowerCase()
const estAdmin = (roles: Role[]) => roles.includes('admin')

interface ParamsId {
  id: string
}

export const routesDemandes: FastifyPluginAsync = async (app) => {
  const { donnees } = app
  // Toutes les routes de ce plugin demandent un jeton valide.
  app.addHook('onRequest', authentifier)

  // Liste : un agent ne voit que ses demandes, un admin les voit toutes. Filtre facultatif ?statut=
  app.get<{ Querystring: { statut?: string } }>('/', { config: { endpoint: 'demandes.lister' } }, async (request) => {
    const { utilisateur } = request
    const { statut } = request.query
    return donnees.demandes
      .filter((d) => estAdmin(utilisateur.roles) || d.demandeurId === utilisateur.id)
      .filter((d) => !statut || d.statut === statut)
      .sort((a, b) => b.creeeLe.localeCompare(a.creeeLe))
  })

  // Pour la règle de validation asynchrone du formulaire (RegleJS).
  // Route statique : Fastify la préfère à /:id, quel que soit l'ordre de déclaration.
  app.get<{ Querystring: { titre?: string } }>(
    '/titre-disponible',
    { config: { endpoint: 'demandes.titreDisponible' } },
    async (request) => {
      const titre = titreNormalise(request.query.titre ?? '')
      return { disponible: !donnees.demandes.some((d) => titreNormalise(d.titre) === titre) }
    },
  )

  app.get<{ Params: ParamsId }>('/:id', { config: { endpoint: 'demandes.detail' } }, async (request) => {
    const demande = donnees.demandes.find((d) => d.id === Number(request.params.id))
    if (!demande) throw introuvable()
    if (!estAdmin(request.utilisateur.roles) && demande.demandeurId !== request.utilisateur.id) throw accesRefuse()
    return demande
  })

  app.post<{ Body: Partial<NouvelleDemande> | undefined }>('/', { config: { endpoint: 'demandes.creer' } }, async (request, reply) => {
    const corps = request.body ?? {}
    const titre = corps.titre?.trim() ?? ''
    const erreurs: Record<string, string> = {}
    if (titre.length < 5) erreurs.titre = 'Le titre doit contenir au moins 5 caractères.'
    if (!corps.categorie || !CATEGORIES.includes(corps.categorie)) erreurs.categorie = 'Catégorie inconnue.'
    if ((corps.description ?? '').length > 500) erreurs.description = 'La description ne doit pas dépasser 500 caractères.'
    if (Object.keys(erreurs).length > 0) throw new ErreurHttp(422, 'Données invalides.', { erreurs })

    if (donnees.demandes.some((d) => titreNormalise(d.titre) === titreNormalise(titre))) {
      const message = 'Une demande porte déjà ce titre.'
      throw new ErreurHttp(409, message, { erreurs: { titre: message } })
    }

    const demande: Demande = {
      id: idSuivant(donnees.demandes),
      titre,
      description: corps.description ?? '',
      categorie: corps.categorie!,
      statut: 'en_attente',
      demandeurId: request.utilisateur.id,
      creeeLe: new Date().toISOString(),
    }
    donnees.demandes.push(demande)
    return reply.code(201).send(demande)
  })

  // Changement de statut : réservé aux admins, uniquement depuis « en attente ».
  app.patch<{ Params: ParamsId; Body: { statut?: StatutDemande } | undefined }>(
    '/:id',
    { config: { endpoint: 'demandes.changerStatut' } },
    async (request) => {
      if (!estAdmin(request.utilisateur.roles)) throw accesRefuse()
      const demande = donnees.demandes.find((d) => d.id === Number(request.params.id))
      if (!demande) throw introuvable()
      const statut = request.body?.statut
      if (!statut || !DECISIONS.includes(statut)) throw new ErreurHttp(422, 'Statut attendu : validee ou refusee.')
      if (demande.statut !== 'en_attente') throw new ErreurHttp(409, 'Cette demande a déjà été traitée.')
      demande.statut = statut
      return demande
    },
  )
}
