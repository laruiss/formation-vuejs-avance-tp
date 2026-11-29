<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 05 : énoncé

Jour 3, chapitre « Formulaires avec RegleJS ».

## Exercice 9 : le formulaire de création

Durée : 1 h 30

1. `src/modules/demandes/FormulaireDemande.vue` (TODO 1) : les règles et les options de validation au premier blur
2. Même fichier (TODO 2) : les champs « Catégorie » et « Description », sur le modèle du titre
3. Même fichier (TODO 3) : la soumission avec `r$.$validate()`

Validez avec `npm run test:ui -w tp/etape-05-formulaires-regle/depart`, puis au **lecteur d'écran** sur `/demandes/nouvelle`.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-05-formulaires-regle/depart   # l'application
npm run test:ui -w tp/etape-05-formulaires-regle/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:05` et `npm run test:05` font la même chose.
