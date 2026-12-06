---
title: Paramètres de TakeoffCraft
summary: Afficher les pouces au 1/16, 1/8 ou 1/4, commencer les nouveaux postes avec un pourcentage de chute, choisir où part le curseur du comptage auto, accrocher aux lignes du dessin ou à 45° sans maintenir Maj, régler la largeur de porte que le remplissage de pièce ferme, et choisir l'indicateur de coin de la vue 3D.
keywords: paramètres, préférences, options, précision, fractions, pouces, arrondi, chute, chute par défaut, comptage auto, seuil, correspondance, curseur, accrochage, 45, angle, maj, cube de vue, icône des axes, indicateur de coin, 3d, rechercher des paramètres, trouver un paramètre
from: 3d3bc4b2
---

Ouvrez {{ui:Paramètres}} avec l'engrenage dans la barre de l'application, ou avec {{key:Mod+,}}. Le premier onglet, {{ui:TakeoffCraft}}, regroupe les paramètres propres à cette application ; {{ui:Général}} regroupe ceux que partagent toutes les applications CadCraft (thème, panneaux, barre d'outils). Les paramètres de TakeoffCraft n'existent que dans l'application : vous les modifiez ici, et ce navigateur s'en souvient. {{ui:Réinitialiser les paramètres de TakeoffCraft}} les remet à leur état de départ.

## Pieds et pouces

Affichez les longueurs au **1/16"** le plus proche (le départ), au **1/8"** ou au **1/4"**. Cela change la façon dont les longueurs se lisent sur la feuille, dans les panneaux, dans les quantités et dans la barre d'état.

Seul l'affichage est arrondi. Les quantités, coûts et exports sont calculés à partir des longueurs exactes, et les exports affichent toujours le 1/16".

## Chute de départ

Le pourcentage de chute avec lequel démarre chaque nouveau poste : 0 % (le départ), 2 %, 3 %, 5 %, 7.5 %, 10 %, 15 % ou 20 %. Vous pouvez toujours taper une autre chute pour chaque poste, dans l'éditeur de poste ou directement dans le tableau des quantités. Les postes existants gardent leur propre chute.

## Comptage auto : départ du curseur de correspondance

La position du curseur {{ui:Correspondance}} lorsqu'une recherche de [Comptage auto](topic:auto-count) se termine, de 50 % à 95 % ; 75 % est le départ. Plus bas, il propose davantage de faux positifs à rejeter ; plus haut, moins. Vous pouvez toujours déplacer le curseur pendant chaque vérification.

## Accrocher aux lignes propres du dessin

Activé au départ. Pendant que vous mesurez ou étalonnez, un point proche d'une ligne du PDF saute à son extrémité, à son milieu, à une intersection ou au point le plus proche sur cette ligne. {{key:F3}} et {{ui:Accrochage}} dans la barre d'état l'activent et le désactivent aussi. Pour en savoir plus : [Accrocher aux lignes du dessin](topic:snap-to-the-drawing).

## Remplissage de pièce : largeur d'ouverture fermée

{{ui:Le remplissage de pièce ferme les ouvertures jusqu'à}} fixe la largeur de porte ou d'espace que l'outil {{ui:Pièce}} considère comme fermé : de 3'-0" à 8'-0", 4'-0" au départ. Plus large que votre porte la plus large, une pièce déborde sur la suivante ; plus étroit qu'une porte, la pièce reste ouverte. Voir [Remplir une pièce en un clic](topic:measure-areas#fill-a-room-with-one-click).

## Accrocher à 45° sans maintenir Maj

Désactivé au départ. Lorsqu'il est activé, les tronçons, contours, découpes et coins déplacés se placent à 0°, 45°, 90° ou 135° du dernier point, sans maintenir {{key:Shift}} ; maintenez {{key:Shift}} pour cliquer à n'importe quel angle. La barre d'état affiche alors « Accroche à 45° ; Maj libère l'angle ». Le point cliqué sur la courbe d'un arc et les cercles ne sont jamais accrochés ; l'extrémité d'un arc l'est.

## Taille des marqueurs de comptage

La taille des points de comptage : {{ui:Très petite}}, {{ui:Petite}}, {{ui:Moyenne}} (le départ : la taille que les points ont toujours eue) ou {{ui:Grande}}. La taille se maintient à l'écran à tous les zooms, et le PDF annoté dessine chaque point à la même taille sur le papier, quelle que soit la feuille, de sorte que le PDF à 100 % ressemble à l'écran. Pour en savoir plus : [Compter à la main](topic:count-by-hand#dot-size-on-screen-and-in-the-pdf).

## Indicateur de coin

Pour la [vue 3D de contrôle](topic:check-in-3d) uniquement : {{ui:ViewCube}} (le départ : un cube en haut à droite, à cliquer, faire glisser et tourner), {{ui:Icône des axes}} (un petit repère X, Y, Z en bas à droite) ou {{ui:Aucun}}. Le changement est immédiat et conservé dans ce navigateur. La feuille à plat n'affiche jamais d'indicateur.

## Outil tracé : plus grand écart relié

{{ui:Écart maximal relié pour l'outil tracé}} indique à quelle distance deux extrémités de lignes peuvent être et compter tout de même comme un seul tracé, en points PDF (de 0.05 à 60 ; 1.5 au départ). Les lignes d'un dessin s'arrêtent souvent à un poil l'une de l'autre. Plus grand, cela relie davantage ; plus petit, les lignes restent séparées. {{key:[}} et {{key:]}} le modifient pendant que vous choisissez, et ce champ suit. Voir [Choisir les lignes](topic:pick-the-lines).

## Rechercher dans les paramètres

Tapez dans la zone **Rechercher dans les paramètres**, en haut de {{ui:Paramètres}} (ou appuyez sur {{key:Ctrl+F}} pendant que Paramètres est ouvert), pour trouver un paramètre sans savoir dans quel onglet ou quelle section il se trouve. La recherche porte sur le nom du paramètre, son texte d'aide et le nom de la section où il se trouve, dans les deux onglets. Chaque mot tapé réduit la liste ; une section dont le nom correspond affiche tout ce qu'elle contient. Pendant la recherche, la liste des sections s'efface et chaque résultat s'affiche l'un après l'autre, les parties repliées contenant un résultat étant dépliées. Si rien ne correspond, Paramètres affiche « Aucun paramètre ne correspond ». Appuyez sur {{key:Esc}} pour vider la zone (appuyez à nouveau pour fermer Paramètres), ou choisissez un onglet pour revenir à l'affichage normal.
