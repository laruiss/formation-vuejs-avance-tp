import type { FastifyPluginAsync } from 'fastify'
import { erreurAuth, ErreurHttp } from '../erreurs.ts'
import { authentifier, emettreJetons } from '../jetons.ts'

interface CorpsConnexion {
  email?: string
  password?: string
}
interface CorpsInscription extends CorpsConnexion {
  nom?: string
}

export const routesAuth: FastifyPluginAsync = async (app) => {
  const { donnees } = app

  app.post<{ Body: CorpsConnexion | undefined }>('/login', { config: { endpoint: 'auth.login' } }, async (request, reply) => {
    const { email, password } = request.body ?? {}
    const compte = donnees.comptes.find((c) => c.email === email?.trim().toLowerCase() && c.motDePasse === password)
    if (!compte) throw erreurAuth('IDENTIFIANTS_INVALIDES', 'Adresse électronique ou mot de passe incorrect.')
    return emettreJetons(request, reply, compte.id)
  })

  app.post<{ Body: CorpsInscription | undefined }>('/register', { config: { endpoint: 'auth.register' } }, async (request, reply) => {
    const { nom, email, password } = request.body ?? {}
    const emailNormalise = email?.trim().toLowerCase()
    if (!nom?.trim() || !emailNormalise || !password) {
      throw new ErreurHttp(422, 'Nom, adresse électronique et mot de passe sont obligatoires.')
    }
    if (donnees.comptes.some((c) => c.email === emailNormalise)) {
      throw new ErreurHttp(409, 'Un compte existe déjà avec cette adresse.')
    }
    const id = Math.max(...donnees.comptes.map((c) => c.id)) + 1
    // Un nouveau compte reçoit toujours le rôle agent.
    donnees.comptes.push({ id, nom: nom.trim(), email: emailNormalise, motDePasse: password, roles: ['agent'] })
    return reply.code(201).send(emettreJetons(request, reply, id))
  })

  app.get('/user', { config: { endpoint: 'auth.user' }, onRequest: authentifier }, async (request) => request.utilisateur)

  app.post<{ Body: { refreshToken?: string } | undefined }>('/refresh', { config: { endpoint: 'auth.refresh' } }, async (request, reply) => {
    const refreshToken = request.body?.refreshToken
    const stocke = refreshToken ? donnees.jetonsRefresh.get(refreshToken) : undefined
    if (!refreshToken || !stocke) throw erreurAuth('REFRESH_INVALIDE', 'Session expirée, reconnectez-vous.')
    // Rotation : un jeton de rafraîchissement ne sert qu'une fois.
    donnees.jetonsRefresh.delete(refreshToken)
    return emettreJetons(request, reply, stocke.utilisateurId)
  })

  // Toujours 204, même sans jeton valide : se déconnecter ne doit jamais échouer.
  app.post('/logout', async (request, reply) => {
    const [, jeton] = (request.headers.authorization ?? '').split(' ')
    const stocke = jeton ? donnees.jetonsAcces.get(jeton) : undefined
    if (stocke) {
      for (const [cle, valeur] of donnees.jetonsAcces) if (valeur.utilisateurId === stocke.utilisateurId) donnees.jetonsAcces.delete(cle)
      for (const [cle, valeur] of donnees.jetonsRefresh) if (valeur.utilisateurId === stocke.utilisateurId) donnees.jetonsRefresh.delete(cle)
    }
    return reply.code(204).send()
  })
}
