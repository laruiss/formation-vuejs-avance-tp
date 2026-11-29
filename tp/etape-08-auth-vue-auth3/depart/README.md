<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 08 : énoncé

Jour 4, chapitre « Migrer vers vue-auth3 ».

## Exercice 12 : passer à vue-auth3

Durée : 1 h 30

1. `src/modules/auth/auth-vue-auth3.ts` : les drivers HTTP et d'auth (TODO 1)
2. Même fichier : `createAuth` et ses options (TODO 2), puis le contrat (TODO 3)
3. `src/modules/auth/index.ts` : changer **une** ligne pour utiliser `creerAuthVueAuth3`

Validez avec `npm run test:ui -w tp/etape-08-auth-vue-auth3/depart` : tout passe avant, tout doit passer après.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-08-auth-vue-auth3/depart   # l'application
npm run test:ui -w tp/etape-08-auth-vue-auth3/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:08-vue-auth3` et `npm run test:08-vue-auth3` font la même chose.
