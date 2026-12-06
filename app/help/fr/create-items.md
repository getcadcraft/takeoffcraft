---
title: Créer des postes de métré
summary: Créez des postes linéaires, de surface et de comptage, et réglez leur unité, leur hauteur ou profondeur, leur chute, ainsi que les taux de matériau et de main-d'œuvre.
keywords: équipe, cadence de production, taille d'équipe, salaire, heures, heures-homme, heures d'équipe, jours d'équipe, heures de main-d'œuvre, poste, nouveau poste, condition, multi-conditions, mesurer aussi, plusieurs types, pièce, linéaire, surface, comptage, unité, hauteur, profondeur, chute, matériau, main-d'œuvre, taux, couleur, coût
from: db356b64
---

Un **poste** est une chose que vous mesurez et chiffrez : un type de mur, un revêtement de sol, un plafond, une porte, un luminaire. Chaque repère que vous tracez appartient à un poste. D'autres logiciels appellent cela des conditions.

Chaque poste a un type (et peut aussi accueillir d'autres types de repères, voir [Un poste, plusieurs types de repères](topic:create-items#one-item-several-kinds-of-marks)) :

| Type | Vous tracez | Il indique | Unités |
|---|---|---|---|
| Linéaire | Tronçons de points reliés | Longueur, nombre de tronçons, et surface de mur lorsqu'il a une hauteur | LF ou m |
| Surface | Contours fermés, avec découpes | Surface, périmètre, nombre de surfaces | SF, SY, SQ, ac, ha ou m² |
| Comptage | Un clic par élément | Combien | EA |
| Quantité saisie | Rien : vous tapez la quantité | Le nombre que vous avez saisi (ou un nombre repris de CivilCraft) | LS, EA, CY, m³, lb, TON, kg, t, LF, m, SF, SY, SQ, ac, ha ou m² |

## Quantités saisies (sans dessin)

Certains éléments d'une estimation ne sont jamais dessinés : la mobilisation, les permis, une provision pour imprévus, un sous-traitant au forfait, le déblai et remblai calculés par CivilCraft. Faites-en une **Quantité saisie** :

1. Choisissez {{ui:Nouveau poste}}, tapez un nom, choisissez {{ui:Quantité saisie (sans dessin)}}, puis {{ui:Ajouter}}.
2. Dans l'éditeur de poste, choisissez l'{{ui:Unité}} (LS pour un forfait) et tapez la {{ui:Quantité}} : `1`, `2.5` ou `1,250`.
3. Réglez la chute et les taux comme pour tout autre poste. Les formules d'un ouvrage utilisent `Q`, la quantité, par exemple `ceil(Q / 12)` voyages de camion.

Une quantité saisie ne prend aucun repère et ne rend jamais l'estimation incomplète. Lorsque le métré a des zones de soumission, l'éditeur propose aussi {{ui:Zone de soumission}} : la quantité compte alors dans cette zone, ses variantes et ses totaux, comme le ferait un repère à cet endroit. Les quantités importées d'une autre application indiquent leur provenance ; voir [Terrassement et points cotés](topic:earthwork#cut-and-fill-from-civilcraft).

## Créer un poste

1. Dans le panneau {{ui:Éléments (I)}} à droite, choisissez {{ui:Nouveau poste}}.
2. Tapez un nom, comme `Mur intérieur type A` ou `Dalle de moquette`.
3. Choisissez le type : {{ui:Linéaire (longueur)}}, {{ui:Surface}} ou {{ui:Compter}}.
4. Choisissez {{ui:Ajouter}} (ou appuyez sur {{key:Enter}}).
   Le poste apparaît dans la liste avec sa propre couleur, devient le poste avec lequel vous tracez, et son éditeur s'ouvre sous la liste. La barre d'état indique l'outil à choisir ensuite.

Appuyez sur {{key:Esc}} dans le formulaire pour le fermer sans ajouter de poste.

:::tip
Si vous choisissez d'abord un outil de mesure, TakeoffCraft utilise le dernier poste du bon type, ou ouvre le formulaire {{ui:Nouveau poste}} avec ce type déjà choisi.
:::

## Choisir le poste avec lequel vous tracez

Cliquez sur un poste dans la liste. Il devient le poste auquel vont les nouveaux repères, et ses repères sont mis en évidence sur toutes les feuilles pendant que les autres s'estompent. Si la feuille ouverte n'en a aucun, TakeoffCraft passe à une feuille qui en a. Cliquez à nouveau sur le poste pour arrêter la mise en évidence ; il reste le poste avec lequel vous tracez.

Cliquer sur un repère avec l'outil {{ui:Sélectionner}} rend aussi son poste courant.

## Changer la couleur ou le nom d'un poste dans la liste

Vous pouvez modifier ces deux éléments sans ouvrir l'éditeur de poste :

- **Couleur** : cliquez sur le carré coloré au début de la ligne du poste et choisissez une couleur. Ses repères changent de couleur sur toutes les feuilles.
- **Nom** : double-cliquez sur le poste, ou sélectionnez-le et appuyez sur {{key:F2}}. Tapez le nouveau nom et appuyez sur {{key:Enter}}. Appuyez sur {{key:Esc}} pour garder l'ancien nom.

Chaque modification est une étape que vous pouvez annuler. Les autres réglages, dont l'unité, se trouvent dans l'éditeur de poste sous la liste.

## Régler le poste

L'éditeur de poste (**Poste : (nom)**) comporte ces champs. Chacun est enregistré lorsque vous quittez le champ ou appuyez sur {{key:Enter}}, et chaque modification peut être annulée.

| Champ | Ce qu'il fait |
|---|---|
| {{ui:Nom}} | Affiché dans la liste, les tableaux et les exports. |
| {{ui:Type}} | Linéaire, Surface ou Comptage. Il est verrouillé dès que le poste a des repères (« Un poste avec des repères garde son type »). |
| {{ui:Couleur}} | La couleur de ses repères à l'écran et dans le PDF annoté. |
| {{ui:Unité}} | Unité du rapport de quantité : LF ou m pour le linéaire ; SF, SY, SQ, ac, ha ou m² pour la surface ; EA pour le comptage. |
| {{ui:Mesurer aussi}} | Les autres types de repères que le poste accepte, chacun avec sa propre unité. Voir plus bas. |
| {{ui:Hauteur}} (linéaire) | Une hauteur de mur. Le poste indique alors aussi la surface de mur (longueur × hauteur). Les tronçons issus d'un modèle BimCraft portent leurs portes et fenêtres : celles-ci sont retirées une fois, et le poste indique la surface brute, les ouvertures et le net. Un métré issu d'un projet BimCraft ayant choisi une méthode de mesure est mesuré par cette méthode ici aussi (la note la nomme, avec sa source, et précise qu'elle n'est pas vérifiée par un économiste de la construction) ; la méthode ne peut pas être modifiée dans TakeoffCraft. Briques ou blocs et mortier d'un type de mur arrivent en deux composants : les unités à commander et le volume de mortier. |
| {{ui:Profondeur}} (surface) | Une profondeur ou épaisseur, utilisée dans les formules d'ouvrage (par exemple le volume de béton). |
| {{ui:Chute %}} | Ajouté à la quantité avant chiffrage : 10 signifie quantité × 1.10. |
| {{ui:Matériau $/LF}} | Coût de matériau par unité. L'étiquette suit l'unité : $/SF, $/EA, etc. |
| {{ui:Main-d'œuvre $/LF}} | Coût de main-d'œuvre par unité. |
| {{ui:Numéro CSI}} | Son numéro CSI MasterFormat, comme `09 21 16` (ou seulement la division, `09`). La feuille Par division du classeur regroupe les coûts par ce numéro. Les postes issus des [lots de travaux](topic:trade-packs) en ont déjà un. |

La hauteur et la profondeur acceptent les pieds et pouces (`9'-0"`, `8' 6"`) ou les pieds décimaux (`9`) pour les unités impériales, et les mètres (`2.7`, `2700 mm`) pour les unités métriques. Les taux acceptent des montants comme `12.50` ou `$1,250`, jusqu'à quatre décimales. Voir [Saisie de longueur, de taux et de pourcentage](topic:entry-formats).

Sous les champs, **Mesuré** affiche les totaux que les formules du poste peuvent utiliser, avec leurs lettres : Longueur (L), Tronçons (N), Surface de mur (A) pour le linéaire ; Surface (A), Périmètre (P), Surfaces (N) pour la surface ; Comptage (N) pour le comptage.

## Un poste, plusieurs types de repères

Certaines choses se mesurent de plus d'une façon : une pièce a un sol (une surface), une plinthe le long de ses murs (une longueur) et des portes (un comptage). Au lieu de trois postes, créez-en un seul :

1. Créez le poste avec son type principal, par exemple un poste de surface `Pièce 101`.
2. Sous {{ui:Mesurer aussi}} dans son éditeur, cochez {{ui:Linéaire}}, {{ui:Compter}} ou les deux. Chacun reçoit une unité à côté.
3. Tracez avec n'importe quel outil dont le type est accepté par le poste : avec `Pièce 101` courant, {{ui:Surface}} trace son sol, {{ui:Linéaire}} sa plinthe et {{ui:Compter}} ses portes. TakeoffCraft ne demande pas un autre poste.

La liste des postes affiche chaque quantité (`50.00 SF + 2 EA`). Dans le tableau des quantités, la ligne du poste porte sa quantité principale, et chaque autre type a sa propre ligne en dessous, comme **Pièce 101 (comptage)**, avec sa propre chute et ses taux de matériau et de main-d'œuvre. Les exports, le tableau par feuille et la légende du PDF annoté les listent de la même façon.

Les champs du type principal restent propres à ce type : la hauteur ou la profondeur, la pente, les déductions et la forme 3D ne s'appliquent qu'à ses repères. Un tronçon de plinthe tracé pour un poste de surface est mesuré à plat le long du plan, et s'affiche à plat en 3D. Les formules d'ouvrage utilisent les totaux du type principal.

Un type ne peut être décoché que tant que le poste n'en a aucun repère : supprimez-les, ou déplacez-les d'abord vers un autre poste sous **Repère sélectionné**. Les repères peuvent passer à n'importe quel poste qui accepte leur type.

Plus bas se trouve l'{{ui:Assemblage}} : composants tels que montants ou panneaux, chacun avec sa propre formule et ses taux. Voir [Ouvrages et formules](topic:assemblies).

Tout en bas, {{ui:Monter}} et {{ui:Descendre}} changent la place du poste dans la liste et dans les exports, et {{ui:Supprimer le poste}} supprime le poste avec tous ses repères (après confirmation ; vous pouvez annuler).

Les postes de surface ont aussi **Pente** (plans de toiture mesurés sur la pente : [Toitures et pentes](topic:roofs-and-slopes)) et **Déduction** (leurs repères sortent des surfaces d'autres postes : [Mesurer les surfaces](topic:measure-areas#back-outs-columns-shafts-and-openings-taken-out-of-several-items)). Les postes linéaires ont **Inclinaison** (Niveau, rampant, arêtier ou noue) et, pour les rampants et les arêtiers, **Pente**.

## Taux dans le tableau

Vous pouvez aussi taper {{ui:Chute %}}, les taux de matériau et de main-d'œuvre directement dans le tableau des {{ui:Quantités}} en bas ({{ui:Par poste}}). C'est le même réglage que dans l'éditeur.

## Calcul du chiffrage

Pour chaque poste et chaque composant d'ouvrage :

1. **Avec chute** = quantité × (1 + chute %).
2. **Matériau** = avec chute × matériau par unité, arrondi au centime.
3. **Main-d'œuvre** = avec chute × main-d'œuvre par unité, arrondi au centime.
4. **Total** = matériau + main-d'œuvre.

Le {{ui:Total du chantier}} additionne chaque poste et chaque composant. Un poste peut porter ses propres taux et un ouvrage en même temps ; les deux sont comptés, donc laissez les taux du poste à 0 lorsque ses composants portent le coût.

## Main-d'œuvre par équipe

Au lieu d'un taux de main-d'œuvre par unité, la main-d'œuvre d'un poste peut venir d'une équipe : son rendement par heure, le nombre de personnes et ce que chacune gagne. Sous {{ui:Main-d'œuvre par équipe}} dans l'éditeur de poste, cochez {{ui:Chiffrer la main-d'œuvre à partir d'une équipe}} et renseignez :

| Champ | Exemple |
|---|---|
| {{ui:Production}} | `20` LF par heure (dans l'unité du poste) pour toute l'équipe |
| {{ui:Taille de l'équipe}} | `2` personnes |
| {{ui:Salaire $/heure chacun}} | `45` |

TakeoffCraft calcule, à partir de la quantité avec chute :

- **heures d'équipe** = quantité ÷ production (110 LF ÷ 20 = 5.5),
- **heures-homme** = heures d'équipe × taille de l'équipe (11),
- **jours d'équipe** = heures d'équipe ÷ 8 (0.69),
- **main-d'œuvre** = heures-homme × salaire ($495.00).

L'éditeur affiche le résultat et le taux qui en découle ($4.50/LF). Le taux de main-d'œuvre propre au poste devient alors en lecture seule, dans l'éditeur et dans le tableau. L'en-tête du tableau {{ui:Quantités}} ajoute les heures-homme et les jours d'équipe du chantier. Les exports indiquent les heures de chaque équipe, et dans le classeur la cellule de main-d'œuvre est une formule sur l'équipe (`ROUND(F2/20*2*45,2)`). Décochez la case pour revenir à un taux par unité.

## Postes métriques

Choisissez m (linéaire) ou m² (surface) comme unité. Les quantités, hauteurs et valeurs de formule sont alors en mètres. L'échelle de la feuille peut être n'importe quel préréglage ou étalonnage ; unités et échelles sont indépendantes.

## Suite

- [Mesurer les tronçons linéaires](topic:measure-linear)
- [Mesurer les surfaces avec découpes](topic:measure-areas)
- [Compter à la main](topic:count-by-hand)
