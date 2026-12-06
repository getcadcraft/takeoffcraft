---
title: Dépannage
summary: Symptômes, causes et solutions pour les messages et les surprises que vous pouvez rencontrer dans TakeoffCraft, cités tels que l'application les affiche.
keywords: problèmes, erreurs, ne fonctionne pas, réparer, aide, refusé, ne mesure pas, pas d'échelle, repères manquants, échec d'export, hors ligne, tactile
from: c769b545
---

TakeoffCraft explique la plupart des refus dans la barre d'état en bas de la fenêtre. Trouvez le message ci-dessous.

## Ouverture des fichiers

| Message ou symptôme | Cause | Solution |
|---|---|---|
| Le lecteur PDF n'a pas pu se charger. Rechargez la page pour réessayer. | Le lecteur PDF de l'application n'a pas chargé, généralement parce que vous êtes hors ligne et que l'application n'a jamais été enregistrée pour un usage hors ligne. | Reconnectez-vous et rechargez. Choisissez ensuite {{ui:Enregistrer pour le hors ligne}} et attendez {{ui:Prêt hors ligne}} ; voir [Travailler hors ligne](common:offline). |
| (nom) est protégé par mot de passe. Ouvrez une copie non protégée. | Le PDF exige un mot de passe pour s'ouvrir. | Demandez une copie non protégée, ou supprimez le mot de passe dans un logiciel PDF de confiance. |
| (nom) n'a pas pu être lu comme un PDF (…) | Le fichier est endommagé ou n'est pas vraiment un PDF. | Téléchargez-le à nouveau, ou réenregistrez-le depuis le logiciel qui l'a créé. |
| (nom) est déjà ouvert. | Le même PDF (même contenu) est ouvert. | Rien à faire. |
| TakeoffCraft ouvre les PDF, les dessins et les projets .takeoffcraft (les anciens projets .json aussi). Ignorés : … | D'autres types de fichiers ont été déposés. | Convertissez d'abord les dessins en PDF. |
| Rien ne se passe quand je dépose des fichiers | Les fichiers ont été déposés hors de la fenêtre du navigateur, ou le navigateur a ouvert le PDF dans un nouvel onglet. | Déposez-les sur la page même de TakeoffCraft ; le cadre « Déposez des PDF, des dessins DWG ou DXF, ou un projet .takeoffcraft » apparaît lorsque cela fonctionnera. |
| L'ouverture d'un gros jeu prend du temps | Chaque PDF est lu en entier pour en calculer l'empreinte. | Attendez que le message « Ouverture de (nom)… » disparaisse. Les miniatures se remplissent au fil du défilement. |

## Mesure

| Message ou symptôme | Cause | Solution |
|---|---|---|
| Ouvrez d'abord un PDF. | Aucune feuille n'est ouverte. | Ouvrez un PDF. |
| Cette feuille n'a pas encore d'échelle, elle ne peut donc pas être mesurée. Choisissez un préréglage ou étalonnez d'abord (les comptages fonctionnent sans échelle). | Les outils linéaire, surface, cercle et découpe exigent une échelle. | [Définir l'échelle](topic:set-the-scale). |
| Créez d'abord un poste linéaire (nommez-le sous Éléments), puis cliquez sur la feuille. | Il n'y a aucun poste de ce type. | Renseignez le formulaire {{ui:Nouveau poste}} qui s'est ouvert, et choisissez {{ui:Ajouter}}. |
| Choisissez d'abord un poste à métrer (panneau Éléments). | Le poste courant a été supprimé. | Cliquez sur un poste sous {{ui:Éléments (I)}}. |
| Un tronçon a besoin d'au moins deux points. | Vous avez terminé après un seul clic. | Cliquez sur au moins deux points. |
| Une surface a besoin d'au moins trois points. | Trop peu de coins. | Cliquez sur au moins trois coins. |
| Le contour se coupe lui-même, sa surface serait donc fausse. Redessinez-le sans le croiser. | Une forme en huit. | Dessinez-la en deux surfaces, ou faites le tour du bord dans l'ordre. |
| Ces points n'enferment aucune surface. | Tous les points sont sur une seule ligne. | Cliquez des coins qui enferment un espace. |
| Sélectionnez d'abord un repère de surface (outil Sélectionner), puis choisissez Découpe et dessinez le trou à l'intérieur. | {{ui:Découpe}} exige une surface sélectionnée. | Appuyez sur {{key:V}}, cliquez sur la surface, puis {{key:X}}. |
| Une découpe doit être entièrement à l'intérieur de la surface. | Le trou croise ou sort du contour. | Dessinez le trou à l'intérieur de la surface. |
| Les découpes ne peuvent pas se chevaucher. | Deux trous se chevauchent. | Dessinez un seul trou autour des deux, ou tenez-les séparés. |
| … Le point a été remis en place. | Un coin déplacé ferait croiser le contour ou sortir un trou de la surface. | Déplacez-le à un endroit qui garde une forme valide. |
| Cliquez sur un point du bord du cercle, à l'écart de son centre. | Le second clic était trop près du centre. | Cliquez plus loin. |
| Les clics déplacent la feuille au lieu d'ajouter des points | Le pointeur a bougé de plus de quelques pixels pendant que le bouton était enfoncé ; c'est compté comme un glissement. | Cliquez sans bouger, surtout sur un pavé tactile. |
| {{key:Shift}} n'accroche pas | Vous placez un point sur un arc, ou vous tracez un cercle. | L'accrochage à 45° ne s'applique qu'aux segments droits. |
| Les points sautent sur une ligne voisine | L'accrochage aux lignes du dessin est activé. | Zoomez pour cliquer entre les lignes, ou appuyez sur {{key:F3}} pour désactiver l'accrochage. |
| Aucun marqueur d'accrochage n'apparaît | L'accrochage est désactivé, la feuille est une numérisation, ou l'outil n'accroche pas (Compter, Comptage auto, collage). | Appuyez sur {{key:F3}} ; sur une numérisation, il n'y a pas de lignes où accrocher. |
| La longueur est fausse | L'échelle est fausse (souvent un PDF redimensionné avec un préréglage). | Utilisez {{ui:Vérifier}} sur une dimension connue, puis {{ui:Étalonner}}. |

## Échelle

| Message ou symptôme | Cause | Solution |
|---|---|---|
| Choisissez deux points plus éloignés. | Les points d'étalonnage sont presque superposés. | Étalonnez sur une dimension plus longue. |
| Un message dans la boîte d'étalonnage, comme « Cette distance n'a pas pu être lue » | La distance est écrite sous une forme que TakeoffCraft ne peut pas lire. | Voir [Saisie de longueur, de taux et de pourcentage](topic:entry-formats). |
| Cette feuille n'a pas encore d'échelle, il n'y a donc rien à vérifier. Étalonnez-la, ou choisissez un préréglage. | {{ui:Vérifier}} sur une feuille sans échelle. | Définissez d'abord une échelle. |
| La liste {{ui:Prédéfini}} est grisée | Aucune feuille n'est ouverte. | Ouvrez un PDF. |

## Quantités et formules

| Message ou symptôme | Cause | Solution |
|---|---|---|
| Incomplet : … (non compris dans les totaux) | Une erreur de formule, ou des repères sur des feuilles sans échelle. | Voir [Lire les quantités et l'estimation](topic:read-quantities#the-incomplete-warning). |
| +(n) sans échelle à côté d'un poste | Certains de ses repères sont sur des feuilles sans échelle. | Donnez une échelle à ces feuilles. |
| Erreur de formule : … | La formule ne peut pas être calculée. | Voir [Langage des formules](topic:formulas#errors). |
| Ce poste a des repères, son type ne peut donc pas changer. | Le type est verrouillé dès qu'il y a des repères. | Créez un nouveau poste de l'autre type et redessinez les repères avec lui. |
| Un poste doit avoir un nom. | Le champ du nom a été vidé. | Tapez un nom. |
| Tapez un montant comme 12.50. / Tapez un pourcentage comme 10 ou 7.5. | Un taux ou une chute n'a pas pu être lu. | Voir [Saisie de longueur, de taux et de pourcentage](topic:entry-formats). |
| Un total semble doublé | Le poste a ses propres taux et des composants qui portent le même coût. | Mettez les taux du poste à 0 lorsque ses composants portent le coût. |
| Les repères de ce poste sont sur des PDF non ouverts. | Vous avez cliqué sur un poste dont tous les repères sont sur des PDF que vous n'avez pas ouverts. | Ouvrez ces PDF ; leurs noms sont listés sous {{ui:Feuilles}}. |

## Comptage auto

| Message ou symptôme | Cause | Solution |
|---|---|---|
| Cette boîte est trop petite. Tracez-la autour du symbole entier. | La boîte est minuscule. | Zoomez et encadrez le symbole entier. |
| Cette boîte est presque vide. Tracez-la autour d'un symbole. | La boîte ne contient que du papier. | Encadrez le symbole lui-même. |
| Aucune correspondance. Abaissez le curseur de correspondance, ou encadrez le symbole de plus près. | Rien n'a obtenu un score assez élevé. | Encadrez le symbole de près, ou faites glisser le curseur {{ui:Correspondance}} plus bas. |
| Trop de correspondances, dont de mauvais symboles | Des symboles semblables obtiennent un score proche du vrai. | Montez le curseur {{ui:Correspondance}} et cliquez sur les mauvaises boîtes pour les rejeter. |
| Correspondances manquantes sur d'autres feuilles | Ces feuilles dessinent le symbole à une autre taille, ou à un angle qui n'est pas un pas de 90°. | Recherchez sur ces feuilles avec une boîte tracée là, ou comptez à la main. |
| (n) feuilles étaient trop grandes pour être cherchées à cette taille de symbole. | La feuille serait trop grande à la taille de travail. | Encadrez un symbole plus grand, ou comptez cette feuille à la main. |
| La recherche a échoué : … | La recherche en arrière-plan s'est arrêtée. | Réessayez ; rechargez la page si cela se répète (enregistrez d'abord). Hors ligne, cela ne fonctionne qu'une fois que la barre de l'application affiche {{ui:Prêt hors ligne}}. |
| Glisser trace une boîte au lieu de faire un panoramique | C'est ainsi que fonctionne {{ui:Comptage auto}}. | Maintenez {{key:Space}} et glissez, ou glissez avec le bouton du milieu. |

## Enregistrement et export

| Message ou symptôme | Cause | Solution |
|---|---|---|
| Rien à exporter pour l'instant : créez un poste et mesurez-le. | Il n'y a aucun poste. | Créez d'abord un poste. |
| Aucun repère sur les PDF ouverts pour l'instant. | {{ui:PDF annoté}} n'a rien à dessiner sur les PDF ouverts. | Ouvrez les PDF qui ont des repères. |
| Ce PDF est protégé par mot de passe ou chiffré, une copie annotée ne peut donc pas être écrite. … | Le PDF est chiffré. | Exportez en {{ui:XLSX}} à la place, ou utilisez une copie non chiffrée du PDF (elle aura alors son propre métré, puisqu'il s'agit d'un autre fichier). |
| Le PDF annoté n'a pas pu être écrit : … | Souvent : hors ligne, et l'application n'a pas été enregistrée pour un usage hors ligne, donc l'outil d'écriture PDF manque. | Passez en ligne et choisissez à nouveau {{ui:PDF annoté}}. Pour l'éviter, choisissez {{ui:Enregistrer pour le hors ligne}} et attendez {{ui:Prêt hors ligne}}. |
| Un seul PDF annoté a été téléchargé | Le navigateur a bloqué plusieurs téléchargements à la fois. | Autorisez les téléchargements multiples pour ce site, puis exportez à nouveau. |
| (fichier) n'est pas un projet TakeoffCraft (ce n'est pas du JSON valide). / Ce n'est pas un fichier de projet TakeoffCraft. | Mauvais fichier, ou fichier endommagé. | Choisissez le fichier `.takeoffcraft` (ou un ancien `.takeoff.json`). |
| Ce projet a été enregistré par un TakeoffCraft plus récent. Ouvrez-le là-bas. | Le fichier provient d'une version plus récente. | Ouvrez-le dans la version plus récente. |
| (n) repères ont été endommagés et laissés de côté. | Une partie du fichier a été endommagée ou modifiée à la main. | Le reste s'est ouvert. Redessinez les repères manquants, ou ouvrez une copie plus ancienne. |
| Repères manquants après la réouverture | Les PDF ne sont pas ouverts, ou l'un d'eux a changé. | Voir [Enregistrer et rouvrir un métré](topic:save-and-reopen#when-a-pdf-has-changed). |
| Le navigateur demande « Quitter le site ? » | Il y a des modifications non enregistrées. | Restez, et enregistrez avec {{key:Mod+S}}. |

## Clavier et souris

| Symptôme | Cause | Solution |
|---|---|---|
| Les touches de lettres ne font rien | Le curseur est dans un champ (recherche, éditeur de poste, tableau). | Cliquez sur la feuille, ou appuyez sur {{key:Tab}} pour sortir du champ. |
| La molette zoome au lieu de défiler | La molette zoome toujours la feuille. | Glissez pour faire un panoramique. |
| Toute la page a grossi ou rétréci | Zoom du navigateur ({{key:Mod+Plus}} ou {{key:Mod+Minus}}). | Appuyez sur {{key:Mod+0}}. Zoomez la feuille avec la molette, ou avec {{key:Plus}} et {{key:Minus}} seuls. |
| Un repère a disparu quand j'ai appuyé sur Retour arrière | Retour arrière supprime le repère sélectionné lorsque vous ne dessinez pas. | {{key:Mod+Z}} le restaure. |
| Le clic droit ne termine pas sur un Mac | Le Contrôle-clic arrive comme un clic normal. | Utilisez un clic à deux doigts avec le clic secondaire activé, ou appuyez sur {{key:Enter}}. |

## Écrans tactiles

Sur un écran tactile :

- **Un appui** place un point (ou sélectionne un repère avec {{ui:Sélectionner}}). Un doigt qui glisse fait un panoramique.
- **Deux doigts** pincent pour zoomer autour du point entre eux, et font un panoramique lorsqu'ils bougent ensemble. Poser un second doigt annule ce que le premier avait commencé, si bien qu'un pincement ne laisse jamais un point.
- **Terminez** un tronçon ou un contour par un **appui long** (le clic droit), un **double appui**, ou {{ui:Terminer}} dans la barre en bas de la feuille. Cette barre comporte aussi {{ui:Arrière}} (reprendre le dernier point) et {{ui:Annuler}}. Les surfaces se ferment aussi en appuyant sur le premier point.
- Les doigts disposent de cibles plus grandes : les points s'accrochent, se ferment et se choisissent de plus loin, et les poignées de coin sont plus grandes.

Saisir des longueurs exige un clavier ; le clavier à l'écran fonctionne lorsque la zone {{ui:Type}} a le focus.

Sur une tablette, un clavier et une souris ou un pavé tactile rendent le métré beaucoup plus facile.

## Travail hors ligne

| Bouton ou symptôme | Cause | Solution |
|---|---|---|
| {{ui:Enregistrement impossible}} | Certains fichiers de l'application n'ont pas été téléchargés lors de l'enregistrement pour un usage hors ligne. | Vérifiez votre connexion et choisissez de nouveau le bouton. |
| {{ui:Hors ligne indisponible}} | Les fenêtres privées et certains ordinateurs gérés bloquent les copies hors ligne. | Utilisez une fenêtre normale, ou un autre navigateur. |
| « Enregistrement… » ne démarre jamais | Vous êtes hors ligne ; l'enregistrement exige une connexion. | Enregistrez pendant que vous êtes en ligne. |
| L'application est ancienne après une mise à jour | La copie hors ligne date d'un jour antérieur. | En ligne, choisissez {{ui:Prêt hors ligne}}, puis {{ui:Enregistrer à nouveau (obtenir la version la plus récente)}}. |
| Vous voulez récupérer l'espace | La copie hors ligne fait environ 6 Mo. | Choisissez {{ui:Prêt hors ligne}}, puis {{ui:Supprimer la copie hors ligne}}. |

Voir [Travailler hors ligne](common:offline).

## Toujours bloqué

Rechargez la page si l'application ne répond plus. Votre métré est perdu au rechargement, sauf si vous l'avez enregistré ; enregistrez donc d'abord avec {{key:Mod+S}} si vous le pouvez. Pour les questions liées au navigateur, voir [Navigateurs et ordinateurs](common:browsers).
