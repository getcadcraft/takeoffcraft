---
title: Démarrer un nouveau métré
summary: Effacer tout et commencer un métré vide sans recharger la page, après avoir mis votre travail en sécurité.
keywords: nouveau, nouveau métré, effacer, réinitialiser, recommencer, vide, fermer les PDF, chantier suivant
from: 67729201
---

{{ui:Nouvelle}} ferme tous les PDF et démarre un métré vide sur la même page.

1. Enregistrez le métré courant si vous voulez le garder : {{ui:Enregistrer le métré}} ou {{key:Mod+S}}.
2. Choisissez {{ui:Nouvelle}} dans le groupe {{ui:Fichier}}.
3. S'il y a des modifications non enregistrées, TakeoffCraft demande **Métré non enregistré** : choisissez {{ui:Enregistrer le métré d'abord}} (il télécharge le projet, puis efface), {{ui:Abandonner les modifications}}, ou {{ui:Annuler}}.
   La fenêtre revient à son état vide : aucun PDF, aucun poste, aucun repère, aucune échelle. La barre d'état indique « Nouveau métré. Ouvrez des PDF pour commencer. »

Ce qui est effacé :

- chaque PDF ouvert, ses feuilles et ses miniatures,
- postes, ouvrages, repères et échelles,
- le zoom et la position de chaque feuille,
- l'historique d'annulation (vous ne pouvez pas annuler {{ui:Nouvelle}}),
- le mode arc, et toute recherche ou vérification de comptage auto.

Vos fichiers sur le disque ne sont pas touchés. Pour reprendre l'ancien métré, ouvrez son fichier `.takeoffcraft` et ses PDF : voir [Enregistrer et rouvrir un métré](topic:save-and-reopen).

:::note
Chaque nouveau métré démarre sans postes. Pour en reprendre, copiez-les d'abord : {{ui:Copier le poste}} sous Postes (ou copiez des repères, qui emportent leurs postes), puis {{ui:Coller}} dans le nouveau métré. Voir [Copier, coller et dupliquer des repères](topic:copy-paste). Pour les postes que vous utilisez sur chaque chantier, gardez-les dans votre [bibliothèque de prix](topic:price-library) et ajoutez-les de là, ou ajoutez un [lot de travaux](topic:trade-packs).
:::
