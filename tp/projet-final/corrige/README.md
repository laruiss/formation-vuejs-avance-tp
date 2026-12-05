# Projet final : corrigé

Corrigé du projet « Des commentaires sur une demande ». L'énoncé est dans [`../depart/README.md`](../depart/README.md).

Ce qui a été ajouté au départ :

- `src/modules/commentaires/` : `api.ts` (accès à l'API par le contrat d'authentification), `FormulaireCommentaire.vue` (RegleJS, validation au premier blur), `CommentairesDemande.vue` (liste, chargement et erreur, ajout, zone d'annonce `role="status"` présente dès l'affichage), `affichage.ts` (date et heure, fuseau de Paris) ;
- `src/views/DemandeView.vue` : la section « Commentaires » sous les informations de la demande ;
- tests : `src/modules/commentaires/CommentairesDemande.test.ts` (faux contrat) et `src/commentaires.test.ts` (application entière, API simulée).

Vérifié : 112 tests, aussi avec vue-auth3 et ky (export de `src/modules/auth/index.ts`) ; aucune violation axe, dans les tests et dans le navigateur.
