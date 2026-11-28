// Aides pour tester l'API simulée (et, plus tard, le code qui l'appelle).
import type { ReponseJetons } from '@/modules/auth/types'

export const json = { 'Content-Type': 'application/json' }

export async function connecter(email: string, password: string): Promise<ReponseJetons> {
  const reponse = await fetch('/api/auth/login', { method: 'POST', headers: json, body: JSON.stringify({ email, password }) })
  if (!reponse.ok) throw new Error(`Connexion impossible (${reponse.status})`)
  return reponse.json()
}

export const connecterAgent = () => connecter('agent@interieur.gouv.fr', 'agent')
export const connecterAdmin = () => connecter('admin@interieur.gouv.fr', 'admin')

export const bearer = (jeton: string) => ({ Authorization: `Bearer ${jeton}` })
