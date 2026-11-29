<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 07 : énoncé

Jour 4, chapitre « Authentification maison ».

## Exercice 11 : l'authentification maison

Durée : 1 h 30

1. `src/modules/auth/auth-maison.ts` (TODO 1) : `rafraichir()`, puis le rejeu sur 401 dans `requete()`
2. `src/router/index.ts` (TODO 2) : le guard `beforeEach` (connexion, rôles)
3. `src/views/ConnexionView.vue` (TODO 3) : la connexion et la redirection vers la page demandée

Validez avec `npm run test:ui -w tp/etape-07-auth-maison/depart`, puis dans le navigateur : rechargement, `apiSimulee.expirerJetons()`.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-07-auth-maison/depart   # l'application
npm run test:ui -w tp/etape-07-auth-maison/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:07` et `npm run test:07` font la même chose.
