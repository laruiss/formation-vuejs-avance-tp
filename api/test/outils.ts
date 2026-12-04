// Aides de test : chaque test construit sa propre app, appelée sans réseau par app.inject().
import type { FastifyInstance, InjectOptions } from 'fastify'
import { construireApp, type OptionsApp } from '../src/app.ts'
import type { ReponseJetons } from '../src/types.ts'

export type App = FastifyInstance

export function nouvelleApp(options: OptionsApp = {}): App {
  return construireApp({ simulation: true, ...options })
}

export const bearer = (jeton: string) => ({ authorization: `Bearer ${jeton}` })

export async function appeler(app: App, options: InjectOptions) {
  const reponse = await app.inject(options)
  return { status: reponse.statusCode, corps: reponse.body ? reponse.json() : undefined, entetes: reponse.headers }
}

export const get = (app: App, url: string, jeton?: string) =>
  appeler(app, { method: 'GET', url, headers: jeton ? bearer(jeton) : {} })

export const envoyer = (app: App, method: 'POST' | 'PATCH', url: string, payload: object, jeton?: string) =>
  appeler(app, { method, url, payload, headers: jeton ? bearer(jeton) : {} })

export async function connecter(app: App, email: string, password: string): Promise<ReponseJetons> {
  const { status, corps } = await envoyer(app, 'POST', '/api/auth/login', { email, password })
  if (status !== 200) throw new Error(`Connexion impossible (${status})`)
  return corps
}

export const connecterAgent = (app: App) => connecter(app, 'agent@interieur.gouv.fr', 'agent')
export const connecterAgent2 = (app: App) => connecter(app, 'agent2@interieur.gouv.fr', 'agent')
export const connecterAdmin = (app: App) => connecter(app, 'admin@interieur.gouv.fr', 'admin')
