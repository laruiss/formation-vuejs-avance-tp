// Démarrage : npm start -w api   (ou npm run dev -w api pour redémarrer à chaque modification)
//
// Variables d'environnement, toutes facultatives :
//   PORT=3000  HOST=127.0.0.1
//   LATENCE_MS=1500                        chaque réponse met 1,5 s
//   ERREURS=demandes.lister,auth.refresh   ces endpoints répondent 500
//   DUREE_JETON_S=300                      durée de validité d'un jeton d'accès
//   NODE_ENV=production                    désactive les routes /api/_simulation/*
import { construireApp } from './app.ts'

const env = process.env
const port = Number(env.PORT ?? 3000)
const host = env.HOST ?? '127.0.0.1'
const production = env.NODE_ENV === 'production'

const app = construireApp({
  simulation: !production,
  logger: { level: production ? 'info' : 'warn' },
  config: {
    latenceMs: Number(env.LATENCE_MS ?? 0),
    erreurs: new Set(env.ERREURS?.split(',').filter(Boolean)),
    ...(env.DUREE_JETON_S && { dureeJetonMs: Number(env.DUREE_JETON_S) * 1000 }),
  },
})

await app.listen({ port, host })

console.log(`API sur http://${host}:${port}/api`)
console.log('Comptes de test : agent@interieur.gouv.fr / agent, agent2@interieur.gouv.fr / agent, admin@interieur.gouv.fr / admin')
if (!production) console.log(`Simulation : http://${host}:${port}/api/_simulation/config`)
