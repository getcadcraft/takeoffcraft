---
title: Utiliser TakeoffCraft avec un assistant IA
summary: Laissez votre propre assistant IA ou script lire les quantités et l'estimation du métré, ajouter des postes et des repères, compter et mesurer sur un DWG ou DXF, et exporter : autorisations, connexion via CadCraft Studio, et journal d'activité.
keywords: ia, assistant, agent, mcp, model context protocol, script, automatisation, quantités, estimation, autorisations, déconnecter, activité
from: 5f914d83
---

## Ce que vous allez apprendre

Comment laisser un assistant IA (ou un script que vous avez écrit) travailler avec TakeoffCraft, et comment décider de ce qu'il a le droit de modifier.

TakeoffCraft n'a **pas d'IA propre** et n'envoie rien nulle part. Vous apportez l'assistant : tout programme qui parle le protocole Model Context Protocol (MCP). TakeoffCraft ne lui fournit que des outils, et vous choisissez lesquels.

## Activer

1. Ouvrez {{ui:Paramètres}} (l'engrenage dans la barre de l'application, ou {{key:Mod+,}}) et allez à l'onglet {{ui:TakeoffCraft}}.
2. Sous {{ui:Assistants}}, cochez **Autoriser les assistants IA et les scripts à utiliser TakeoffCraft**. C'est désactivé tant que vous ne le faites pas.
3. Choisissez ce qu'il peut faire : **Lecture** est coché au départ ; cochez **Modification**, **Enregistrement** ou **Export** seulement lorsque vous en avez besoin.

Les outils en dehors des autorisations que vous avez cochées ne sont pas proposés à l'assistant ; s'il en demande malgré tout un, TakeoffCraft le refuse et l'inscrit dans le journal d'activité. Désactiver l'interrupteur met fin à toutes les connexions d'un coup ; {{ui:Réinitialiser les paramètres de TakeoffCraft}} le désactive aussi.

## Connecter votre assistant

Les assistants se connectent via **CadCraft Studio** sur votre ordinateur : Studio lance un petit serveur auquel seul cet ordinateur peut accéder, protégé par un jeton qu'il crée à chaque démarrage. Dans Studio, choisissez {{ui:Connecter un assistant}} et copiez l'adresse et le jeton dans votre assistant (Studio montre les paramètres exacts à coller). Ne partagez jamais le jeton.

:::note
Un onglet de navigateur ne peut pas ouvrir de connexion pour un assistant : dans les applications du navigateur, l'interrupteur n'a aucun effet tant que vous n'utilisez pas CadCraft Studio sur votre ordinateur.
:::

## Vous gardez la main

- **Chaque modification est une seule étape d'annulation**, étiquetée du nom que l'assistant lui donne (par exemple « Assistant : … »). {{key:Mod+Z}} annule la dernière modification de l'assistant en bloc.
- **Vous savez quand un assistant est connecté.** Un bouton dans la barre de l'application indique son nom pendant la connexion ; cliquez dessus pour voir ce qu'il peut faire, ou pour le **déconnecter**.
- **Activité.** {{ui:Paramètres}} › {{ui:TakeoffCraft}} › {{ui:Assistants}} › {{ui:Activité}} liste chaque appel : quand, quel outil, réussi ou refusé. {{ui:Enregistrer le journal}} en garde une copie.

## Ce qu'un assistant peut demander

| Outil | Autorisation | Ce qu'il fait |
|---|---|---|
| `app_info`, `sheets_list` | Lecture | Le métré ouvert, ses PDF et ses feuilles, l'échelle et les repères de chaque feuille |
| `items_list` | Lecture | Les postes avec leurs unités, taux et formules d'ouvrage |
| `takeoff_quantities` | Lecture | Quantités par poste ou par feuille ; les repères sur des feuilles sans échelle sont listés, jamais comptés comme zéro |
| `takeoff_estimate` | Lecture | L'estimation chiffrée telle que TakeoffCraft la calcule, avec ses totaux |
| `takeoff_export` | Export | L'export CSV ou XLSX propre à TakeoffCraft |
| `items_add` | Modification | Ajoute des postes avec leurs unités, taux et chute |
| `marks_add` | Modification | Mesure des tronçons, des surfaces et des comptages sur une feuille. Longueurs et surfaces seulement sur une feuille à l'échelle, jamais sur une feuille sans échelle |
| `cad_sheets`, `cad_catalog`, `cad_count` | Lecture | Sur un DWG ou DXF ouvert : ses feuilles et leurs échelles, ce qui peut être compté (blocs, calques et types, textes), et des comptages exacts, tels que les produit {{ui:Comptage CAO}} ([Compter à partir d'un dessin](topic:count-from-a-drawing)) |
| `cad_count_add` | Modification | Compte dans le dessin et place un repère de comptage sur chaque objet trouvé, en une seule étape ; compter à nouveau n'ajoute que ce qui est nouveau |
| `cad_measure` | Modification | Mesure un poste linéaire ou de surface à partir des lignes, arcs, polylignes et hachures du dessin, comme le fait {{ui:Mesurer le dessin}} ([Mesurer à partir d'un dessin](topic:measure-from-a-drawing)) ; seulement sur une feuille à l'échelle |
| `usd_export` | Export | Les tronçons, surfaces et comptages mesurés d'une feuille à l'échelle, sous forme de modèle de contrôle 3D en USD (`.usdz`, `.usda` ou `.usdc`), comme le fait {{ui:Paquet USD (.usdz)}} dans la vue 3D de contrôle ([Exporter la vue 3D de contrôle en USD](topic:usd)) |

Avec **Modification** cochée, un assistant ajoute des postes et des repères (chaque appel est une étape d'annulation) ; il ne peut pas déplacer, modifier ni supprimer les repères déjà présents.

Les mêmes quantités et la même estimation sont disponibles sans ouvrir TakeoffCraft : le serveur MCP de CadCraft ouvre un fichier `.takeoffcraft` (ou un ancien `.takeoff.json`) dans un dossier que vous indiquez (`takeoff_open`, `takeoff_quantities`, `takeoff_estimate`, `takeoff_export`), et `cadcraft info Job.takeoff.json` les affiche en ligne de commande. Il ouvre aussi un DWG ou DXF comme nouveau métré sur ses feuilles (à l'échelle que TakeoffCraft lui donne à partir du dessin), compte et mesure dessus avec les mêmes outils `cad_*`, ajoute des postes et enregistre le métré (`takeoff_save`) ; `cadcraft count plan.dwg --block SHELF-18X48 --sheet K-101` compte à partir de la ligne de commande.

## Si quelque chose ne fonctionne pas

- **L'assistant ne voit aucun outil de TakeoffCraft :** vérifiez que l'interrupteur est activé dans cette fenêtre, et que la fenêtre est ouverte dans Studio.
- **« needs the export permission » (exige l'autorisation d'export) :** cochez **Export** sous {{ui:Assistants}}, puis redemandez.
- **Erreurs « 401 » ou « token » :** le jeton a changé (Studio a redémarré, ou {{ui:Nouveau jeton}}). Copiez le nouveau dans les paramètres de l'assistant.

## Commencer par ce qu'il peut faire, et les longs travaux

Avant de commencer, un assistant connecté via Studio peut demander un aperçu : quelles applications sont ouvertes et acceptent les assistants, ce que vous avez autorisé dans chacune, ce que les outils de chaque application peuvent lire, modifier, enregistrer ou exporter (une ligne pour chacun), lesquels se contentent de vérifier, les unités utilisées par l'application, les flux de travail prêts à l'emploi qui l'accompagnent, et quels outils vont ensemble (par exemple : essayer une modification avec un aperçu d'abord, puis lancer une vérification). Cet aperçu est construit à partir de ce que les applications et vos modules complémentaires autorisés offrent à cet instant, il n'est donc jamais périmé.

L'assistant est aussi averti lorsque cette liste change. Lorsque vous ouvrez une application, activez ou désactivez des assistants, modifiez les autorisations, ou autorisez ou retirez les outils d'un module complémentaire, un assistant connecté avec la commande de connexion de Studio en est informé en quelques secondes et demande lui-même la nouvelle liste. Celui qui se connecte par adresse et jeton ne voit le changement qu'à sa prochaine demande.

Les longs travaux indiquent leur avancement et peuvent être arrêtés. Lorsqu'un assistant abandonne l'attente d'un long appel, Studio cesse aussi d'attendre et demande à l'application de s'arrêter. Une modification déjà en cours est terminée, jamais laissée à moitié faite, de sorte qu'elle reste une étape que vous pouvez annuler. Les notes d'avancement parviennent aux assistants qui utilisent le serveur en ligne de commande ; via Studio, pas encore.

## Voir aussi

- [Recettes pour assistants IA](common:assistants-recipes) : exemples détaillés, chacun avec les outils qu'il appelle.
