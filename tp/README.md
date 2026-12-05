# Travaux pratiques : « Gestion de demandes »

Tout au long de la formation, vous construisez une application interne qui permet de **créer et de suivre des demandes**, par exemple un badge, un accès ou du matériel :

- un **agent** crée des demandes et suit les siennes ;
- un **administrateur** voit toutes les demandes et les valide ou les refuse.

## Démarrer

**Une seule fois**, à la racine du dépôt (et non dans `tp/`) :

```bash
npm install
```

**Pour chaque exercice**, lancez, depuis la racine du dépôt, le dossier `depart` de l'étape indiquée sur la slide d'exercice :

```bash
npm run dev        -w tp/etape-01-architecture/depart                  # lance l'application
npm run test:watch -w tp/etape-01-architecture/depart                  # relance les tests à chaque sauvegarde
npm run test:watch -w tp/etape-01-architecture/depart -- useRequete    # seulement les fichiers de test contenant « useRequete »
npm test           -w tp/etape-01-architecture/depart                  # lance les tests une fois
npm run test:ui    -w tp/etape-01-architecture/depart                  # interface web de Vitest (adresse affichée dans le terminal)
```

Gardez deux terminaux ouverts : un pour `npm run dev`, un pour `npm run test:watch`.

Raccourcis depuis la racine, avec le numéro de l'étape : `npm run dev:03` et `npm run test:03` (interface web de Vitest). Pour l'étape 08 : `dev:08-vue-auth3` ou `dev:08-ky` ; pour le projet final : `dev:projet-final`.

L'adresse de l'application s'affiche dans le terminal (`Local: http://localhost:5173/`). Si une autre application occupe déjà ce port, Vite prend le suivant (5174…). Fiez-vous à l'adresse affichée.

L'énoncé de l'étape est dans `tp/<étape>/depart/README.md`, et dans l'application, derrière le bouton « Énoncé » en bas à droite. Vous travaillez dans `tp/<étape>/depart/src`. La solution d'une étape est dans `tp/<étape>/corrige` ; pour la lancer, ajoutez `-corrige` au raccourci (`npm run dev:03-corrige`, `npm run test:03-corrige`).

### Si vous prenez du retard

Chaque étape repart de la solution de l'étape précédente. Vous pouvez donc toujours lancer le `depart` de l'étape suivante, même si vous n'avez pas fini la vôtre : votre travail reste dans le dossier de votre étape, rien n'est écrasé.

Pour le garder à l'abri, travaillez sur votre propre branche Git. Créez-la une fois, au début de la formation :

```bash
git switch -c mon-travail
```

Si vous avez téléchargé le dépôt en ZIP depuis GitHub (au lieu de le cloner), le dossier n'est pas encore un dépôt Git. Initialisez-le d'abord, à la racine, puis créez votre branche comme ci-dessus :

```bash
git init -b main
git add .
git commit -m "Points de départ"
```

Puis commitez à la fin de chaque étape :

```bash
git add tp/etape-03-navigation
git commit -m "Étape 03 : mon travail"
```

Pour voir ce que vous avez modifié, puis ce que l'exercice attendait :

```bash
git diff main -- tp/etape-03-navigation/depart                                  # vos modifications
git diff --no-index tp/etape-03-navigation/depart/src tp/etape-03-navigation/corrige/src   # l'écart avec le corrigé
```

Si le formateur publie une mise à jour du dépôt pendant la formation, récupérez-la sans perdre votre travail :

```bash
git switch main && git pull && git switch mon-travail && git merge main
```

Ces commandes ne fonctionnent que si vous avez cloné le dépôt. Avec un ZIP, téléchargez la nouvelle version dans un autre dossier.

## Comptes de test

| Rôle | Adresse électronique | Mot de passe |
| --- | --- | --- |
| Agent | `agent@interieur.gouv.fr` | `agent` |
| Agent (second compte) | `agent2@interieur.gouv.fr` | `agent` |
| Administrateur | `admin@interieur.gouv.fr` | `admin` |

## L'API simulée

Il n'y a pas de serveur : en développement comme dans les tests, les appels à `/api/...` sont interceptés par [MSW](https://mswjs.io/). Dans les tests, les données repartent de leur état initial à chaque test ; dans le navigateur, elles sont conservées le temps de l'onglet (voir plus bas).

### Endpoints

| Méthode | URL | Rôle | Réponse |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | — | `{ accessToken, refreshToken, expiresIn, user }` ; 401 `IDENTIFIANTS_INVALIDES` |
| POST | `/api/auth/register` | — | idem (201), rôle agent ; 409 si l'adresse existe, 422 si un champ manque |
| GET | `/api/auth/user` | connecté | l'utilisateur courant |
| POST | `/api/auth/refresh` | — | corps `{ refreshToken }` → nouveaux jetons ; 401 `REFRESH_INVALIDE` (un refresh token ne sert qu'une fois) |
| POST | `/api/auth/logout` | connecté | 204, jetons invalidés |
| GET | `/api/demandes?statut=` | connecté | agent : ses demandes ; admin : toutes (plus récentes en tête) |
| GET | `/api/demandes/titre-disponible?titre=` | connecté | `{ disponible: boolean }` |
| GET | `/api/demandes/:id` | connecté | 403 si ce n'est pas la vôtre (agent), 404 si inconnue |
| POST | `/api/demandes` | connecté | corps `{ titre, categorie, description }` → 201 ; 422 (champs), 409 (titre déjà pris) |
| PATCH | `/api/demandes/:id` | admin | corps `{ statut: 'validee' \| 'refusee' }` ; 409 si déjà traitée |

Les appels protégés attendent l'en-tête `Authorization: Bearer <accessToken>`. Sans jeton valide, ils répondent **401** avec un `code` : `JETON_ABSENT`, `JETON_INVALIDE` ou `JETON_EXPIRE`. Le jeton d'accès reste valable 5 minutes.

### Simuler la lenteur, les erreurs et l'expiration

Dans l'URL de l'application :

| Paramètre | Effet |
| --- | --- |
| `?latence=1500` | chaque réponse met 1,5 s |
| `?erreur=demandes.lister` | cet appel répond une erreur 500 (plusieurs : `?erreur=demandes.lister,demandes.creer`) |

Noms utilisables : `auth.login`, `auth.register`, `auth.user`, `auth.refresh`, `demandes.lister`, `demandes.detail`, `demandes.creer`, `demandes.changerStatut`, `demandes.titreDisponible`.

Dans la console du navigateur :

```js
apiSimulee.expirerJetons()                 // le prochain appel répondra 401 JETON_EXPIRE
apiSimulee.configurer({ latenceMs: 800 })
apiSimulee.reinitialiser()                 // données de départ (efface aussi la sauvegarde)
```

Dans le navigateur, les données simulées (comptes, demandes, jetons) sont conservées dans `sessionStorage` : une demande créée ou une session ouverte survivent au rechargement de la page, comme avec un vrai serveur. Elles disparaissent à la fermeture de l'onglet.

Dans les tests, importez `configurerApiSimulee` et `expirerJetons` depuis `@/mocks/db`. Les données sont réinitialisées après chaque test.

## Organisation d'une étape

```text
src/
  modules/<domaine>/   code par fonctionnalité (types, composants, composables, store)
  mocks/               API simulée : handlers MSW partagés navigateur + tests
  router/  views/
```
