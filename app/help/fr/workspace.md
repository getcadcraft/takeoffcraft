---
title: L'écran de TakeoffCraft
summary: Une visite de la fenêtre, élément par élément selon leur nom à l'écran : la barre d'outils, la liste des feuilles, la feuille, le panneau Éléments, le tableau des quantités et la barre d'état.
keywords: écran, disposition, dispositions, ruban, explorateur de projet, boîte à outils, boîte d'informations, barre d'outils, panneaux, liste des feuilles, panneau des postes, quantités, barre d'état, visite, interface
from: 27a9c34d
---

TakeoffCraft occupe la fenêtre du navigateur sous la barre de l'application CadCraft. De haut en bas et de gauche à droite :

| Partie | Où | À quoi elle sert |
|---|---|---|
| Barre de l'application | Tout en haut | Le nom de l'application, la version, {{ui:À propos de TakeoffCraft}}, {{ui:Aide}} ({{key:F1}}), {{ui:Enregistrer pour le hors ligne}}, {{ui:Paramètres}} ({{key:Mod+,}}), le bouton {{ui:Plein écran}} et le sélecteur de thème {{ui:Papier}} / {{ui:Modèle}}. |
| Barre d'outils | Sous la barre de l'application | Chaque commande, par groupes : {{ui:Fichier}}, {{ui:Édition}}, {{ui:Vue}}, {{ui:Exporter}}, {{ui:Échelle}}, {{ui:Métré}}. |
| Feuilles | À gauche | Chaque page de chaque PDF ouvert, avec une miniature, son échelle et son nombre de repères. |
| La feuille | Au milieu | La page ouverte. Vous mesurez ici. |
| Éléments | À droite | Vos postes de métré, les réglages du poste sélectionné, et le repère sélectionné. |
| Quantités | En bas | Les quantités et coûts par poste ou par feuille, et le total du chantier. |
| Barre d'état | Tout en bas | La mesure en direct, les messages, l'indication de 45° et le zoom. |

## La barre d'outils

Survolez n'importe quel bouton pour voir ce qu'il fait et sa touche.

| Groupe | Boutons |
|---|---|
| {{ui:Fichier}} | {{ui:Nouvelle}} (métré vide), {{ui:Ouvrir des PDF}} ({{key:Mod+O}}), {{ui:Ouvrir un métré}} (un projet `.takeoffcraft`, ou un ancien `.takeoff.json`), {{ui:Enregistrer le métré}} ({{key:Mod+S}}) |
| {{ui:Exporter}} | Un seul menu : {{ui:XLSX}}, {{ui:CSV}}, {{ui:PDF annoté}} |
| {{ui:Échelle}} | {{ui:Étalonner}} ({{key:K}}), {{ui:Vérifier}} ({{key:D}}), et la liste {{ui:Prédéfini}} |
| {{ui:Métré}} | {{ui:Sélectionner}} ({{key:V}}), {{ui:Linéaire}} ({{key:L}}), {{ui:Surface}} ({{key:A}}), {{ui:Cercle}} ({{key:O}}), {{ui:Arc}} ({{key:R}}, un interrupteur), {{ui:Déduire}} ({{key:E}}, un interrupteur), {{ui:Découpe}} ({{key:X}}), {{ui:Compter}} ({{key:C}}), {{ui:Comptage auto}} ({{key:S}}) |
| {{ui:Édition}} | {{ui:Annuler}} ({{key:Mod+Z}}), {{ui:Rétablir}} ({{key:Mod+Y}}), {{ui:Copier}} ({{key:Mod+C}}), {{ui:Coller}} ({{key:Mod+V}}), et {{ui:Plus}} : {{ui:Couper}}, {{ui:Copier}}, {{ui:Coller}}, {{ui:Coller à la même position}}, {{ui:Dupliquer}}, {{ui:Supprimer}}, {{ui:Tout sélectionner}}, {{ui:Désélectionner tout}} |
| {{ui:Vue}} | {{ui:Page entière}} ({{key:F}}), {{ui:Largeur}} ({{key:W}}) |

L'outil que vous utilisez apparaît enfoncé. Les boutons {{ui:Arc}} et {{ui:Déduire}} restent enfoncés tant qu'ils sont activés.

## Feuilles (à gauche)

- **Rechercher des feuilles** filtre la liste par nom de feuille, nom de fichier ou étiquette de page.
- Chaque feuille affiche une miniature (dessinée au fil du défilement), son nom, et soit son échelle, soit **Pas d'échelle**.
- À droite de chaque ligne figure le nombre de repères de la feuille. Lorsqu'un poste est mis en évidence, le nombre affiché est celui des repères de ce poste sur la feuille.
- Cliquez sur une feuille pour l'ouvrir. {{key:PageDown}} et {{key:PageUp}} passent à la feuille suivante et précédente de la liste.
- Lorsqu'un métré couvre des PDF non ouverts, une note sous la liste les nomme. Voir [Enregistrer et rouvrir un métré](topic:save-and-reopen).

Les noms de feuilles viennent du PDF : une étiquette de page comme `A-101` devient le nom de la feuille. Une page sans étiquette porte le nom de son fichier et son numéro de page, comme « Plans, page 3 ». Avec plusieurs PDF ouverts, les feuilles étiquetées affichent aussi le nom du fichier.

## La feuille (au milieu)

- La barre sous la feuille affiche le nom de la feuille et son échelle, ou « Pas encore d'échelle : choisissez un préréglage ou étalonnez ». Ses boutons : {{ui:MarkupCraft}} (lorsque cette application peut prendre le PDF ; voir [Démarrer un métré et ouvrir un jeu de plans](topic:open-plan-set)), {{ui:Comparer}} (une version antérieure de la feuille superposée à celle-ci : [Comparer une feuille révisée](topic:compare-revisions)), « (n) à vérifier » (repères signalés, lorsqu'il y en a) et {{ui:3D}} (la [vue 3D de contrôle](topic:check-in-3d)).
- Avant l'ouverture de tout PDF, la zone centrale affiche un bref guide en cinq étapes.
- La molette zoome au niveau du pointeur. Glissez pour un panoramique. Voir [Clavier et souris](topic:keyboard).
- Pendant que vous utilisez {{ui:Comptage auto}}, une barre avec ses commandes apparaît en haut de la feuille.

## Éléments (à droite)

En haut, la liste {{ui:Zone de soumission}} : le bâtiment, l'étage ou la phase où vont les nouveaux repères ([Zones de soumission](topic:bid-areas)).

- {{ui:Nouveau poste}} ouvre un petit formulaire : un nom, un type ({{ui:Linéaire (longueur)}}, {{ui:Surface}} ou {{ui:Compter}}) et {{ui:Ajouter}}.
- La liste affiche la couleur, l'icône de type, le nom et la quantité de chaque poste. Cliquez sur un poste pour dessiner avec lui et mettre ses repères en évidence sur toutes les feuilles. Cliquez à nouveau pour arrêter la mise en évidence.
- Sous la liste, **Poste : (nom)** est l'éditeur de poste : nom, type, couleur, unité, hauteur ou profondeur, chute, taux de matériau et de main-d'œuvre, les valeurs mesurées, et l'{{ui:Assemblage}}. Voir [Créer des postes de métré](topic:create-items).
- **Repère sélectionné** apparaît lorsque vous sélectionnez un repère : son poste, sa feuille, ses mesures, et des boutons comme {{ui:Ajouter une découpe}} et {{ui:Supprimer le repère}}. Avec plusieurs repères sélectionnés, il devient **Repères sélectionnés** : le nombre de chaque poste, et {{ui:Copier}}, {{ui:Dupliquer}}, {{ui:Couper}} et {{ui:Supprimer les repères}}.
- L'éditeur de poste se termine par {{ui:Copier le poste}} et {{ui:Dupliquer le poste}} : un poste avec son ouvrage et ses coûts, sans repères. Voir [Copier, coller et dupliquer des repères](topic:copy-paste).

## Quantités (en bas)

- {{ui:Par poste}} liste chaque poste et ses composants d'ouvrage avec quantité, chute, taux et coûts étendus. Vous pouvez taper la chute et les taux directement dans le tableau.
- {{ui:Par feuille}} liste la quantité de chaque poste sur chaque feuille.
- Un avertissement commençant par **Incomplet :** apparaît lorsque quelque chose est exclu des totaux.
- {{ui:Total du chantier}} se trouve à droite de l'en-tête.
- Le bouton fléché tout à droite masque ou affiche le tableau pour laisser plus de place à la feuille.

Voir [Lire les quantités et l'estimation](topic:read-quantities).

## Barre d'état (en bas)

De gauche à droite : la mesure en direct pendant que vous dessinez (longueur, surface, rayon ou résultat d'une vérification), la zone {{ui:Type}} pendant que vous saisissez une longueur, les messages de TakeoffCraft, le rappel « Maj accroche à 45° » (ou « Accroche à 45° ; Maj libère l'angle » lorsque cette option est activée dans [Paramètres](topic:settings)), le bouton {{ui:Accrochage}} (accrochage aux lignes du dessin, actif lorsqu'il est en surbrillance ; {{key:F3}}), et le pourcentage de zoom.

:::tip
Lisez la barre d'état lorsque quelque chose ne se passe pas. TakeoffCraft y explique pourquoi il a refusé un clic, par exemple « Cette feuille n'a pas encore d'échelle ».
:::

## Autres dispositions

Tout ce qui précède correspond à la disposition {{ui:CadCraft classique}}, le départ. {{ui:Paramètres}} ({{key:Mod+,}}) › {{ui:Général}} › Disposition en propose deux autres ; les mêmes outils et touches fonctionnent dans les trois, et choisir de nouveau {{ui:CadCraft classique}} remet chaque commande à sa place d'origine.

| Disposition | Dans TakeoffCraft |
|---|---|
| {{ui:Ruban et explorateur de projet}} | Le {{ui:Ruban de métré}} en haut ([Menus, touches et souris](topic:menus-keys-and-mouse)), une barre pour l'outil en cours, un onglet pour chaque feuille ouverte (l'espace objet d'un dessin et ses présentations sont aussi des feuilles), avec les préréglages d'échelle et {{ui:Page entière}} sous la feuille. Le panneau de gauche contient {{ui:Propriétés}} (le poste, la note ou le repère sélectionné) au-dessus du {{ui:Navigateur de métré}} : {{ui:Feuilles}} (cliquez pour l'ouvrir dans un onglet), {{ui:Conditions}} (cliquez pour dessiner avec elle) et {{ui:Estimation}} (le total de chaque poste et le total du chantier) ; les miniatures forment son second onglet. |
| {{ui:Boîte à outils et boîte d'informations}} | La barre d'outils au-dessus de la feuille, une boîte d'informations avec la {{ui:Zone de soumission}}, l'outil en cours ou la sélection et la barre de la feuille, une colonne des outils de métré à gauche, un onglet pour chaque feuille, et {{ui:Accrochage}} et le zoom sous la feuille. |

Pendant que la [vue 3D de contrôle](topic:check-in-3d) est ouverte, les onglets de feuilles et la barre sous la feuille s'effacent ; fermez la vue 3D pour mesurer à nouveau. Sur un téléphone, la disposition pour téléphone s'applique toujours.

## Plein écran et thèmes

Le bouton {{ui:Plein écran}} de la barre de l'application, ou {{key:Ctrl+Shift+F}} (Ctrl sur toutes les plateformes, y compris sur un Mac), fait défiler les modes : normal, plein écran, et plein écran avec les barres masquées. Lorsque les barres sont masquées, placez le pointeur sur le bord supérieur pour les faire réapparaître.

{{ui:Papier}} est le thème clair et {{ui:Modèle}} le thème sombre. En {{ui:Modèle}}, le dessin est affiché inversé (lignes claires sur fond sombre) à l'écran uniquement ; les exports ne sont jamais modifiés.
