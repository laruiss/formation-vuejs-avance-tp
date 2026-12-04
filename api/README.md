# API Fastify « Gestion de demandes »

Un vrai serveur REST qui reprend exactement le contrat de l'API simulée par MSW (`src/mocks/` du projet final) : mêmes routes, mêmes codes HTTP, mêmes corps d'erreur, mêmes données de départ. Le front fonctionne avec l'un ou l'autre sans changer une ligne.

Les données sont en mémoire : elles repartent de zéro à chaque redémarrage.

## Lancer

```bash
npm run api                 # depuis la racine du dépôt (ou : npm start -w api)
npm run dev -w api          # redémarre à chaque modification
```

L'API écoute sur `http://127.0.0.1:3000/api`. Pas d'étape de build : Node exécute directement les fichiers `.ts`.

Comptes de test : `agent@interieur.gouv.fr` / `agent`, `agent2@interieur.gouv.fr` / `agent`, `admin@interieur.gouv.fr` / `admin`.

## Brancher le front

Aucune étape n'a le proxy par défaut : ajoutez-le dans le `vite.config.ts` de l'étape, puis lancez-la sans MSW dans un second terminal (exemple avec le projet final) :

```bash
VITE_MOCKS=false npm run dev -w tp/projet-final/depart
```

`VITE_MOCKS=false` désactive MSW. Le proxy de Vite transmet alors `/api/*` au serveur : front et API sont vus à la même adresse, donc pas de CORS à configurer, et l'en-tête `Authorization` des réponses reste lisible (vue-auth3 en a besoin).

Le proxy à ajouter dans `vite.config.ts` :

```ts
server: {
  proxy: { '/api': 'http://127.0.0.1:3000' },
},
```

## Routes

| Méthode | Route | Accès |
|---|---|---|
| POST | `/api/auth/login` · `/register` · `/refresh` · `/logout` | public |
| GET | `/api/auth/user` | connecté |
| GET | `/api/demandes?statut=` | connecté (un agent ne voit que les siennes) |
| GET | `/api/demandes/titre-disponible?titre=` | connecté |
| GET | `/api/demandes/:id` | auteur ou admin |
| POST | `/api/demandes` | connecté |
| PATCH | `/api/demandes/:id` | admin |
| GET · POST | `/api/demandes/:id/commentaires` | auteur de la demande ou admin |

## Simuler (démonstrations)

Les mêmes réglages qu'avec MSW, par variables d'environnement au démarrage :

```bash
LATENCE_MS=1500 ERREURS=demandes.lister,auth.refresh DUREE_JETON_S=30 npm run api
```

ou en cours de route, par les routes `/api/_simulation/*` (l'équivalent de `window.apiSimulee`) :

```bash
curl -X POST localhost:3000/api/_simulation/expirer-jetons     # montrer le rafraîchissement
curl -X POST localhost:3000/api/_simulation/reinitialiser
curl -X PATCH localhost:3000/api/_simulation/config \
  -H 'content-type: application/json' -d '{"latenceMs": 1500, "erreurs": ["demandes.lister"]}'
```

Ces routes n'ont pas d'authentification : elles sont désactivées quand `NODE_ENV=production`.

Noms d'endpoints utilisables dans `ERREURS` : `auth.login`, `auth.register`, `auth.user`, `auth.refresh`, `demandes.lister`, `demandes.titreDisponible`, `demandes.detail`, `demandes.creer`, `demandes.changerStatut`, `commentaires.lister`, `commentaires.ajouter`.

## Organisation

```
src/
  types.ts        contrat partagé avec le front (copie : à garder synchronisée)
  donnees.ts      données en mémoire et jeu de départ
  erreurs.ts      ErreurHttp et gestionnaire d'erreurs : { message, code?, erreurs? }
  jetons.ts       hook authentifier (→ request.utilisateur) et émission des jetons
  routes/         un plugin Fastify par ressource
  app.ts          construireApp() : l'app sans écoute réseau (utilisée par les tests)
  serveur.ts      démarrage
test/             node:test + app.inject(), portés des tests MSW
```

Quelques choix :

- **Validation écrite à la main** plutôt qu'en JSON Schema : Fastify répondrait 400 dans son propre format, alors que le front attend 422 avec `erreurs: { champ: message }`.
- **Les handlers lèvent des `ErreurHttp`** ; un seul gestionnaire d'erreurs construit les réponses.
- **Corps JSON vide accepté** : Fastify le refuse par défaut, mais l'API simulée l'accepte (`/refresh`, `/logout`).

## Vérifier

```bash
npm test -w api             # 28 tests
npm run typecheck -w api
```
