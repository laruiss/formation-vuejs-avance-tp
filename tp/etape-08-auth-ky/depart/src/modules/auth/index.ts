// API publique du module « auth » : les autres modules n'importent que d'ici.
export { CLE_AUTH, useAuth, type ContratAuth, type ImplementationAuth } from './contrat'
// L'implémentation retenue. TODO (exercice 12) : passer à ky en changeant cette ligne :
// export { creerAuthKy as creerAuth } from './auth-ky'
export { creerAuthMaison as creerAuth } from './auth-maison'
export type { Role, Utilisateur, ReponseJetons, CodeErreurAuth } from './types'
