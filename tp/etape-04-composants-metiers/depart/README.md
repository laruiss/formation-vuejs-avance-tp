<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 04 : énoncé

Jour 3, chapitre « Composants métiers réutilisables ».

## Exercice 8 : trois composants métiers

Durée : 1 h 15

1. `src/modules/commun/TableauDonnees.vue` (TODO 1) : générique, `defineProps`, `defineSlots`, adaptation à `DsfrDataTable`
2. `src/modules/demandes/FiltreDemandes.vue` (TODO 2) : `v-model:statut` et `v-model:recherche`
3. `src/modules/preferences/ParametresAffichage.vue` (TODO 3) : modale téléportée, `useScheme`, `scheme.min.css`
4. `src/views/DemandesView.vue` (TODO 4) : utiliser le filtre et le tableau générique

Validez avec `npm run test:ui -w tp/etape-04-composants-metiers/depart`.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-04-composants-metiers/depart   # l'application
npm run test:ui -w tp/etape-04-composants-metiers/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:04` et `npm run test:04` font la même chose.
