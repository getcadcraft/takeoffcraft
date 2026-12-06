---
title: Premiers pas avec TakeoffCraft
summary: Ce qu'est TakeoffCraft, où il fonctionne, et votre premier poste mesuré et chiffré à partir d'un jeu de plans PDF.
keywords: démarrage, premier métré, démarrage rapide, introduction, estimation, métré de quantités, jeu de plans, pdf
from: 9dc5cdb0
---

TakeoffCraft mesure des jeux de plans, des PDF et des dessins DWG ou DXF, et transforme les mesures en une estimation chiffrée. Vous ouvrez les fichiers (un dessin se compte directement à partir de ses blocs : voir [Ouvrir un dessin DWG ou DXF](topic:open-a-drawing)), donnez une échelle à chaque feuille (un dessin apporte la sienne), créez des **postes** (un type de mur, un revêtement de sol, un luminaire), puis cliquez sur les feuilles pour les mesurer. Les quantités, les coûts et le total du chantier se mettent à jour au fil de votre travail. Vous pouvez exporter l'estimation sous forme de tableur, et une copie des PDF avec votre métré dessiné dessus.

Si vous avez fait du métré avec d'autres logiciels, lisez ensuite [Venant d'autres logiciels de métré](topic:coming-from). Certaines choses fonctionnent différemment ici.

## Où il fonctionne

TakeoffCraft fonctionne dans votre navigateur web. Ouvrez TakeoffCraft et l'écran est prêt tout de suite ; il n'y a rien à installer.

- **Vos PDF restent sur votre ordinateur.** Ils sont ouverts par le navigateur et ne sont jamais envoyés. Enregistrer est un téléchargement.
- Il fonctionne dans les versions actuelles de Chrome, Edge, Firefox et Safari. Voir [Navigateurs et ordinateurs](common:browsers).
- Il fonctionne sans connexion Internet une fois que vous avez choisi {{ui:Enregistrer pour le hors ligne}} dans la barre de l'application et qu'elle affiche {{ui:Prêt hors ligne}}. Voir [Travailler hors ligne](common:offline).
- L'enregistrement dans le cloud n'est pas encore disponible. Pour une application de bureau, TakeoffCraft est fourni avec CadCraft Studio, avec les sept autres applications.

## Votre premier métré en dix étapes

Ce pas à pas mesure un type de mur et le chiffre. Il prend quelques minutes sur n'importe quel plan.

1. Choisissez {{ui:Ouvrir des PDF}} dans le groupe {{ui:Fichier}} de la barre d'outils (ou appuyez sur {{key:Mod+O}}), choisissez un ou plusieurs PDF, puis Ouvrir. Vous pouvez aussi déposer les PDF n'importe où sur la page.
   Les feuilles apparaissent à gauche et la première feuille s'ouvre au milieu.
2. Trouvez l'échelle imprimée de la feuille dans son cartouche ou sous un titre de dessin.
3. Ouvrez la liste {{ui:Prédéfini}} dans le groupe {{ui:Échelle}} et choisissez cette échelle, par exemple `1/4" = 1'-0"`.
   La barre en bas de la feuille affiche maintenant « Échelle 1/4" = 1'-0" ».
4. Choisissez {{ui:Vérifier}} (ou appuyez sur {{key:D}}) et cliquez sur les deux extrémités d'une cote imprimée sur le dessin.
   L'affichage dans la barre d'état en bas à gauche doit correspondre à la cote imprimée. Si ce n'est pas le cas, voir [Définir l'échelle](topic:set-the-scale).
5. Dans le panneau {{ui:Éléments (I)}} à droite, choisissez {{ui:Nouveau poste}}, tapez un nom comme `Mur intérieur type A`, laissez le type sur {{ui:Linéaire (longueur)}}, et choisissez {{ui:Ajouter}}.
6. Choisissez {{ui:Linéaire}} dans la barre d'outils (ou appuyez sur {{key:L}}).
7. Cliquez sur le début d'un mur, puis sur chaque angle le long de celui-ci. Double-cliquez, appuyez sur {{key:Enter}} ou cliquez à droite pour terminer le tronçon.
   Le tronçon est tracé dans la couleur du poste, et sa longueur apparaît à côté du poste.
8. Dans l'éditeur de poste sous {{ui:Éléments (I)}}, tapez `9'-0"` dans {{ui:Hauteur}}, `0.85` dans {{ui:Matériau $/LF}} et `1.20` dans {{ui:Main-d'œuvre $/LF}}.
   Le tableau {{ui:Quantités}} en bas affiche la longueur, le matériau et la main-d'œuvre étendus, ainsi que le {{ui:Total du chantier}}.
9. Choisissez {{ui:Enregistrer le métré}} (ou appuyez sur {{key:Mod+S}}).
   Votre navigateur télécharge un fichier `.takeoffcraft`. Il contient vos postes, échelles et repères, et se rouvre sur les mêmes PDF.
10. Ouvrez le menu {{ui:Exporter}} dans la barre d'outils et choisissez {{ui:XLSX}} pour télécharger l'estimation sous forme de tableur.

:::tip
Appuyez sur {{key:Esc}} pour arrêter ce que vous faites et revenir à l'outil {{ui:Sélectionner}}. {{key:Mod+Z}} annule toute modification.
:::

## Pour la suite

- [L'écran de TakeoffCraft](topic:workspace) présente chaque partie de la fenêtre.
- [Démarrer un métré et ouvrir un jeu de plans](topic:open-plan-set) couvre plusieurs PDF et la liste des feuilles.
- [Créer des postes de métré](topic:create-items) explique les types, unités, chutes et taux.
- [Ouvrages et formules](topic:assemblies) transforme une mesure en montants, panneaux et autres composants.
- [Clavier et souris](topic:keyboard) liste chaque touche.
