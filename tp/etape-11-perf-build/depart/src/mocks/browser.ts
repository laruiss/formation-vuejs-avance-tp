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
  // TODO 2 — Activer l'API simulée en développement (sauf VITE_MOCKS=false) et dans le build de démonstration
  // (npm run build:demo : mode « demo », fichier .env.demo, VITE_MOCKS=true), mais jamais dans un build normal.
  // Vérifiez : après npm run build, dist/ ne doit contenir ni mockServiceWorker.js ni le code de MSW.
  // Piège : écrivez import.meta.env.DEV et import.meta.env.VITE_MOCKS en entier (pas de déstructuration).
  if (!import.meta.env.DEV) return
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
