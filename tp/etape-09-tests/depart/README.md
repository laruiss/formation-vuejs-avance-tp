<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 09 : énoncé

Jour 5, chapitre « Tests de composants et de composables ».

## Exercice 13 : écrire les tests

Durée : 40 min

1. `src/views/ValidationView.test.ts` (TODO 1) : la vue avec un faux contrat (succès, liste vide, erreur puis succès)
2. `src/views/InscriptionView.test.ts` (TODO 2) : les interactions (premier blur, envoi, refus de l'API)
3. `src/modules/demandes/store.utilisateur.test.ts` (TODO 3) : le store quand l'utilisateur change

Les outils sont dans `src/test-composant.ts`. Lancez `npm run test:ui -w tp/etape-09-tests/depart`, puis cassez le code : vos tests doivent échouer.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-09-tests/depart   # l'application
npm run test:ui -w tp/etape-09-tests/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:09` et `npm run test:09` font la même chose.
