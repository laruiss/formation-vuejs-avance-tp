// API publique du module « auth » : les autres modules n'importent que d'ici.
export { CLE_AUTH, useAuth, type ContratAuth, type ImplementationAuth } from './contrat'
// L'implémentation retenue : à l'étape 08, le module auth passe à vue-auth3, sans rien changer ailleurs.
export { creerAuthMaison as creerAuth } from './auth-maison'
export type { Role, Utilisateur, ReponseJetons, CodeErreurAuth } from './types'
