import { http, HttpResponse } from 'msw/http'
import { db } from './db'
import { emettreJetons, erreurAuth, simuler, utilisateurConnecte } from './outils'

interface CorpsConnexion {
  email?: string
  password?: string
}
interface CorpsInscription extends CorpsConnexion {
  nom?: string
}

export const authHandlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const erreur = await simuler('auth.login')
    if (erreur) return erreur
    const { email, password } = (await request.json()) as CorpsConnexion
    const compte = db.comptes.find((c) => c.email === email?.trim().toLowerCase() && c.motDePasse === password)
    if (!compte) return erreurAuth('IDENTIFIANTS_INVALIDES', 'Adresse électronique ou mot de passe incorrect.')
    return emettreJetons(compte.id)
  }),

  http.post('/api/auth/register', async ({ request }) => {
    const erreur = await simuler('auth.register')
    if (erreur) return erreur
    const { nom, email, password } = (await request.json()) as CorpsInscription
    const emailNormalise = email?.trim().toLowerCase()
    if (!nom?.trim() || !emailNormalise || !password) {
      return HttpResponse.json({ message: 'Nom, adresse électronique et mot de passe sont obligatoires.' }, { status: 422 })
    }
    if (db.comptes.some((c) => c.email === emailNormalise)) {
      return HttpResponse.json({ message: 'Un compte existe déjà avec cette adresse.' }, { status: 409 })
    }
    const id = Math.max(...db.comptes.map((c) => c.id)) + 1
    // Un nouveau compte reçoit toujours le rôle agent.
    db.comptes.push({ id, nom: nom.trim(), email: emailNormalise, motDePasse: password, roles: ['agent'] })
    return emettreJetons(id, 201)
  }),

  http.get('/api/auth/user', async ({ request }) => {
    const erreur = await simuler('auth.user')
    if (erreur) return erreur
    const utilisateur = utilisateurConnecte(request)
    if (utilisateur instanceof Response) return utilisateur
    return HttpResponse.json(utilisateur)
  }),

  // #region refresh
  http.post('/api/auth/refresh', async ({ request }) => {
    const erreur = await simuler('auth.refresh')
    if (erreur) return erreur
    const { refreshToken } = (await request.json().catch(() => ({}))) as { refreshToken?: string }
    const stocke = refreshToken ? db.jetonsRefresh.get(refreshToken) : undefined
    if (!refreshToken || !stocke) return erreurAuth('REFRESH_INVALIDE', 'Session expirée, reconnectez-vous.')
    // Rotation : un jeton de rafraîchissement ne sert qu'une fois.
    db.jetonsRefresh.delete(refreshToken)
    return emettreJetons(stocke.utilisateurId)
  }),
  // #endregion refresh

  http.post('/api/auth/logout', async ({ request }) => {
    const [, jeton] = (request.headers.get('authorization') ?? '').split(' ')
    const stocke = jeton ? db.jetonsAcces.get(jeton) : undefined
    if (stocke) {
      for (const [cle, valeur] of db.jetonsAcces) if (valeur.utilisateurId === stocke.utilisateurId) db.jetonsAcces.delete(cle)
      for (const [cle, valeur] of db.jetonsRefresh) if (valeur.utilisateurId === stocke.utilisateurId) db.jetonsRefresh.delete(cle)
    }
    return new HttpResponse(null, { status: 204 })
  }),
]
