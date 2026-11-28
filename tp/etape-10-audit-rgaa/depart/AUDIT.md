# Grille d'audit RGAA : « Gestion de demandes »

**Exercice 14** : remplissez les colonnes « Constat » et « Correction », puis corrigez l'application.

Audit simplifié, sur les critères les plus souvent en défaut. Pages auditées : accueil, liste des demandes, détail d'une demande, nouvelle demande, connexion.

Outils : extension axe DevTools (ou Lighthouse, onglet Accessibilité), navigation au clavier (Tab, Maj+Tab, Entrée), onglet du navigateur, lecteur d'écran (NVDA ou VoiceOver), et le test automatique `src/accessibilite.test.ts` (`npm run test:ui`).

| Critère RGAA | Ce qu'on vérifie | Outil | Constat | Correction |
| --- | --- | --- | --- | --- |
| 3.2 Contraste du texte | Rapport d'au moins 4,5:1 | axe (navigateur), Lighthouse |  |  |
| 8.3 Langue par défaut | `lang` sur `<html>` | axe (navigateur), Lighthouse |  |  |
| 8.6 Titre de page pertinent | Un titre par page, qui dit où l'on est | onglet, lecteur d'écran |  |  |
| 9.1 Hiérarchie des titres | Pas de niveau sauté | axe, extension HeadingsMap |  |  |
| 10.7 Focus visible | Chaque élément actif montre son focus | clavier |  |  |
| 11.1 Étiquette des champs | Chaque champ a une étiquette | inspection visuelle, lecteur d'écran, tests (`getByLabelText`) ; **axe ne le signale pas** : il accepte un `placeholder` |  |  |
| 11.9 Intitulé des boutons | Chaque bouton a un intitulé pertinent | axe sur l'état d'erreur (`?erreur=demandes.lister`), test automatique, lecteur d'écran |  |  |

Ce qu'un audit réel ajoute : les 106 critères du RGAA 4.1, un échantillon de pages défini, les tests avec plusieurs lecteurs d'écran, et la déclaration d'accessibilité (taux de conformité, dérogations, contact) liée depuis le pied de page.
