---
title: Notes, nuages et surlignages
summary: Marquez les questions et modifications sur les feuilles avec des notes, des nuages de révision et des surlignages, suivez chacun comme ouvert, répondu ou fermé, et envoyez-les dans le PDF annoté.
keywords: annotation, annotations, note, commentaire, question, rfi, nuage, nuage de révision, surlignage, statut, ouvert, répondu, fermé, révision, liste des annotations
from: 8c49b9e3
---

Les annotations servent à noter ce qu'il faut retenir ou demander pendant le métré : « confirmer le type de base », un nuage de révision autour d'un mur modifié, une note surlignée sur le plan. Elles sont placées sur la feuille avec un statut, listées à un seul endroit, et imprimées dans le PDF annoté. Elles ne sont **jamais comptées** : ni quantité, ni coût.

## En ajouter une

Ouvrez {{ui:Annotations}} sur la barre au-dessus de la feuille et choisissez :

| Annotation | Comment |
|---|---|
| {{ui:Note}} | Cliquez à l'endroit voulu, tapez la note, choisissez {{ui:Ajouter}}. Elle s'affiche comme une épingle ronde, avec sa première ligne à côté. |
| {{ui:Nuage}} | Cliquez un coin, puis le coin opposé, et tapez une note (ou laissez-la vide). Un nuage de révision festonné entoure la boîte. |
| {{ui:Surlignage}} | Cliquez deux coins : une boîte jaune translucide, avec une note si vous le souhaitez. |

{{key:Esc}} après le premier coin annule. L'outil reste actif pour le suivant ; {{key:V}} revient à {{ui:Sélectionner}}.

## Statut et modification

Cliquez sur une annotation avec {{ui:Sélectionner}} pour la sélectionner. Le panneau de droite affiche **Annotation** : son type et sa feuille, son **Statut** (Ouvert, Répondu ou Fermé) et son texte, que vous pouvez modifier. {{key:Delete}} (ou {{ui:Supprimer}}) la supprime ; {{key:Mod+Z}} la restaure.

L'épingle d'une note est orange tant qu'elle est ouverte, bleue une fois répondue et grise lorsqu'elle est fermée ; un nuage fermé devient gris.

## La liste

**Annotations** dans le panneau de droite liste chaque annotation du métré avec son statut, et indique combien restent ouvertes. Cochez **Ouvertes seulement** pour voir ce qu'il reste à régler. Cliquez sur une ligne pour aller à sa feuille et la sélectionner.

## Les partager

- {{ui:PDF annoté}} les dessine sur les pages : surlignages, nuages et épingles, chacun avec une boîte indiquant son statut en capitales (OUVERT, RÉPONDU, FERMÉ) et son texte. Une page qui a des annotations mais aucun repère de métré est aussi incluse.
- {{ui:XLSX}} ajoute une feuille de calcul **Annotations** : feuille, type, statut et texte, une ligne chacun.
- Elles sont enregistrées dans le fichier `.takeoffcraft` et dans un [PDF avec le métré intégré](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf).
