# Formation Vue.js 3 avancé : travaux pratiques

Points de départ des exercices de la formation : une application interne, « Gestion de demandes », construite étape par étape pendant les cinq jours. Le mode d'emploi détaillé (commandes, comptes de test, API simulée) est dans [`tp/README.md`](tp/README.md).

## Prérequis

- Node.js 22.22 ou plus récent, et npm
- Un navigateur récent ; Docker n'est utile qu'à l'étape 11 (facultatif)

## Installer

Une seule fois, à la racine du dépôt :

```bash
npm install
```

Puis, pour chaque exercice, depuis la racine :

```bash
npm run dev     -w tp/<étape>/depart   # l'application
npm run test:ui -w tp/<étape>/depart   # les tests, dans l'interface web de Vitest
```

## Les étapes

| Jour | Dossier | Sujet |
| --- | --- | --- |
| 1 | `tp/etape-01-architecture/depart` | modules, composable, store Pinia, contrat d'authentification |
| 2 | `tp/etape-02-dsfr-base/depart` | VueDsfr, thème et tokens, premiers écrans, accessibilité |
| 3 | `tp/etape-03-navigation/depart` | en-tête, menu, pied de page, fil d'Ariane, tuiles |
| 3 | `tp/etape-04-composants-metiers/depart` | composants métiers, composant générique, mode sombre |
| 3 | `tp/etape-05-formulaires-regle/depart` | formulaire avec RegleJS |
| 3 | `tp/etape-06-chargement-retours/depart` | chargement, erreurs, annonces |
| 4 | `tp/etape-07-auth-maison/depart` | authentification maison |
| 4 | `tp/etape-08-auth-vue-auth3/depart` ou `tp/etape-08-auth-ky/depart` | la même authentification avec une bibliothèque (le formateur indique laquelle) |
| 5 | `tp/etape-09-tests/depart` | tests de composants et de composables |
| 5 | `tp/etape-10-audit-rgaa/depart` | audit d'accessibilité (grille `AUDIT.md`) |
| 5 | `tp/etape-11-perf-build/depart` | performance, build, image Docker |
| 5 | `tp/projet-final/depart` | projet final : des commentaires sur une demande (énoncé dans son `README.md`) |

Chaque étape repart de la solution de la précédente : si vous n'avez pas fini un exercice, passez simplement au dossier suivant.
