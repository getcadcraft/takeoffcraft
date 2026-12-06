---
title: Ce qu'il a appris de vos métrés
summary: TakeoffCraft conserve les symboles que vous avez confirmés avec le comptage auto, vos jeux de conditions, les ouvrages que vous utilisez le plus et les motifs que vous répétez sur chaque page, tout dans le fichier même du métré. Voir, utiliser, supprimer.
keywords: apprentissage, appris, apprendre, assistant, mémoriser, symboles, gabarits, comme le dernier chantier, dernier chantier, jeu de conditions, conditions, réutiliser, ouvrages, les plus utilisés, suggestions, répéter sur chaque page, chaque page, cartouche, motif, tout effacer, oublier, confidentialité
from: ea9f186f
---

TakeoffCraft gagne en rapidité à mesure que vous faites des métrés avec lui. Il n'apprend **que de ce que vous acceptez** :

- les symboles que vous avez encadrés avec le [Comptage auto](topic:auto-count), puis ajoutés,
- les jeux de conditions que vous enregistrez,
- les ouvrages que vous utilisez (une fois par chantier),
- les motifs de repères que vous répétez sur chaque page.

C'est un simple appariement sur vos propres feuilles, la même recherche que lance le comptage auto. Ce n'est pas un modèle entraîné. Tout ce qu'il apprend est conservé **dans le fichier de ce métré** (`.takeoffcraft`), et rien n'est envoyé nulle part. Pour le reporter sur le chantier suivant, utilisez [Comme le dernier chantier](topic:what-it-learned#same-as-last-job).

Choisissez {{ui:Appris}} dans la barre d'outils (l'ampoule, à côté de {{ui:Comptage auto}}) pour tout voir.

## Symboles

Lorsque vous encadrez un symbole avec {{ui:Comptage auto}} et choisissez {{ui:Ajouter}}, le symbole encadré est conservé, avec le niveau de correspondance que vous avez accepté.

- Dans {{ui:Appris}}, choisissez {{ui:Trouver sur cette feuille}} ou {{ui:Trouver sur toutes les feuilles}}. La vérification habituelle du comptage auto s'ouvre : cliquez sur une boîte pour la laisser de côté, déplacez le curseur, puis ajoutez. Rien n'est ajouté tant que vous ne le faites pas.
- Lorsque vous ouvrez une feuille qui n'a encore aucun des symboles appris, une barre en haut vous propose {{ui:Trouver …}} pour ce symbole. {{ui:Pas maintenant}} la masque pour cette feuille.
- Si le métré n'a pas de poste portant ce nom, l'ajout des repères ajoute aussi le poste (une étape d'annulation).
- Ajouter à nouveau le symbole du même poste le compte pour celui qu'il connaît déjà ; un symbole d'aspect différent est conservé comme second symbole.
- Comme le comptage auto, il trouve le symbole à angle droit et sur les feuilles à une autre échelle.

## Jeux de conditions

Un jeu conserve les conditions d'un métré (postes avec leurs unités, taux, chute et ouvrages), sans les repères.

1. Dans {{ui:Appris}}, choisissez {{ui:Enregistrer les conditions de ce métré comme jeu…}} et donnez-lui un nom. Un jeu portant le même nom est remplacé.
2. Dans un métré qui a le jeu, {{ui:Ajouter}} ajoute les conditions qu'il n'a pas encore. Les conditions de même nom et de même type sont laissées telles quelles. C'est une seule étape d'annulation.

## Comme le dernier chantier

Le fichier du dernier chantier contient ce qu'il a appris. Pour démarrer un nouveau chantier à partir de là :

1. Ouvrez les nouveaux plans, puis choisissez {{ui:Appris}} › {{ui:Comme le dernier chantier…}}.
2. Choisissez le fichier `.takeoffcraft` du dernier chantier (un ancien `.takeoff.json` fonctionne aussi).
3. Cochez ce que vous voulez reprendre : ses conditions (seulement celles que ce métré n'a pas), et ce qu'il a appris (symboles, jeux, ouvrages, motifs). Puis {{ui:Les reprendre}}.

Ses conditions sont aussi conservées comme un jeu portant le nom de ce chantier. Ses repères et quantités restent dans son propre fichier. L'ensemble constitue une seule étape d'annulation.

## Ouvrages les plus utilisés

Un poste qui a un ouvrage compte comme utilisé une fois par chantier lorsqu'il a une quantité et que vous enregistrez le métré. Un chantier est l'ensemble des fichiers de plans sur lequel il est mesuré, donc enregistrer à nouveau le même métré ne compte pas deux fois. La liste sous {{ui:Ouvrages les plus utilisés}} place en premier ceux que vous utilisez le plus. Elle exclut ceux que ce métré a déjà. {{ui:Ajouter}} en place un tel qu'il était la dernière fois que vous l'avez utilisé, avec toutes ses parties.

## Répéter sur chaque page

Pour des repères identiques sur chaque page d'un jeu, comme un comptage du cartouche ou un détail type :

1. Sélectionnez les repères sur une feuille ([Sélectionner les repères](topic:copy-paste#select-the-marks)).
2. Dans {{ui:Appris}}, choisissez {{ui:Répéter les repères sélectionnés sur chaque page…}}, nommez le motif et confirmez.

Ils sont placés sur chaque autre page ouverte **de même format**, au même endroit, en une seule étape d'annulation. Les longueurs et surfaces ne vont que sur les pages à la même échelle ; les comptages vont sur n'importe quelle page de ce format. Une page qui a déjà ces repères est ignorée. Le motif est conservé, de sorte que les pages ouvertes plus tard reçoivent la proposition dans la barre, ou vous pouvez utiliser {{ui:Répéter sur chaque page}} dans la liste.

## Voir, supprimer

Tout ce qui est appris est listé dans {{ui:Appris}}. La corbeille supprime une seule chose. {{ui:Tout effacer}} supprime tout ce qui a été appris, et laisse vos postes et repères intacts. Les deux peuvent être annulés jusqu'à la fermeture du métré, et tous deux sont enregistrés avec le métré.

Pour arrêter d'apprendre dans un métré, décochez {{ui:Apprendre de ce métré}}. Rien de nouveau n'est appris, et ce qui est listé reste jusqu'à ce que vous le supprimiez.

## Bon à savoir

- Les anciennes versions de TakeoffCraft ouvrent normalement un fichier contenant des apprentissages. Elles ignorent cette partie, et la suppriment si elles enregistrent le fichier à nouveau.
- Un symbole appris est une petite image de ce que vous avez encadré, conservée dans le fichier (quelques kilo-octets chacune).
- Les symboles appris sont recherchés comme ceux du comptage auto, donc les mêmes limites s'appliquent : [Comptage auto d'un symbole](topic:auto-count).
