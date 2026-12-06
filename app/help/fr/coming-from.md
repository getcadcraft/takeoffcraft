---
title: Venant d'autres logiciels de métré
summary: Comment les habitudes des logiciels de métré dédiés et des outils d'annotation PDF correspondent à TakeoffCraft, et les différences qui déroutent.
keywords: changer de logiciel, migrer, conditions, pièces, outils de mesure, liste des annotations, lien de quantité, habitudes de métré, différences, comparer
from: 91c2a47a
---

Si vous avez fait du métré avec PlanSwift ou avec les outils de mesure de Bluebeam Revu, la plus grande partie de TakeoffCraft vous paraîtra familière : un jeu de plans, une échelle par feuille, des éléments que vous mesurez, et un total chiffré. La façon dont les pièces s'emboîtent diffère à certains endroits, et ces endroits sont détaillés ci-dessous.

Si vous connaissez PlanSwift ou On-Screen Takeoff, choisissez le style de menu {{ui:Bureau de métré}} dans {{ui:Paramètres}} › {{ui:TakeoffCraft}} › {{ui:Menus, touches et souris}} : une barre de menus avec Fichier, Édition, Vue, Échelle, Métré, Éléments (I), Annotations et Exporter, au-dessus d'une rangée d'outils de métré, avec les préréglages d'échelle sur la barre de la feuille. Voir [Menus, touches et souris](topic:menus-keys-and-mouse).

## Habitudes et équivalences

| Vos habitudes | Dans TakeoffCraft |
|---|---|
| Ouvrir un chantier ou un projet qui stocke les plans (PlanSwift) | Ouvrez les PDF et le projet `.takeoffcraft` côte à côte. Le projet ne stocke que le métré ; les PDF restent vos propres fichiers. |
| Une liste d'annotations avec notes, nuages et surlignages (Bluebeam) | {{ui:Annotations}} sur la barre de la feuille : notes, nuages et surlignages avec un statut (Ouvert, Répondu, Fermé), listés sous **Annotations**, dessinés dans le PDF annoté. Voir [Notes, nuages et surlignages](topic:markups). |
| Mesures enregistrées comme annotations dans le PDF (Bluebeam) | Le métré vit dans le fichier `.takeoffcraft`. {{ui:PDF annoté}} écrit une copie avec le métré dessiné, à partager ; {{ui:PDF avec le métré intégré}} écrit une copie qui porte le métré, à rouvrir dans TakeoffCraft. |
| Postes de métré (PlanSwift), outils de mesure personnalisés enregistrés dans la Tool Chest (Bluebeam) | **Postes** dans {{ui:Éléments (I)}} : nom, type, couleur, unité, hauteur ou profondeur, chute, taux. |
| Parties et ouvrages avec formules (PlanSwift) | Le {{ui:Assemblage}} du poste : composants avec une formule utilisant `L H A N P`. |
| Réglage de l'échelle de la page, ou étalonnage (les deux) | Liste {{ui:Prédéfini}} ou {{ui:Étalonner}} dans le groupe {{ui:Échelle}}, par feuille. {{ui:Vérifier}} mesure une dimension connue. |
| Application d'une seule échelle à une plage de pages | Pas encore : réglez chaque feuille. |
| Fenêtres à des échelles différentes sur une même feuille (Bluebeam) | Pas encore : une seule échelle par feuille. |
| Outils de polylongueur et de surface (Bluebeam), métré linéaire et surfacique (PlanSwift) | {{ui:Linéaire}} ({{key:L}}) et {{ui:Surface}} ({{key:A}}). |
| Maintenir {{key:Shift}} pour les lignes droites | {{key:Shift}} s'accroche par pas de 45°, même principe. |
| Accrochage aux lignes du dessin | Actif par défaut : extrémités, milieux, intersections et point le plus proche sur une ligne, avec {{key:F3}} pour le désactiver, comme dans les logiciels de CAO. |
| Outil de comptage (les deux) | {{ui:Compter}} ({{key:C}}). |
| Recherche visuelle de symboles (Bluebeam) | {{ui:Comptage auto}} ({{key:S}}) : encadrez un symbole, vérifiez, ajoutez. |
| Découpes ou déductions dans les surfaces | {{ui:Découpe}} ({{key:X}}) sur une surface sélectionnée, et découpes rondes. |
| Déductions sur les tronçons linéaires | Tracez le tronçon en travers et appuyez sur {{key:E}} ({{ui:Déduire}}) pour l'ouverture. Voir [Mesurer les tronçons linéaires](topic:measure-linear). |
| Segments en arc dans une polyligne | {{ui:Arc}} ({{key:R}}) : cliquez un point sur la courbe, puis son extrémité. |
| La liste des annotations avec colonnes de quantités (Bluebeam) | Le tableau {{ui:Quantités}}, {{ui:Par poste}} ou {{ui:Par feuille}}. |
| Grille d'estimation avec prix (PlanSwift) | Le même tableau : chute, matériau et main-d'œuvre par unité, totaux étendus, {{ui:Total du chantier}}. |
| Export vers Excel | {{ui:XLSX}} avec formules actives, ou {{ui:CSV}}. |
| {{key:Esc}} pour arrêter un outil | {{key:Esc}} annule et revient à {{ui:Sélectionner}}. |
| Clic droit pour terminer | Le clic droit termine un tronçon ou ferme une surface ici aussi. Il n'y a pas de menu contextuel au clic droit. |

## Différences qui déroutent

**Le métré n'est pas dans votre PDF.** Rien de ce que vous faites ne modifie vos PDF. Enregistrez le fichier `.takeoffcraft` et gardez-le avec les dessins. Envoyer le PDF annoté ne transmet pas un métré modifiable : envoyez le fichier de projet et les PDF d'origine, ou un [PDF avec le métré intégré](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf).

**Les PDF sont reconnus par leur contenu, pas par leur nom.** Une feuille révisée enregistrée sous l'ancien nom de fichier est, pour TakeoffCraft, un nouveau fichier, sans échelle ni repère. Vos anciens repères restent sur l'ancienne version et continuent de compter. Voir [Enregistrer et rouvrir un métré](topic:save-and-reopen#when-a-pdf-has-changed).

**Les repères sans échelle sont exclus, pas comptés comme zéro.** Si une feuille n'a pas d'échelle, ses tronçons et surfaces ne comptent pas, et le tableau affiche « Incomplet ». Dans beaucoup de logiciels, vous verriez simplement 0. Voir [Définir l'échelle](topic:set-the-scale#why-unscaled-sheets-are-not-counted-as-zero).

**Pas de devinette de format de page.** Les préréglages supposent que le PDF est imprimé à sa taille réelle. Un PDF à demi-taille ou « ajusté à la page » demande {{ui:Étalonner}}. Utilisez toujours {{ui:Vérifier}}.

**Un poste, un type principal, d'autres si vous le demandez.** Un poste est linéaire, de surface ou de comptage, et son type se verrouille dès qu'il a des repères. Une condition qui donne à la fois une surface et son périmètre est un poste de surface : son périmètre est la variable `P`. Un mur avec longueur et surface est un poste linéaire avec une hauteur. Pour un poste à plusieurs conditions, comme une pièce avec un sol, une plinthe et des portes, cochez les autres types sous {{ui:Mesurer aussi}} : chacun est chiffré sur sa propre ligne. Voir [Un poste, plusieurs types de repères](topic:create-items#one-item-several-kinds-of-marks).

**Les formules portent sur les totaux.** Les formules d'ouvrage utilisent les totaux du poste sur toutes les feuilles, et non chaque tronçon séparément. `N` (le nombre de tronçons ou de surfaces) sert aux suppléments par tronçon, comme un montant supplémentaire par mur.

**Le périmètre inclut les découpes.** Le `P` d'une surface ajoute les bords de ses trous. Voir [Mesurer les surfaces avec découpes](topic:measure-areas#read-the-area).

**Glisser fait un panoramique.** Un glisser avec le bouton gauche sur la feuille fait un panoramique, dans tous les outils sauf {{ui:Comptage auto}}. Vous n'avez jamais besoin de changer d'outil pour panoramiquer. La molette zoome ; elle ne fait pas défiler.

**Une copie de récupération, pas un nuage.** TakeoffCraft garde une copie de votre travail dans ce navigateur et la propose après un plantage ([Si l'onglet ou le navigateur s'arrête](topic:save-and-reopen#if-the-tab-or-the-browser-stops)), mais le métré reste à enregistrer par vous : {{key:Mod+S}}. L'enregistrement dans le cloud n'est pas encore disponible.

**Tout est dans le navigateur.** Rien à installer, et les plans ne sont jamais envoyés. Pour une application de bureau, TakeoffCraft est fourni avec CadCraft Studio, avec les sept autres applications.

## Pas encore disponible

Les zones d'échelle par feuille ne sont pas encore disponibles. Voir [Ce qui n'est pas encore disponible](topic:not-built-yet) pour la liste complète et ce qu'il faut faire à la place.
