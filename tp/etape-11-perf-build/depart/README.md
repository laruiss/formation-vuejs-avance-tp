<!-- Fichier généré par « npm run enonces » à partir des slides d'exercice : ne pas le modifier à la main. -->

# Étape 11 : énoncé

Jour 5, chapitre « Build et déploiement ».

## Exercice 15 : alléger, construire, déployer

Durée : 40 min

1. `vite.config.ts` (TODO 1) : mesurer (`npm run analyse`), puis alléger le CSS
2. `src/mocks/browser.ts` (TODO 2) : l'API simulée en développement et dans `npm run build:demo` seulement
3. `nginx.conf` (TODO 3) : le repli sur `index.html`, puis `docker build` et `docker run`

Validez en mesurant : taille du CSS, contenu de `dist/`, rechargement de `http://localhost:8080/demandes/1`.

## Lancer l'étape

Depuis la racine du dépôt :

```bash
npm run dev     -w tp/etape-11-perf-build/depart   # l'application
npm run test:ui -w tp/etape-11-perf-build/depart   # les tests, dans l'interface web de Vitest
```

Dans le dépôt des points de départ, les raccourcis `npm run dev:11` et `npm run test:11` font la même chose.
