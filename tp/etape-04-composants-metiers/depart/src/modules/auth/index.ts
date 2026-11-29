// API publique du module « auth » : les autres modules n'importent que d'ici.
export { CLE_AUTH, useAuth, type ContratAuth } from './contrat'
export { creerAuthProvisoire } from './auth-provisoire'
export type { Role, Utilisateur, ReponseJetons, CodeErreurAuth } from './types'
