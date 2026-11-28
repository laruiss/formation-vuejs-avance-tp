# Projet final : des commentaires sur une demande

Durée : environ 3 heures, en autonomie (seul ou à deux). Le formateur passe dans les rangs.

L'agent qui a créé une demande et les administrateurs veulent échanger à son sujet : « le badge a été perdu dans le parking », « passez à l'accueil avec une pièce d'identité »… Vous ajoutez des **commentaires** à la page de détail d'une demande.

```bash
npm run dev     -w tp/projet-final/depart     # l'application
npm run test:ui -w tp/projet-final/depart     # les tests
```

## Ce qui est fourni

- L'application complète des jours 1 à 5 (corrigé de l'étape 11), avec l'authentification maison.
- L'**API simulée des commentaires**, déjà écrite et testée (`src/mocks/commentaires.handlers.ts`) :

| Méthode | Chemin | Réponse |
| --- | --- | --- |
| GET | `/api/demandes/:id/commentaires` | 200 : `Commentaire[]`, du plus ancien au plus récent |
| POST | `/api/demandes/:id/commentaires` | corps `{ texte }` → 201 : le `Commentaire` créé ; 422 si le texte est vide ou dépasse 1 000 caractères |

  Les droits sont ceux de la demande : son auteur et les administrateurs ; sinon 403 (404 si la demande n'existe pas). Noms pour simuler une panne : `?erreur=commentaires.lister` ou `?erreur=commentaires.ajouter`.

- Les **types** : `src/modules/commentaires/types.ts` (`Commentaire`, `NouveauCommentaire`, `LONGUEUR_MAX_COMMENTAIRE`).
- Deux commentaires sur la demande « Badge perdu » (compte `agent@interieur.gouv.fr`, mot de passe `agent`).

## Ce que vous devez faire

Sur la page de détail d'une demande, sous ses informations :

1. **Afficher les commentaires** : auteur, date et heure, texte ; un message quand il n'y en a aucun ; les états de chargement et d'erreur (avec « Réessayer »).
2. **Ajouter un commentaire** avec un formulaire RegleJS : champ obligatoire, 1 000 caractères au plus, validation au premier blur. Après l'ajout, le commentaire apparaît dans la liste et le champ est vidé.
3. **Annoncer l'ajout** aux lecteurs d'écran, et afficher le refus de l'API (alerte DSFR, saisie conservée).
4. **Tester** : au moins un test de composant avec le faux contrat (`src/test-composant.ts`) et un test de l'application entière (`afficherPage`, API simulée).

Organisation conseillée : un module `src/modules/commentaires` (API, composants, index), comme les autres modules.

## Critères de réussite

| Critère | Comment le vérifier |
| --- | --- |
| L'auteur et un administrateur voient et ajoutent des commentaires | dans le navigateur, avec les deux comptes de test |
| Un commentaire vide ou trop long n'est pas envoyé ; l'erreur est reliée au champ | `aria-invalid`, description accessible ; onglet Réseau sans requête POST |
| L'ajout est annoncé | lecteur d'écran, ou un élément `role="status"` dont le texte change |
| Composants et styles du DSFR, uniquement des tokens pour les couleurs | lecture du code, mode sombre |
| Aucune violation axe sur la page de détail | `src/accessibilite.test.ts` (déjà présent), extension axe |
| Les tests passent, et échouent si l'on casse le code | `npm run test:ui`, puis une cassure volontaire |
| Indépendant de l'authentification | changer l'export de `src/modules/auth/index.ts` (vue-auth3 ou ky) : tout fonctionne encore |
| `npm run build` passe | typage compris (`vue-tsc`) |

## Pour aller plus loin

- **Motif de refus** : quand un administrateur refuse une demande, il doit écrire un motif, enregistré comme commentaire.
- **Compteur** : le nombre de commentaires dans le tableau « Mes demandes ».
- **Modification** : l'auteur d'un commentaire peut le corriger pendant cinq minutes (à ajouter aussi dans l'API simulée).
