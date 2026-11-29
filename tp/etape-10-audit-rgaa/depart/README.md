<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 10 : énoncé

Jour 5, chapitre « Audit d'accessibilité RGAA ».

## Exercice 14 : auditer, puis corriger

Durée : 40 min

1. `AUDIT.md` : remplir les colonnes « Constat » et « Correction », avec les outils de la grille
2. Corriger l'application, critère par critère
3. `npm run test:ui -w tp/etape-10-audit-rgaa/depart` : le test axe et les tests existants passent au vert

Puis vérifier dans le navigateur ce que les tests ne voient pas : langue, contraste, focus, titre de l'onglet.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-10-audit-rgaa/depart   # l'application
npm run test:ui -w tp/etape-10-audit-rgaa/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:10` et `npm run test:10` font la même chose.
