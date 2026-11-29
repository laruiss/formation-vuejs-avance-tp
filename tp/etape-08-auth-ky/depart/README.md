<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 08 : énoncé

Jour 4 bis, chapitre « Migrer vers ky ».

## Exercice 12 : passer à ky

Durée : 1 h 30

1. `src/modules/auth/auth-ky.ts` : les deux instances `ky.create()` (TODO 1), puis les hooks de `api` (TODO 2)
2. Même fichier : le contrat, en reprenant l'état et `rafraichir()` d'`auth-maison.ts` (TODO 3)
3. `src/modules/auth/index.ts` : changer **une** ligne pour utiliser `creerAuthKy`

Validez avec `npm run test:ui -w tp/etape-08-auth-ky/depart` : tout passe avant, tout doit passer après.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-08-auth-ky/depart   # l'application
npm run test:ui -w tp/etape-08-auth-ky/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:08-ky` et `npm run test:08-ky` font la même chose.
