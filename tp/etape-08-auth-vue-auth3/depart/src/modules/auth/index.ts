// API publique du module « auth » : les autres modules n'importent que d'ici.
export { CLE_AUTH, useAuth, type ContratAuth, type ImplementationAuth } from './contrat'
// L'implémentation retenue. TODO (exercice 12) : passer à vue-auth3 en changeant cette ligne :
// export { creerAuthVueAuth3 as creerAuth } from './auth-vue-auth3'
export { creerAuthMaison as creerAuth } from './auth-maison'
export type { Role, Utilisateur, ReponseJetons, CodeErreurAuth } from './types'
