<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 06 : énoncé

Jour 3, chapitre « Chargement et retours utilisateur ».

## Exercice 10 : des retours pour l'utilisateur

Durée : 30 min

1. `src/views/DemandesView.vue` (TODO 1) : un bouton « Réessayer » sous l'erreur de chargement
2. `src/views/NouvelleDemandeView.vue` (TODO 2) : annoncer « Votre demande a été enregistrée. »
3. `src/modules/demandes/FormulaireDemande.vue` (TODO 3) : « Envoi en cours… » pendant l'envoi

Validez avec `npm run test:ui -w tp/etape-06-chargement-retours/depart`, puis avec `?latence=1500` et `?erreur=demandes.lister`.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-06-chargement-retours/depart   # l'application
npm run test:ui -w tp/etape-06-chargement-retours/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:06` et `npm run test:06` font la même chose.
