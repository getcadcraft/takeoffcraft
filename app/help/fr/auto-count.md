---
title: Comptage auto d'un symbole
summary: Encadrez un symbole, laissez TakeoffCraft trouver les autres sur cette feuille ou sur toutes les feuilles ouvertes, vérifiez les correspondances avec le curseur et ajoutez-les en une seule étape.
keywords: tout angle, tourné, pivoté, autre échelle, échelle différente, comptage auto, comptage automatique, recherche de symboles, trouver des symboles, motif, modèle, correspondance, détecter, outil de comptage
from: db838dbc
---

{{ui:Comptage auto}} trouve chaque copie d'un symbole après que vous en avez encadré un. Vous vérifiez ensuite les correspondances sur la feuille et ajoutez celles que vous acceptez comme repères de comptage. C'est une aide, pas une garantie : vérifiez toujours avant d'ajouter.

## Trouver les symboles

1. Créez ou cliquez sur un poste de comptage sous {{ui:Éléments (I)}}.
2. Ouvrez une feuille où le symbole apparaît.
3. Choisissez {{ui:Comptage auto}} (onglet Métré, groupe Mesurer ; en disposition classique, la barre d'outils), ou appuyez sur {{key:S}}.
   Une barre apparaît en haut de la feuille : « Glissez une boîte autour d'un symbole sur cette feuille. »
4. Pour chercher sur toutes les feuilles ouvertes, et pas seulement celle-ci, cochez {{ui:Chercher dans toutes les feuilles ouvertes}}.
5. Zoomez pour bien voir le symbole, puis glissez une boîte serrée autour d'une copie. Incluez le symbole entier ; le blanc autour est rogné.
   La barre affiche « Recherche… » avec une barre de progression et un bouton {{ui:Annuler}}. La page reste réactive : vous pouvez zoomer, faire un panoramique et passer d'une feuille à l'autre. Choisir un autre outil, ou {{key:Esc}}, annule la recherche.
6. Quand elle se termine, les correspondances apparaissent sur la feuille sous forme de boîtes à la couleur du poste, et la barre affiche un résumé, par exemple « 22 correspondances, 19 à ajouter (3 déjà comptées). Cliquez sur une boîte pour la rejeter ou la rétablir. »

Dans {{ui:Comptage auto}}, glisser sur la feuille trace une boîte au lieu de faire un panoramique. Pour faire un panoramique, maintenez {{key:Space}} et glissez, ou glissez avec le bouton du milieu.

## Vérifier les correspondances

- **Cliquez sur une boîte** pour la rejeter. Une boîte rejetée est en pointillés et barrée. Cliquez à nouveau pour la rétablir.
- **Déplacez le curseur {{ui:Correspondance}}** (de 50 % à 95 %, départ à 75 %). Plus haut, seules les correspondances proches s'affichent ; plus bas, des correspondances plus approximatives. Le curseur ne fait que filtrer ce qui a été trouvé ; il ne relance pas la recherche.
- **Déjà compté** : les correspondances sur un emplacement qui porte déjà un repère de comptage de ce poste commencent rejetées, pour que vous ne comptiez rien deux fois.
- **Autres feuilles** : si vous avez cherché dans toutes les feuilles ouvertes, passez de l'une à l'autre avec la liste des {{ui:Feuilles}} ou {{key:PageDown}} et vérifiez chacune. Le résumé indique le nombre de feuilles qui ont des correspondances.

## Les ajouter

Choisissez {{ui:Ajouter}}. Le bouton indique le nombre, par exemple « Ajouter 19 repères ».
Les repères de comptage sont ajoutés au centre de chaque boîte acceptée : « Ajouté 19 repères de comptage à « Prise double ». Ctrl+Z les supprime tous. »

Tout le lot constitue une seule étape d'annulation : un seul {{key:Mod+Z}} le supprime.

Pour abandonner la vérification sans rien ajouter, choisissez {{ui:Abandonner}} ou appuyez sur {{key:Esc}}. Choisir un autre outil l'abandonne aussi.

## Ce qu'il trouve, et ce qu'il manque

TakeoffCraft compare le dessin, en pixels, avec le symbole que vous avez encadré.

- Il trouve le symbole tourné de 0°, 90°, 180° et 270°. Cochez {{ui:Tout angle (plus lent)}} sur la barre du comptage auto avant de tracer la boîte pour le trouver aussi à n'importe quel angle : il essaie tous les 15°, puis affine chaque détection au degré et demi près. Cela prend environ six fois plus de temps. Il ne trouve pas un symbole en miroir (sauf si le symbole est identique en miroir).
- Avec {{ui:Chercher dans toutes les feuilles ouvertes}} coché, une feuille à une autre échelle est cherchée à la taille que le symbole y a : un appareil dessiné à l'échelle sur un plan au 1/8" est deux fois plus petit que sur un plan au 1/4", et il est quand même trouvé. Une telle feuille est aussi cherchée à la taille propre de la boîte, pour les étiquettes et symboles imprimés à une taille unique sur chaque feuille. Cela exige une échelle sur les deux feuilles ; une feuille sans échelle n'est cherchée qu'à la taille de la boîte.
- Des symboles très semblables peuvent se correspondre : une prise double et une prise quadruple, ou deux étiquettes d'appareils qui ne diffèrent que d'une lettre. Montez le curseur jusqu'à ne garder que les bons, et rejetez le reste à la main.
- Un symbole traversé par d'autres traits, des hachures ou du texte obtient un score plus bas et peut nécessiter un réglage plus bas du curseur.
- Les très petites boîtes sont refusées : « Cette boîte est trop petite. Tracez-la autour du symbole entier. » Une boîte vide est aussi refusée : « Cette boîte est presque vide. Tracez-la autour d'un symbole. »
- Une feuille qui serait très grande à la taille nécessaire pour ce symbole est ignorée, et le résumé indique « 1 feuille était trop grande pour être cherchée à cette taille de symbole. » Encadrez un symbole plus grand, ou comptez cette feuille à la main.

Si rien n'est trouvé, la barre d'état indique : « Aucune correspondance. Abaissez le curseur de correspondance, ou encadrez le symbole de plus près. »

## Vitesse et navigateurs

La recherche s'exécute dans un processus d'arrière-plan : la page reste réactive et vous pouvez l'annuler à tout moment. Chaque feuille est d'abord dessinée à la taille de travail sur la page elle-même, ce qui peut figer un instant une feuille très grande. Cela fonctionne dans les versions actuelles de Chrome, Edge, Firefox et Safari. La recherche sur de nombreuses feuilles prend plus de temps ; la barre de progression avance feuille par feuille. Hors ligne, le comptage auto fonctionne lorsque la barre de l'application affiche {{ui:Prêt hors ligne}} : {{ui:Enregistrer pour le hors ligne}} conserve aussi le processus. Voir [Travailler hors ligne](common:offline).
