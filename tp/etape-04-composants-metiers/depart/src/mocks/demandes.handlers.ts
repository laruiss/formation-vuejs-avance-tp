import { http, HttpResponse } from 'msw/http'
import type { CategorieDemande, Demande, NouvelleDemande, StatutDemande } from '@/modules/demandes/types'
import { db } from './db'
import { simuler, utilisateurConnecte } from './outils'

const CATEGORIES: CategorieDemande[] = ['materiel', 'acces', 'logiciel']
const DECISIONS: StatutDemande[] = ['validee', 'refusee']

const titreNormalise = (titre: string) => titre.trim().toLowerCase()
const estAdmin = (roles: string[]) => roles.includes('admin')

export const demandesHandlers = [
  // Liste : un agent ne voit que ses demandes, un admin les voit toutes. Filtre facultatif ?statut=
  http.get('/api/demandes', async ({ request }) => {
    const erreur = await simuler('demandes.lister')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur

    const statut = new URL(request.url).searchParams.get('statut')
    const demandes = db.demandes
      .filter((d) => estAdmin(utilisateur.roles) || d.demandeurId === utilisateur.id)
      .filter((d) => !statut || d.statut === statut)
      .sort((a, b) => b.creeeLe.localeCompare(a.creeeLe))
    return HttpResponse.json(demandes)
  }),

  // Pour la règle de validation asynchrone du formulaire (RegleJS).
  http.get('/api/demandes/titre-disponible', async ({ request }) => {
    const erreur = await simuler('demandes.titreDisponible')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur
    const titre = titreNormalise(new URL(request.url).searchParams.get('titre') ?? '')
    return HttpResponse.json({ disponible: !db.demandes.some((d) => titreNormalise(d.titre) === titre) })
  }),

  http.get('/api/demandes/:id', async ({ request, params }) => {
    const erreur = await simuler('demandes.detail')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur

    const demande = db.demandes.find((d) => d.id === Number(params.id))
    if (!demande) return HttpResponse.json({ message: 'Demande introuvable.' }, { status: 404 })
    if (!estAdmin(utilisateur.roles) && demande.demandeurId !== utilisateur.id) {
      return HttpResponse.json({ message: 'Accès refusé.' }, { status: 403 })
    }
    return HttpResponse.json(demande)
  }),

  http.post('/api/demandes', async ({ request }) => {
    const erreur = await simuler('demandes.creer')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur

    const corps = (await request.json()) as Partial<NouvelleDemande>
    const titre = corps.titre?.trim() ?? ''
    const erreurs: Record<string, string> = {}
    if (titre.length < 5) erreurs.titre = 'Le titre doit contenir au moins 5 caractères.'
    if (!corps.categorie || !CATEGORIES.includes(corps.categorie)) erreurs.categorie = 'Catégorie inconnue.'
    if ((corps.description ?? '').length > 500) erreurs.description = 'La description ne doit pas dépasser 500 caractères.'
    if (Object.keys(erreurs).length > 0) {
      return HttpResponse.json({ message: 'Données invalides.', erreurs }, { status: 422 })
    }
    if (db.demandes.some((d) => titreNormalise(d.titre) === titreNormalise(titre))) {
      return HttpResponse.json({ message: 'Une demande porte déjà ce titre.', erreurs: { titre: 'Une demande porte déjà ce titre.' } }, { status: 409 })
    }

    const demande: Demande = {
      id: Math.max(0, ...db.demandes.map((d) => d.id)) + 1,
      titre,
      description: corps.description ?? '',
      categorie: corps.categorie!,
      statut: 'en_attente',
      demandeurId: utilisateur.id,
      creeeLe: new Date().toISOString(),
    }
    db.demandes.push(demande)
    return HttpResponse.json(demande, { status: 201 })
  }),

  // Changement de statut : réservé aux admins, uniquement depuis « en attente ».
  http.patch('/api/demandes/:id', async ({ request, params }) => {
    const erreur = await simuler('demandes.changerStatut')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur
    if (!estAdmin(utilisateur.roles)) return HttpResponse.json({ message: 'Accès refusé.' }, { status: 403 })

    const demande = db.demandes.find((d) => d.id === Number(params.id))
    if (!demande) return HttpResponse.json({ message: 'Demande introuvable.' }, { status: 404 })
    const { statut } = (await request.json()) as { statut?: StatutDemande }
    if (!statut || !DECISIONS.includes(statut)) {
      return HttpResponse.json({ message: 'Statut attendu : validee ou refusee.' }, { status: 422 })
    }
    if (demande.statut !== 'en_attente') {
      return HttpResponse.json({ message: 'Cette demande a déjà été traitée.' }, { status: 409 })
    }
    demande.statut = statut
    return HttpResponse.json(demande)
  }),
]
