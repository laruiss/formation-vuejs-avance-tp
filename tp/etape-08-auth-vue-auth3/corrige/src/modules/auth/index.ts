// API publique du module « auth » : les autres modules n'importent que d'ici.
export { CLE_AUTH, useAuth, type ContratAuth, type ImplementationAuth } from './contrat'
// L'implémentation retenue : vue-auth3 (à l'étape 07 : auth-maison). Rien d'autre ne change dans l'application.
export { creerAuthVueAuth3 as creerAuth } from './auth-vue-auth3'
export type { Role, Utilisateur, ReponseJetons, CodeErreurAuth } from './types'
