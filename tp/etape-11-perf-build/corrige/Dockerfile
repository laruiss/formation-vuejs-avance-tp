# Image de l'application construite (dist/), servie par nginx.
# Construire d'abord, depuis la racine du dépôt :
#   npm run build:demo -w tp/etape-11-perf-build/corrige   (avec l'API simulée : démonstration sans serveur)
# puis, depuis ce dossier :
#   docker build -t gestion-demandes .
#   docker run --rm -p 8080:80 gestion-demandes             → http://localhost:8080
FROM nginx:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html/
EXPOSE 80
