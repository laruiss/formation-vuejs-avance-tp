<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 01 : énoncé

Jour 1, chapitres « Composition API avancée », « Architecture d'un projet à grande échelle », « Pinia avancé ».

## Exercice 1 : le composable `useRequete`

Durée : 45 min

Dans `src/modules/commun/useRequete.ts` (TODO 1) :

1. `recharger()` : gérer `chargement`, `donnees` et `erreur`
2. Annuler l'appel précédent : une réponse périmée n'écrase jamais une plus récente
3. Relancer automatiquement quand `parametres` change (`watch` + `toValue`)
4. Annuler l'appel en cours quand le scope est détruit

Validez avec `npm run test:ui -w tp/etape-01-architecture/depart -- useRequete`.

## Exercice 2 : `useAuth()` avec `inject`

Durée : 20 min

Dans `src/modules/auth/contrat.ts` (TODO 2) :

1. Récupérer l'implémentation fournie par l'application avec `inject(CLE_AUTH)`
2. Si rien n'a été fourni, lever une erreur qui explique quoi ajouter dans `main.ts`
3. Repérer dans `main.ts` la ligne qui choisit l'implémentation

Validez avec `npm run test:ui -w tp/etape-01-architecture/depart -- contrat`.

## Exercice 3 : un plugin de persistance

Durée : 40 min

1. Dans `src/plugins/persistance.ts` (TODO 3) : restaurer l'état au démarrage, sauvegarder les clés listées à chaque changement, ignorer une sauvegarde illisible
2. Dans `src/modules/preferences/store.ts` (TODO 3 bis) : rendre `filtreStatut` et `affichageCompact` persistants
3. Vérifier dans le navigateur : choisir un filtre, recharger la page

Validez avec `npm run test:ui -w tp/etape-01-architecture/depart`. **Tous** les tests doivent passer.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-01-architecture/depart   # l'application
npm run test:ui -w tp/etape-01-architecture/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:01` et `npm run test:01` font la même chose.
