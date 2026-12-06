---
title: Enregistrer et rouvrir un métré
summary: Enregistrez le métré comme projet .takeoffcraft, rouvrez-le avec les mêmes PDF, et voyez ce qui se passe lorsqu'un PDF manque ou a changé.
keywords: métré dans le pdf, intégrer, pièce jointe, enregistrer, ouvrir, rouvrir, projet, takeoffcraft, takeoff.json, reprendre, continuer, pdf révisé, pdf modifié, pdf manquant, sauvegarde, enregistrement automatique, récupérer, plantage
from: d40b4e01
---

Un métré s'enregistre comme un petit fichier de projet, `(nom).takeoffcraft`. (Les anciennes versions enregistraient `(nom).takeoff.json` ; ces fichiers s'ouvrent de la même façon et contiennent la même chose.) Il contient vos postes, ouvrages, taux, l'échelle de chaque feuille et chaque repère. Il ne contient **pas** les PDF ; il les retrouve par leur contenu.

## Enregistrer

1. Choisissez {{ui:Enregistrer le métré}} dans le groupe {{ui:Fichier}}, ou appuyez sur {{key:Mod+S}}.
   Votre navigateur télécharge `(nom).takeoffcraft`. La barre d'état indique « Enregistré (nom).takeoffcraft. Il se rouvre sur les mêmes PDF (ils sont reconnus par leur contenu). »
2. Placez le fichier à côté des PDF du chantier, pour que les deux restent ensemble.

Chaque enregistrement télécharge un nouveau fichier. Votre navigateur peut nommer le second `(nom) (1).takeoffcraft` ; gardez le plus récent.

Le nom vient du premier PDF ouvert dans ce métré.

:::note
{{ui:Enregistrer le métré}} est toujours le seul moyen de conserver un métré sous forme de fichier. Pendant votre travail, TakeoffCraft garde aussi une copie de récupération dans ce navigateur (voir plus bas), et l'enregistrement dans le cloud n'est pas encore disponible. Si vous essayez de fermer l'onglet avec des modifications non enregistrées, le navigateur demande si vous voulez partir.
:::

## Garder le métré dans le PDF

{{ui:Exporter}} › {{ui:PDF avec le métré intégré}} télécharge une copie de chaque PDF ouvert, nommée par exemple `Plans (with takeoff).pdf`, qui porte tout le métré comme pièce jointe : postes, repères, échelles, zones de soumission, tout ce que contient le fichier `.takeoffcraft`. Ses pages ne sont pas modifiées : elle s'affiche et s'imprime comme l'original, et les autres lecteurs PDF listent le métré parmi leurs pièces jointes.

Ouvrez ce PDF dans TakeoffCraft (de n'importe quelle façon) : il demande **Ce PDF contient un métré** ; choisissez {{ui:Ouvrir le métré}} pour le récupérer, ou {{ui:Seulement le PDF}} pour n'ouvrir que le dessin. La copie représente le PDF dont elle est issue, donc un fichier `.takeoffcraft` enregistré depuis l'une ou l'autre s'ouvre sur les deux.

Avec plusieurs PDF, chaque copie porte tout le métré ; ouvrez-les ensemble. Enregistrer à nouveau depuis une copie remplace le métré qu'elle contient, il n'en ajoute pas un second. Le fichier `.takeoffcraft` reste le fichier à conserver : il est petit, et c'est lui que l'enregistrement automatique et l'application de bureau écrivent.

## Si l'onglet ou le navigateur s'arrête

Quelques secondes après chaque modification, TakeoffCraft garde une copie du métré dans l'espace de stockage propre à ce navigateur, avec ses PDF lorsque leur taille totale ne dépasse pas 64 Mo. Rien n'est envoyé. Lorsque vous enregistrez le métré, démarrez-en un nouveau ou en ouvrez un autre, la copie disparaît.

Si l'onglet plante, si le navigateur ou l'ordinateur s'arrête, ou si vous quittez avec des modifications non enregistrées, la prochaine ouverture de TakeoffCraft demande **Récupérer votre travail ?** et liste le métré par son nom. Choisissez **Récupérer** pour le retrouver : les postes, repères et échelles reviennent, et ses PDF se rouvrent s'ils ont été conservés. La barre d'état indique « Récupéré (nom). Il n'est pas encore enregistré dans un fichier : {{ui:Enregistrer le métré}} le conserve. » Lorsque les PDF étaient trop volumineux pour être conservés, ouvrez-les de nouveau ; les repères réapparaissent sur leurs feuilles. Pour en savoir plus : [Récupérer votre travail](common:recover).

## Rouvrir

1. Ouvrez TakeoffCraft.
2. Déposez le fichier `.takeoffcraft` (ou un ancien `.takeoff.json`) et ses PDF ensemble sur la page. Ou choisissez {{ui:Ouvrir des PDF}} pour les PDF et {{ui:Ouvrir un métré}} pour le projet, dans l'ordre que vous voulez.
   La barre d'état indique « Ouvert (nom) : 12 postes, 340 repères. » Chaque feuille retrouve son échelle, et les repères réapparaissent sur leurs feuilles.

L'ordre des PDF n'a pas d'importance, ni leurs noms de fichiers ni leurs dossiers. TakeoffCraft reconnaît chaque PDF grâce à une empreinte de son contenu.

Si vous ouvrez un projet alors que le métré courant a des modifications non enregistrées, TakeoffCraft demande d'abord : **Annuler**, **Abandonner les modifications**, ou **Enregistrer le métré d'abord**. Ouvrir un projet remplace les postes et repères courants ; les PDF déjà ouverts restent ouverts.

## Lorsqu'un PDF manque

Si vous ouvrez le projet sans tous ses PDF, la barre d'état ajoute « Ouvrez ses PDF pour voir les repères (listés sous Feuilles). » Sous la liste des feuilles, une note indique :

« Ce métré couvre aussi des PDF qui ne sont pas ouverts. Leurs quantités sont comptées ; ouvrez-les pour voir et modifier leurs repères : »

suivi des noms de fichiers et de leur taille. Leurs repères comptent toujours dans chaque total et chaque export, avec les échelles auxquelles ils ont été mesurés. Ouvrez ces PDF pour voir et modifier les repères.

## Lorsqu'un PDF a changé

Un PDF qui a été révisé, ou simplement réenregistré par un autre logiciel, a un contenu différent : c'est donc un **fichier différent** pour TakeoffCraft, même avec le même nom. Dans la note sous la liste des feuilles, un tel fichier s'affiche avec le texte « un fichier de ce nom est ouvert, mais son contenu diffère ».

- Les repères restent attachés à l'ancienne version. Ils continuent de compter, à leurs anciennes positions et échelles.
- Le PDF révisé s'ouvre comme de nouvelles feuilles, sans échelle ni repère.

Pour reporter le métré sur la révision, ouvrez les deux PDF et utilisez {{ui:Comparer}} sur la nouvelle feuille : [Comparer une feuille révisée et reporter le métré](topic:compare-revisions).

## Un fichier endommagé ou étranger

TakeoffCraft vérifie chaque fichier de projet avant de l'utiliser. Messages possibles :

- « (fichier) n'est pas un projet TakeoffCraft (ce n'est pas du JSON valide). »
- « Ce n'est pas un fichier de projet TakeoffCraft. »
- « Ce projet a été enregistré par un TakeoffCraft plus récent. Ouvrez-le là-bas. »
- « 3 repères ont été endommagés et laissés de côté. » (le reste s'ouvre)

## Historique d'annulation

L'historique d'annulation repart à zéro lorsque vous ouvrez un projet. Enregistrer ne le vide pas.
