// Augmente les types de Vue Router : `to.meta.titre` est typé partout (guards, afterEach, composants).
// Ce fichier est pris en compte parce que tsconfig.json inclut `src/**/*.ts`.
// L'import le rend « module » : sans import ni export, declare module REMPLACERAIT les types de vue-router.

// #region route-meta
import type { Role } from '@/modules/auth/types'

declare module 'vue-router' {
  interface RouteMeta {
    /** Titre de la page (RGAA : il change à chaque navigation). */
    titre?: string
    /** Jour 4 : route réservée aux utilisateurs connectés. */
    requiresAuth?: boolean
    /** Jour 4 : rôles autorisés. */
    roles?: Role[]
  }
}
// #endregion route-meta
