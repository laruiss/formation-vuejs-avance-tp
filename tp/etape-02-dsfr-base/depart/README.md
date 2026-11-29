<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 02 : énoncé

Jour 2, chapitres « VueDsfr dans l'application », « Les composants DSFR de base », « Accessibilité et RGAA ».

## Exercice 4 : des icônes hors ligne

Durée : 20 min

1. Dans `icones.source.mjs` (TODO 1) : ajouter `folder-line`, `calendar-line` et `file-list-3-line`
2. Générer la collection : `npm run icones -w tp/etape-02-dsfr-base/depart` (ignorer le message d'ESLint)
3. Dans `src/main.ts` (TODO 1, suite) : installer `createVueDsfrIconPlugin` avec `preferOffline: true`
4. Ouvrir `src/icones.ts` : repérer les noms générés (`ri.folderLine`…)

Les icônes serviront dans la page de détail (exercice 5).

## Exercice 5 : la liste et le détail

Durée : 1 h 30

1. `src/modules/demandes/StatutBadge.vue` (TODO 2) : un type DSFR par statut
2. `src/router/index.ts` et `src/views/DemandeView.vue` (TODO 3) : route `demande`, page de détail avec badge, liste de définitions, icônes de l'exercice 4 et encadré stylé avec des tokens
3. `src/views/AccueilView.vue` (TODO 4) : la liste devient un `DsfrDataTable`, titres en liens vers le détail

Validez avec `npm run test:ui -w tp/etape-02-dsfr-base/depart`, puis **au clavier** dans le navigateur.

## Exercice 6 : erreurs accessibles et audit

Durée : 45 min

1. `src/views/DemandeView.vue` (TODO 5) : un titre et une explication pour une demande introuvable (404) ou interdite (403)
2. Parcourir la liste puis le détail **au clavier** : ordre, focus visible, tout est atteignable
3. Écouter les deux pages avec un **lecteur d'écran** ; noter ce qui est mal annoncé
4. Passer **axe DevTools** ou **WAVE** sur les deux pages ; corriger ce qui relève de notre code

Testez les erreurs avec `/demandes/999` et `/demandes/3`.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-02-dsfr-base/depart   # l'application
npm run test:ui -w tp/etape-02-dsfr-base/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:02` et `npm run test:02` font la même chose.
