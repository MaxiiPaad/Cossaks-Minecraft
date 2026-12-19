# Cossaks Minecraft

**Prototype 0.1.0 · Minecraft Java 1.20.1 · Forge 47.4.32 · Java 17**

Dirige un village en vue aérienne. Descends ensuite sur le terrain pour dépenser le bois et le minerai des ouvriers, tracer une muraille ou monter une scierie. Les matériaux et les machines sont de vrais objets dans ton inventaire.

[**Télécharger Cossaks-Minecraft-0.1.0.mrpack**](https://github.com/MaxiiPaad/Cossaks-Minecraft/blob/main/Cossaks-Minecraft-0.1.0.mrpack?raw=true)

## Installer sur PC

1. Connecte-toi au compte GitHub qui a accès au dépôt. Télécharge le fichier `.mrpack` ci-dessus. Si GitHub affiche la page du fichier, clique sur **Download raw file**.
2. Dans [Prism Launcher](https://prismlauncher.org/), choisis **Ajouter une instance → Importer** et sélectionne le fichier tel quel. Tu peux aussi l’importer dans [Modrinth App](https://modrinth.com/app). Les neuf mods se téléchargent automatiquement.
3. Sélectionne Java 17 si nécessaire. Sur un PC doté de 16 Go de mémoire, commence avec 6 Go alloués au jeu. Lance l’instance puis crée **un nouveau monde solo en Survie**. Privilégie une plaine proche d’une forêt. Garde tes sauvegardes habituelles séparées.

## Première partie

1. Ouvre le chat avec **T**. Tape `/village carte` pour passer en Spectateur, puis appuie sur **F12**. Sur un portable, essaie **Fn + F12** si besoin.
2. Dans Reign of Nether, choisis les **Villageois**. Place tes ouvriers, fais-leur construire un premier bâtiment, puis récolter du bois et du minerai. Attends que la construction soit terminée.
3. Appuie à nouveau sur **F12**. Déplace-toi en Spectateur au-dessus d'un sol dégagé dans les 48 blocs autour du centre du bâtiment. Tape `/village chantier` pour passer en Survie.
4. Tape `/village prendre bois 16`, prends les planches en main, maintiens **Alt gauche**, puis choisis **Mur** ou **Ligne**. Fais un clic droit au départ et un autre à l’arrivée. Pour essayer une tour, sélectionne **Cylindre**.
5. Pour reprendre le commandement, tape `/village carte` puis **F12**. Si tu veux retourner au chantier, ferme la caméra avec **F12** avant de descendre.

**Astuce** — Tape `/village` puis rouvre le chat avec **T** pour cliquer sur les boutons bleus. Survole un bouton pour lire son prix. En cas de refus, vérifie le propriétaire du bâtiment et libère une case par pile dans ton inventaire.

## Construire la porte du bourg

Le plan fourni mesure **7 blocs de large, 5 de haut et 3 de profondeur**. Prévois un terrain plat, 8 cases vides, 48 bois et 72 minerai.

1. En mode chantier, commande `/village plans` puis `/village porte`.
2. Pose la table à plans de Create. Insère le plan vierge, sélectionne `porte_du_bourg.nbt` et lance l’écriture du plan.
3. Prends le plan rempli, positionne l’aperçu sur le terrain et valide l’emplacement.
4. Pose le canon à schémas **hors du volume** de la porte, à quelques blocs de celle-ci. Pose un coffre contre le canon. Mets-y les **16 planches de chêne et 48 pierres taillées**.
5. Insère le plan positionné et de la poudre à canon dans le canon. Choisis un réglage qui préserve les blocs existants et lance la construction. Garde cette zone chargée.

Pour réutiliser ta propre création, sélectionne ses deux coins avec le **plan et la plume** de Create. Enregistre-la sous un nouveau nom, puis écris ce plan à la table. Le canon consomme les blocs exacts demandés par la construction.

## Économie et commandes

Le stock correspond aux compteurs du joueur dans Reign of Nether. Un retrait débite immédiatement ces compteurs. Les outils de construction prennent ensuite les blocs de l’inventaire et le canon utilise le coffre adjacent. Les coffres ordinaires restent indépendants. Les opérations commerciales exigent un chantier ouvert dans le monde principal, à proximité d’un bâtiment terminé qui t’appartient.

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

Les quantités de `prendre` vont de 1 à 64. La reprise accepte les six matériaux du menu sans données spéciales. Pour les planches et les pierres, une unité impaire reste en main. Les prix de cette première version sont ajustables dans [village.js](overrides/kubejs/server_scripts/village.js).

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

- Les bâtiments RTS gardent leurs propres règles. Tes constructions libres restent des ouvrages Minecraft. Une caserne dessinée à la main ne recrute pas de troupes. Les ouvriers prennent en charge les bâtiments RTS, le canon reproduit les plans personnels.
- Le passage entre les deux vues est manuel. Le mode Spectateur permet de voler librement. Privilégie le solo et les parties entre amis de confiance. La gestion des permissions, les protections de terrain et l’équilibrage compétitif demandent des essais séparés.
- Les machines, trains et pièces d’artillerie se pilotent avec les outils de Create. Les ordres RTS ne les commandent pas.
- JEI a été retiré car son panneau masquait une partie de la vue stratégique. Maintiens **W** sur les objets Create compatibles avec Ponder pour consulter les animations explicatives, selon tes touches.
- Sur serveur, le démarrage doit être configuré en Spectateur. La commande initiale depuis la Survie est réservée à l’hôte solo. Aucun serveur public n’est fourni.

## Reconstruire et vérifier

Utilise Python 3.10+ avec la bibliothèque standard. Le plan est généré dans [build.py](build.py). Le paquet contient l’index, le réglage de portée d’Effortless Building, le script du village et le plan. Les scripts de test restent hors du paquet.

```sh
python3 build.py
python3 build.py --mods /chemin/vers/instance/mods
node --test tests/village.test.cjs
```

La deuxième commande vérifie la taille, SHA-1 et SHA-512 de chaque JAR présent dans l’index. Les cinq tests Node simulent les interfaces des mods et couvrent les conditions d’accès, les transferts, les refus et l’annulation d’une livraison échouée.

Pour un contrôle en jeu, relève le bois, retire 16 planches puis verse-les. Le solde doit diminuer de 8 bois au total, hors récoltes des ouvriers. Recommence avec un inventaire plein et vérifie que le stock ne change pas.
