<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 03 : énoncé

Jour 3, chapitre « Navigation et mise en page DSFR ».

## Exercice 7 : la structure de l'application

Durée : 1 h

1. `src/App.vue` (TODO 1) : liens d'évitement, `DsfrHeader` avec `DsfrNavigation`, `DsfrFooter`
2. `src/views/TableauDeBordView.vue` (TODO 2) : deux tuiles, « Mes demandes » et la dernière demande
3. `src/views/DemandeView.vue` (TODO 3) : un fil d'Ariane à la place du lien « Retour »

Validez avec `npm run test:ui -w tp/etape-03-navigation/depart`, puis **au clavier** : Tab, puis Entrée sur « Contenu ».

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-03-navigation/depart   # l'application
npm run test:ui -w tp/etape-03-navigation/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:03` et `npm run test:03` font la même chose.
