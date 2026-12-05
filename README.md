# Formation Vue.js 3 avancé : travaux pratiques

Points de départ et corrigés des exercices de la formation : une application interne, « Gestion de demandes », construite étape par étape pendant les cinq jours. Le mode d'emploi détaillé (commandes, comptes de test, API simulée) est dans [`tp/README.md`](tp/README.md).

## Prérequis

- Node.js 22.22 ou plus récent, et npm
- Un navigateur récent ; Docker n'est utile qu'à l'étape 11 (facultatif)

## Installer

Une seule fois, à la racine du dépôt :

```bash
npm install
```

Puis, pour chaque exercice, depuis la racine, avec le numéro de l'étape :

```bash
npm run dev:03     # l'application de l'étape 03
npm run test:03    # ses tests, dans l'interface web de Vitest (adresse affichée dans le terminal)
```

Gardez deux terminaux ouverts : un pour `dev`, un pour `test`. Les commandes longues des slides (`npm run test:ui -w tp/<étape>/depart`) font exactement la même chose.

## Les étapes

L'énoncé de chaque étape est dans le `README.md` de son dossier, et dans l'application, derrière le bouton « Énoncé » en bas à droite.

| Jour | Scripts | Dossier | Sujet |
| --- | --- | --- | --- |
| 1 | `dev:01` | `tp/etape-01-architecture/depart` | modules, composable, store Pinia, contrat d'authentification |
| 2 | `dev:02` | `tp/etape-02-dsfr-base/depart` | VueDsfr, thème et tokens, premiers écrans, accessibilité |
| 3 | `dev:03` | `tp/etape-03-navigation/depart` | en-tête, menu, pied de page, fil d'Ariane, tuiles |
| 3 | `dev:04` | `tp/etape-04-composants-metiers/depart` | composants métiers, composant générique, mode sombre |
| 3 | `dev:05` | `tp/etape-05-formulaires-regle/depart` | formulaire avec RegleJS |
| 3 | `dev:06` | `tp/etape-06-chargement-retours/depart` | chargement, erreurs, annonces |
| 4 | `dev:07` | `tp/etape-07-auth-maison/depart` | authentification maison |
| 4 | `dev:08-vue-auth3` ou `dev:08-ky` | `tp/etape-08-auth-vue-auth3/depart` ou `tp/etape-08-auth-ky/depart` | la même authentification avec une bibliothèque (le formateur indique laquelle) |
| 5 | `dev:09` | `tp/etape-09-tests/depart` | tests de composants et de composables |
| 5 | `dev:10` | `tp/etape-10-audit-rgaa/depart` | audit d'accessibilité (grille `AUDIT.md`) |
| 5 | `dev:11` | `tp/etape-11-perf-build/depart` | performance, build, image Docker |
| 5 | `dev:projet-final` | `tp/projet-final/depart` | projet final : des commentaires sur une demande (énoncé dans son `README.md`) |

Pour les tests, remplacez `dev:` par `test:` (par exemple `test:08-ky`).

Chaque étape repart de la solution de la précédente : si vous n'avez pas fini un exercice, passez simplement au dossier suivant.

## Les corrigés

La solution de chaque étape est dans le dossier `corrige` voisin de son `depart` (par exemple `tp/etape-03-navigation/corrige`). Pour la lancer, ajoutez `-corrige` au script : `npm run dev:03-corrige`, `npm run test:08-ky-corrige`, `npm run dev:projet-final-corrige`. Le socle commun à toutes les étapes est dans `tp/etape-00-socle/corrige` (`dev:00-corrige`).

## Une vraie API (facultatif)

Les étapes utilisent une API simulée dans le navigateur (MSW). Le dossier `api/` contient un vrai serveur REST (Fastify) avec le même contrat : `npm run api` le lance sur `http://127.0.0.1:3000/api`. Pour y brancher une étape, voir [`api/README.md`](api/README.md).
