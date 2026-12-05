import {
  configurerApiSimulee,
  expirerJetons,
  exporterApiSimulee,
  importerApiSimulee,
  reinitialiserApiSimulee,
} from './db'

/** Clé de sessionStorage : les données simulées survivent au rechargement, pas à la fermeture de l'onglet. */
const CLE_STOCKAGE = 'api-simulee'

/**
 * Démarre l'API simulée dans le navigateur : en développement, ou dans un build de démonstration (VITE_MOCKS=true).
 *
 * Réglages par l'URL, pratiques en démo :
 *   ?latence=1500            → chaque réponse met 1,5 s
 *   ?erreur=demandes.lister  → cet endpoint répond 500 (plusieurs : séparés par des virgules)
 *
 * Dans la console du navigateur : window.apiSimulee.expirerJetons(), .configurer({...}), .reinitialiser()
 *
 * Les données (comptes, demandes, jetons) sont conservées dans sessionStorage : une demande créée
 * ou une session ouverte survivent au rechargement de la page, comme avec un vrai serveur.
 */
export async function demarrerApiSimulee(): Promise<void> {
  // #region activation
  // Accès complets (import.meta.env.X) : Vite les remplace par des constantes au build, et le code de MSW
  // disparaît du bundle de production. Une déstructuration (const { DEV } = import.meta.env) l'y laisserait.
  const active = import.meta.env.DEV ? import.meta.env.VITE_MOCKS !== 'false' : import.meta.env.VITE_MOCKS === 'true'
  if (!active) return
  // #endregion activation

  const [{ network }, { handlers }] = await Promise.all([import('virtual:msw'), import('./handlers')])
  network.configure({
    handlers,
    // Prévenir seulement pour un appel /api/ sans handler : les fichiers servis par Vite
    // (modules, page rechargée…) ne passent pas par l'API simulée.
    onUnhandledFrame({ frame, defaults }) {
      if (frame.protocol !== 'http') return defaults.warn()
      const { request } = frame.data as { request: Request } // trame HTTP : elle porte la requête
      if (new URL(request.url).pathname.startsWith('/api/')) defaults.warn()
    },
  })
  await network.enable()

  const sauvegarde = sessionStorage.getItem(CLE_STOCKAGE)
  if (sauvegarde) importerApiSimulee(sauvegarde)
  window.addEventListener('pagehide', () => sessionStorage.setItem(CLE_STOCKAGE, exporterApiSimulee()))

  const params = new URLSearchParams(window.location.search)
  configurerApiSimulee({
    latenceMs: Number(params.get('latence') ?? 0),
    erreurs: params.get('erreur')?.split(',').filter(Boolean) ?? [],
  })

  Object.assign(window, {
    apiSimulee: {
      configurer: configurerApiSimulee,
      expirerJetons,
      reinitialiser() {
        reinitialiserApiSimulee()
        sessionStorage.removeItem(CLE_STOCKAGE)
      },
    },
  })
}
