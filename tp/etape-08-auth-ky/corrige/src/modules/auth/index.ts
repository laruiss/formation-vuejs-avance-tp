// API publique du module « auth » : les autres modules n'importent que d'ici.
export { CLE_AUTH, useAuth, type ContratAuth, type ImplementationAuth } from './contrat'
// L'implémentation retenue : ky (à l'étape 07 : auth-maison). Rien d'autre ne change dans l'application.
export { creerAuthKy as creerAuth } from './auth-ky'
export type { Role, Utilisateur, ReponseJetons, CodeErreurAuth } from './types'
