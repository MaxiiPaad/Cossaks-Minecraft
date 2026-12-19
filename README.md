# Cossaks Minecraft

**Version 0.2.0 · Minecraft Java 1.20.1 · Forge 47.4.32 · Java 17**

Trace tes murs depuis la carte, fais pivoter une maison et paie les blocs avec le bois et le minerai récoltés par tes ouvriers. Tu peux aussi descendre au sol, modifier les constructions bloc par bloc et fabriquer tes propres plans avec Create.

[**Cossaks-Minecraft-0.2.0.mrpack**](https://github.com/MaxiiPaad/Cossaks-Minecraft/blob/main/Cossaks-Minecraft-0.2.0.mrpack?raw=true) · [Version précédente 0.1.0](https://github.com/MaxiiPaad/Cossaks-Minecraft/blob/main/Cossaks-Minecraft-0.1.0.mrpack?raw=true)

## Installer sur PC

1. Connecte-toi au compte GitHub qui a accès au dépôt. Télécharge le fichier `.mrpack` ci-dessus. Si GitHub affiche la page du fichier, clique sur **Download raw file**.
2. Dans [Prism Launcher](https://prismlauncher.org/), choisis **Ajouter une instance → Importer** et sélectionne le fichier tel quel. Tu peux aussi l’importer dans [Modrinth App](https://modrinth.com/app). Les neuf mods se téléchargent automatiquement.
3. Sélectionne Java 17 si nécessaire. Sur un PC doté de 16 Go de mémoire, commence avec 6 Go alloués au jeu. Lance l’instance puis crée **un nouveau monde solo en Survie**. Privilégie une plaine proche d’une forêt. Garde tes sauvegardes habituelles séparées.

**Si tu viens de la 0.1.0**, importe la 0.2.0 dans une nouvelle instance. Ferme Minecraft et copie ton monde dans le dossier `saves` de cette instance. Garde l’original en sauvegarde. Le fichier `.mrpack` s’importe tel quel dans le lanceur. Ne le renomme pas en `.jar` et ne le dépose pas dans `mods`.

## Ton premier mur en vue aérienne

1. Dans ton monde solo, appuie sur **F6** ou tape `/village carte` pour passer en Spectateur. Appuie ensuite sur **F12** pour ouvrir la vue aérienne. Sur un portable, essaie **Fn + F12** si besoin.
2. Choisis les **Villageois** dans Reign of Nether. Place tes ouvriers et fais-leur terminer un premier bâtiment, par exemple une maison. Envoie-les récolter du bois et du minerai.
3. En vue aérienne, clique sur **Construire** en haut de l’écran ou appuie sur **F6**. Choisis **Mur**, puis **Planches** et une hauteur de 3.
4. Clique sur le sol au départ puis à l’arrivée. Un mur droit de **10 blocs de long et 3 de haut coûte 30 bois**. Le premier et le dernier bloc sont inclus.
5. Quand le tracé devient vert, regarde le prix et le stock restant prévu. Clique sur **Bâtir** pour débiter le village et poser les blocs. Ferme le panneau avec **F6** ou la croix pour redonner des ordres aux ouvriers.

Le tracé bleu suit la souris. Un aperçu rouge indique un obstacle, une zone inaccessible ou des ressources manquantes. Clique sur **Revoir** après avoir dégagé la zone ou récolté les ressources. Tu peux changer le matériau et la hauteur après avoir choisi les deux points. **Effacer** ou un clic droit annule la sélection en cours, sans frais. Une fois la construction terminée, tu peux la retravailler à pied.

### Outils

| Outil | Où cliquer | Réglages |
|---|---|---|
| Bloc | Sur le support | 1 bloc |
| Mur | Départ et arrivée | Hauteur de 1 à 8 |
| Sol | Deux coins opposés | Une couche pleine |
| Enclos | Deux coins opposés | Périmètre de 1 à 8 blocs de haut |
| Tour | Centre, puis bord | Rayon de 1 à 12 blocs, hauteur de 1 à 8 |
| Plans | Au centre de la construction | Flèches pour changer de modèle, rotation par quarts de tour |

| Matériau | Prix par bloc |
|---|---|
| Planches de chêne | 1 bois |
| Pierres taillées | 1 minerai |
| Bûches de chêne | 4 bois |
| Verre | 2 minerai |

Prévois un terrain plat et dégagé, visible et chargé, à **48 blocs maximum** du centre d’un de tes bâtiments stratégiques terminés, dans le monde principal. Les tracés tiennent dans **32 × 32 blocs**, avec **256 blocs posés maximum** par ordre. Découpe les grands remparts en plusieurs sections. Le serveur recalcule le prix et vérifie le terrain lors de la validation. Il refuse les emplacements occupés par des unités, des blocs solides ou des bâtiments stratégiques.

### Les 20 plans

- **Entrées et remparts** — Porte du bourg, portillon, grande arche, palissade, mur crénelé.
- **Défense** — Tour de guet, bastion, mirador, poste de garde, donjon.
- **Logements et ateliers** — Cabane, maison, longère, grange, atelier.
- **Place du village** — Halle, étal, abri à bois, puits, kiosque.

Pour un essai, choisis **Plans → Porte du bourg**. Le prix est de **16 bois et 48 minerai** pour 64 blocs. La maison, modèle 12, demande **101 bois et 17 minerai** pour 79 blocs. Les coûts tiennent compte des matériaux de chaque modèle.

## Retoucher une construction à pied

1. Sors de la vue aérienne avec **F12**. En Spectateur, place-toi au-dessus d'un sol dégagé près de ton bâtiment terminé. Tape `/village chantier` pour atterrir en Survie.
2. Tape `/village prendre bois 16`. Avec les planches en main, maintiens **Alt gauche**, puis choisis **Mur** ou **Ligne** dans Effortless Building. Fais un clic droit au départ et un autre à l’arrivée. Tu peux également modifier des blocs à la main.
3. En dehors de la caméra, **F7** ou `/village` affiche le stock et le menu du village. Rouvre le chat avec **T** pour cliquer sur les boutons bleus. Survole un bouton pour lire son prix. Prévois une case libre par pile.
4. Pour reprendre le commandement, appuie sur **F6** ou tape `/village carte` puis appuie sur **F12**.

## Construire la porte du bourg avec le canon de Create

Le plan fourni mesure **7 blocs de large, 5 de haut et 3 de profondeur**. Prévois un terrain plat, 8 cases vides, 48 bois et 72 minerai.

1. En mode chantier, commande `/village plans` puis `/village porte`.
2. Pose la table à plans de Create. Insère le plan vierge, sélectionne `porte_du_bourg.nbt` et lance l’écriture du plan.
3. Prends le plan rempli, positionne l’aperçu sur le terrain et valide l’emplacement.
4. Pose le canon à schémas **hors du volume** de la porte, à quelques blocs de celle-ci. Pose un coffre contre le canon. Mets-y les **16 planches de chêne et 48 pierres taillées**.
5. Insère le plan positionné et de la poudre à canon dans le canon. Choisis un réglage qui préserve les blocs existants et lance la construction. Garde cette zone chargée.

Pour réutiliser ta propre création, sélectionne ses deux coins avec le **plan et la plume** de Create. Enregistre-la sous un nouveau nom, puis écris ce plan à la table. Le canon consomme les blocs exacts demandés par la construction.

## Économie et commandes

En vue aérienne, **Bâtir** utilise directement les compteurs Reign of Nether du joueur. À pied, les commandes de retrait débitent ces mêmes compteurs, puis Effortless Building consomme les blocs de l’inventaire. Le canon de Create utilise son coffre adjacent. Les coffres ordinaires restent indépendants. Pour les échanges à pied, ouvre le chantier dans le monde principal, près d’un bâtiment terminé qui t’appartient.

| Commande | Effet | Coût |
|---|---|---|
| `/village` | Stocks et menu cliquable | Gratuit |
| `/village carte` | Spectateur, puis F12 pour la caméra | Gratuit |
| `/village chantier` | Atterrissage à pied, jusqu’à 56 blocs sous toi | Gratuit |
| `/village prendre bois 16` | 16 planches de chêne | 16 bois |
| `/village prendre buche 4` | 4 bûches de chêne | 16 bois |
| `/village prendre pierre 16` | 16 pierres taillées | 16 minerai |
| `/village prendre fer 2` | 2 lingots de fer | 16 minerai |
| `/village prendre pain 4` | 4 pains | 16 vivres |
| `/village prendre poudre 4` | 4 poudres à canon | 16 minerai |
| `/village plans` | Canon, table, plan et plume, plan vierge, poudre et coffre | 32 bois + 24 minerai |
| `/village porte` | Matériaux du plan fourni | 16 bois + 48 minerai |
| `/village scierie` | Scie, manivelle, roue à eau, arbres, engrenages, clé, seau d’eau et tonneaux | 48 bois + 32 minerai |
| `/village verser` | Verse la pile en main au village | Reprise à 50 % du prix d’achat |

Les quantités de `prendre` vont de 1 à 64. La reprise accepte les six matériaux du menu sans données spéciales. Pour les planches et les pierres, une unité impaire reste en main. Les prix des échanges sont dans [village.js](overrides/kubejs/server_scripts/village.js) et ceux du chantier aérien dans [plans.js](src/plans.js).

## Mods et compatibilité

| Fonction | Version retenue |
|---|---|
| Armées, ouvriers et caméra | [Reign of Nether RTS 1.5.2](https://modrinth.com/mod/reign-of-nether-rts/version/CLBI93Yu) |
| Lignes, murs, tours et symétrie | [Effortless Building 3.11](https://modrinth.com/mod/effortless-building/version/VczKVetv) |
| Machines et plans | [Create 6.0.8](https://modrinth.com/mod/create/version/8amzvn9x) |
| Transport et artillerie | [Steam ’n’ Rails 1.7.4](https://modrinth.com/mod/create-steam-n-rails/version/sWuWpSM1), [Create Big Cannons 5.11.4](https://modrinth.com/mod/create-big-cannons/version/ZRgu5o3x), Ritchie’s Projectile Library 2.1.1 |
| Liaison avec le village | [KubeJS 2001.6.5-build.26](https://modrinth.com/mod/kubejs/version/hVR2xUSr), Rhino 2001.2.3-build.10, Architectury 9.2.14 |

Le fichier [modrinth.index.json](modrinth.index.json) fixe les versions, les adresses de téléchargement et les empreintes des fichiers. Aucun JAR tiers n’est redistribué. Le script dépend des classes de Reign of Nether 1.5.2. Reteste les transactions avant de changer de version.

## Limites du prototype

- Le chantier aérien pose les blocs immédiatement après validation, sans mobiliser d’ouvrier. Les bâtiments RTS gardent leurs propres règles. Tes constructions libres restent des ouvrages Minecraft. Une caserne dessinée à la main ne recrute pas de troupes. Les ouvriers prennent en charge les bâtiments RTS, le canon reproduit les plans personnels.
- Le passage entre les deux vues est manuel. F6 et F7 sont des raccourcis fixes. Le mode Spectateur permet de voler librement. Privilégie le solo et les parties entre amis de confiance. La gestion des permissions, les protections de terrain et l’équilibrage compétitif demandent des essais séparés.
- Les machines, trains et pièces d’artillerie se pilotent avec les outils de Create. Les ordres RTS ne les commandent pas.
- JEI a été retiré car son panneau masquait une partie de la vue stratégique. Maintiens **W** sur les objets Create compatibles avec Ponder pour consulter les animations explicatives, selon tes touches.
- Sur serveur, le démarrage doit être configuré en Spectateur. La commande initiale depuis la Survie est réservée à l’hôte solo. Aucun serveur public n’est fourni.

## Reconstruire et vérifier

Utilise Python 3.10+ avec la bibliothèque standard. [build.py](build.py) génère le plan Create et intègre [la même géométrie](src/plans.js) au [menu client](src/atelier_client.js) et au [contrôle serveur](src/chantier.js). Il faut reconstruire le paquet pour intégrer une modification du dossier `src`. Les tests restent hors du paquet.

```sh
python3 build.py
python3 build.py --mods /chemin/vers/instance/mods
node --test tests/*.cjs
```

La deuxième commande vérifie la taille, SHA-1 et SHA-512 de chaque JAR de l’index. Les tests Node couvrent les échanges, les tracés, les rotations, les prix, les refus, le double clic et la restauration du terrain si la pose échoue.

Pour vérifier en jeu, relève le stock hors récoltes, trace un mur de 10 × 3 en planches et annule le premier aperçu. Le solde doit rester identique. Valide ensuite le même mur et vérifie la baisse de 30 bois. Trace un second mur à travers le premier en commençant au sol. Le panneau doit indiquer que la place est occupée, sans toucher aux ressources.
