---
title: Ce qui n'est pas encore disponible
summary: Fonctions de métré que cette version ne propose pas encore, et ce qu'il faut faire à la place aujourd'hui.
keywords: limites, manquant, pas encore, feuille de route, prévu, solution de contournement, par tronçon, cloud, bureau
from: cf875805
---

TakeoffCraft est en développement. Cette liste indique ce que la version actuelle ne fait pas, et comment réaliser le travail malgré tout.

## Mesure

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Insérer un point au milieu d'un tronçon ou d'un contour | Supprimez le repère et redessinez-le. |
| Sélection par fenêtre (boîte) | {{key:Shift}} + clic sur chaque repère, ou {{key:Mod+A}} pour tous les repères de la feuille. Voir [Copier, coller et dupliquer des repères](topic:copy-paste). |
| Faire pivoter, symétriser ou redimensionner une copie collée | Collez sur une feuille à la même échelle et dans la même orientation ; dessinez le reste à la main. |
| Lire une échelle sur une feuille numérisée, ou sur une barre d'échelle graphique | Choisissez le préréglage, ou étalonnez sur la longueur de la barre. |
| Plus d'une échelle par feuille (zones de détail, plans agrandis) | Mesurez la partie à l'échelle de la feuille, et métrez le détail sur sa propre feuille agrandie si le jeu en comporte une. |

## Postes et chiffrage

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Formules d'ouvrage qui utilisent les autres types de repères d'un poste (les portes d'un poste pièce dans les formules de son sol) | Les formules utilisent les totaux du type principal ; chiffrez les autres types sur leurs propres lignes. |
| Formules d'ouvrage calculées tronçon par tronçon | Les formules utilisent les totaux du poste ; utilisez `N` pour les suppléments par tronçon. |
| Formules utilisant les quantités d'un autre poste | Refaites la mesure dans ce poste, ou calculez-la dans l'export tableur. |
| Équipes sur les composants d'ouvrage, ou journée de travail autre que 8 heures | Donnez l'équipe au poste ; lisez les jours d'équipe pour une autre durée de journée en heures d'équipe ÷ votre journée. |
| Annotations autres que notes, nuages et surlignages (flèches, cotes, tampons), ou réponses à une note | Écrivez-le dans le texte de la note ; changez son statut à mesure qu'elle est réglée. |
| Une bibliothèque de prix partagée par une équipe, ou conservée avec votre compte | La bibliothèque est conservée dans ce navigateur : exportez-la en CSV et importez-la sur l'autre ordinateur. |
| Lots de travaux relus par des métreurs en exercice | Chaque lot est un point de départ : vérifiez ses hypothèses par rapport à votre chantier et à vos produits avant de chiffrer. Voir [Lots de travaux](topic:trade-packs). |
| Prix des lots de travaux | Les lots n'apportent que des ouvrages : fixez vos propres taux, ou importez votre liste de prix en CSV. |
| Renommer le métré | Le nom vient du premier PDF ; renommez les fichiers téléchargés. |
| Nommer les feuilles à la main | Les feuilles sont nommées d'après les étiquettes de page du PDF ; recherchez par nom de fichier et page. |

## Dessins (DWG et DXF)

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Tables de styles de tracé, attributions de stylos et fichiers CTB sur les feuilles d'un dessin | Un dessin est affiché en noir, ou dans ses couleurs assombries pour le papier ; les épaisseurs de trait viennent du dessin. |
| Ouvrir un DXF binaire, ou un DWG plus ancien que AutoCAD 2000 | Enregistrez-le en DXF ASCII ou en DWG plus récent. |
| Trouver un dessin lié (xref) par le dossier où il se trouve | Ouvrez aussi le fichier du dessin lié, avec l'hôte : il est retrouvé par son nom parmi les fichiers ouverts. |
| Mesurer des polylignes 3D, maillages, solides et régions | Comptez-les par calque et type, ou mesurez la vue en plan avec les outils {{ui:Linéaire}} et {{ui:Surface}}. |
| Texte dans un PDF annoté issu d'un dessin dans des écritures autres que latines | Les caractères absents de Helvetica s'impriment « ? » dans le PDF annoté ; le dessin à l'écran n'est pas touché. |
| Transmettre un dessin à une autre application depuis la barre de la feuille | Ouvrez le même fichier dans cette application. |
| Un dessin qui porte le métré à l'intérieur, comme le fait {{ui:PDF avec le métré intégré}} pour les PDF | {{ui:Enregistrer le métré}} : le fichier `.takeoffcraft` se rouvre sur le même dessin, retrouvé par son contenu. |
| Dessin ou comptage des sous-couches PDF, images et objets OLE placés dans un dessin | Les images n'apparaissent que comme un cadre. Ouvrez le PDF de sous-couche lui-même comme feuille. |

## Comptage auto

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Trouver des symboles sur une feuille sans échelle dessinés à une autre taille | Donnez à la feuille son échelle, ou recherchez avec une boîte tracée là. |
| Trouver des symboles en miroir | Comptez-les à la main, ou recherchez à nouveau avec une boîte autour d'un symbole en miroir. |

## Fichiers et partage

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Un PDF qui montre à la fois les repères et porte le métré | {{ui:PDF annoté}} pour que les autres voient les repères ; {{ui:PDF avec le métré intégré}} pour rouvrir dans TakeoffCraft. |
| Un CSV des quantités par feuille ou des repères | Utilisez {{ui:XLSX}} : ses feuilles Par feuille et Repères les contiennent. |
| Enregistrement dans le cloud | Non disponible pour l'instant. Enregistrez les fichiers de projet sur votre ordinateur et sauvegardez-les. |
| Une application de bureau TakeoffCraft séparée | À partir de la 0.5, l'application de bureau est CadCraft Studio, avec les huit applications dans une seule installation. TakeoffCraft fonctionne aussi dans le navigateur. |

## Écran et saisie

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Un menu au clic droit (ou à l'appui long) | Utilisez la barre d'outils, les panneaux et les touches. Un appui long termine un tronçon ou un contour. |
| Faire pivoter la vue | Les pages déjà pivotées dans le PDF s'affichent déjà droites. |

## Vue 3D

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Dessiner ou modifier des repères en 3D | Revenez à la feuille ({{key:3}}) pour dessiner ; sélectionner et supprimer fonctionnent en 3D. |
| Aligner des étages empilés tracés à des endroits différents sur leurs pages | Empilez les étages tracés de la même façon ; vérifiez les autres une feuille à la fois. |
| Marqueurs de comptage dimensionnés comme l'objet compté | Chaque marqueur a la même taille ; il indique où se trouve un comptage, et non ce qu'il est. |

## Soumissions

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Avenants à un lot déjà envoyé, lettres d'attribution, feuille de périmètre signée par chaque soumissionnaire | Envoyez un nouveau lot, et rédigez vous-même l'attribution. [Envoyer un lot pour soumission](topic:bid-invitations) décrit ce qui est réalisé. |
| Envoi d'invitations à soumissionner depuis n'importe quel compte : pendant les tests, l'envoi d'e-mails aux soumissionnaires externes est désactivé, sauf pour les comptes activés par l'équipe CadCraft | Téléchargez le {{ui:Périmètre CSV}}, envoyez-le vous-même par e-mail et saisissez les offres. |
| Envoi de lots de soumission depuis une fenêtre Studio | Envoyez depuis TakeoffCraft dans le navigateur. |
| Recalcul d'une offre pour la zone de soumission d'une variante, avec une offre choisie | Les variantes et les sous-totaux des zones de soumission utilisent vos propres prix ; ajustez la variante à la main. |
| Rappels automatiques avant l'échéance d'assurance ou de licence d'un sous-traitant | La date est signalée sur la page Sous-traitants une fois dépassée ou dans les 30 jours ; vérifiez-la quand vous invitez. |

## Panneaux

| Pas encore disponible | En attendant, aujourd'hui |
|---|---|
| Déplacer le tableau {{ui:Quantités}} | Seuls les panneaux {{ui:Feuilles}} et {{ui:Éléments (I)}} se déplacent. Voir [Disposer les panneaux](common:arrange-panels). |

## Tableurs

Le classeur XLSX a été vérifié dans LibreOffice Calc, qui a recalculé chaque total au même centime que TakeoffCraft. Il n'a pas encore été ouvert dans Excel. Si un tableur affiche quelque chose d'inattendu, l'export CSV contient la même estimation en valeurs simples.
