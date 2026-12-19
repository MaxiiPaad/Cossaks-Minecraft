# Cossaks Minecraft

**0.5.0 • Minecraft Java 1.20.1 • Forge 47.4.32 • Java 17**

[**Cossaks-Minecraft-0.5.0.zip**](https://github.com/MaxiiPaad/Cossaks-Minecraft/blob/main/Cossaks-Minecraft-0.5.0.zip?raw=true) · [Capture en jeu](docs/apercu.jpg) · [Démarrer une colonie](https://minecolonies.com/wiki/tutorials/getting-started/)

MineColonies gère les habitants, les métiers, les bâtiments et les livraisons. La caméra indépendante de Cossaks reprend la vue de dessus inclinée de Reign of Nether avec ses déplacements, son zoom et sa rotation. Le mod Reign of Nether a été retiré du profil. Tu peux te promener dans ta ville, ouvrir la carte et bâtir à côté de tes colons sans passer en Spectateur.

![La cabane de gauche est encore en aperçu. Le contour vert indique que son terrain est libre. La maison de droite est déjà bâtie.](docs/apercu.jpg)

*Essai en jeu dans une colonie de test. La cabane à gauche est un aperçu. Une fois la construction validée, il restera 94 planches et 69 pierres.*

## Installer sur PC

1. Connecte-toi au compte GitHub qui a accès au dépôt. Télécharge [Cossaks-Minecraft-0.5.0.zip](https://github.com/MaxiiPaad/Cossaks-Minecraft/blob/main/Cossaks-Minecraft-0.5.0.zip?raw=true) avec le bouton **Download raw file** si besoin. Le bouton vert **Code** télécharge les sources du dépôt.
2. Dans [CurseForge](https://www.curseforge.com/download/app), ouvre **Minecraft → Importer → Choisir le fichier .zip**. [Guide d’importation](https://support.curseforge.com/support/solutions/articles/9000197912-sharing-modpacks-custom-profiles). Dans Prism Launcher, utilise **Ajouter une instance → Importer**. Laisse l’archive intacte. Elle contient la caméra, les scripts et le manifeste qui permet au lanceur de télécharger les 13 mods externes.
3. Lance le nouveau profil en Java 17. Si ton PC a 16 Go de mémoire, commence avec 6 à 8 Go pour Minecraft. Crée **un nouveau monde solo en Survie**, idéalement dans une plaine proche d’une forêt.

**Si tu viens de la 0.2.0**, garde ton ancienne instance et sa sauvegarde. Les factions, les unités, les blocs et les stocks de Reign of Nether ne sont pas convertis en colonie. N’ouvre pas ton monde d’origine avec le nouveau profil. Les anciennes commandes d’achat et de changement de mode ont été retirées.

**Depuis la 0.3.0 ou la 0.4.0**, importe le nouveau profil séparément et copie ta sauvegarde dans son dossier `saves`. Conserve la sauvegarde d’origine. La liste des mods externes reste la même.

## Placer un bâtiment fonctionnel

[Voir le plan du bâtisseur en jeu](docs/plan05.jpg)

1. Tiens l’outil de construction de Structurize en main principale. Prends aussi le bloc de métier correspondant au bâtiment souhaité.
2. Appuie sur **F12** et clique sur **MineColonies**. Si les plans libres sont ouverts, ferme-les avec **F6**.
3. Clique sur le sol à 48 blocs maximum du personnage. Le clic droit annule le choix avant ouverture de l’outil.
4. Dans l’outil officiel, choisis le style et le bâtiment, ajuste le plan et confirme. Les conditions de placement, les blocs requis et les permissions de MineColonies s’appliquent toujours.
5. Pour lancer les travaux, sélectionne le bâtiment enregistré et utilise **Gérer** puis les options de construction. Le bâtisseur doit recevoir les matériaux demandés. Le tarif simplifié en bois et pierres reste réservé aux plans libres.

## Retrouver un habitant

[Voir la sélection du bâtisseur en jeu](docs/choix05.jpg)

Dans ta colonie, utilise **F12 → Habitants** puis les flèches. Si une fiche est déjà ouverte sur la carte, fais un clic droit pour la désélectionner. **Fiche** ouvre l’interface de l’habitant. **Rappeler** envoie un ordre de rappel vers son lieu de travail après un deuxième clic dans les quatre secondes. Cette action suppose un poste attribué et accessible. Le serveur décide du résultat. Le rappel ne donne pas d’ordre de déplacement libre.

## Gérer la colonie depuis le ciel

[Voir la sélection d’un entrepôt sur la carte de test](docs/gestion.jpg)

Une fois ta colonie fondée, reste dans son territoire et ouvre la carte avec **F12**. Ferme le chantier avec **F6** s’il est ouvert.

1. Clique sur le bâtiment dans la zone enregistrée par MineColonies ou sur **Mes bâtiments**. Les flèches permettent de parcourir la liste dans l’ordre des coordonnées. La caméra se rapproche du bâtiment dans la limite de sa portée, sans déplacer ton personnage.
2. Consulte le niveau, les coordonnées et l’état du chantier. Clique sur **Gérer** ou double-clique sur le bâtiment sélectionné pour passer à sa fenêtre MineColonies. Le clic droit désélectionne.
3. Ferme la fenêtre MineColonies puis utilise **F12** pour revenir à la carte. Si un bâtiment éloigné est indisponible, rapproche-toi à pied pour charger le secteur.

La deuxième barre, réservée au propriétaire, indique la population, la capacité, le nombre de bâtiments enregistrés et les matériaux des étagères chargées. Ces ressources sont déjà incluses dans les totaux de la première barre. Les données sont actualisées toutes les cinq secondes. Les bâtiments décoratifs libres ne figurent pas dans le registre. Les actions de gestion conservent les restrictions de MineColonies.

## Ta première partie

1. Ramasse du bois de chêne et des pierres. Pour tester la caméra, mets **10 planches de chêne** dans ton inventaire et place-toi à côté d’un terrain dégagé.
2. Appuie sur **F12** puis **F6**. Choisis **Mur**, le matériau **Planches** et la hauteur **1**. Clique sur le premier puis le dernier bloc d’une ligne de dix cases. Vérifie le coût et clique sur **Bâtir**. Un clic droit annule la sélection en cours.
3. Ferme la carte avec **F12**. Pour lancer MineColonies, fabrique et place le camp ou le bateau de ravitaillement. Récupère l’outil de construction et le bloc de l’hôtel de ville. Choisis l’emplacement de l’hôtel de ville avec l’outil, puis utilise son bloc pour fonder ta colonie.
4. Installe la cabane du bâtisseur, lance son ordre de construction et fournis les matériaux demandés. Développe ensuite l’entrepôt et la logistique des livreurs. La [documentation de MineColonies](https://minecolonies.com/wiki/tutorials/getting-started/) détaille cette progression.
5. Pour agrandir le village, pose des bâtiments fonctionnels avec l’outil de MineColonies. Utilise le menu aérien pour les remparts, les sols, les places et les constructions libres.

**Le joueur reste en Survie.** La partie continue et ton personnage peut subir des dégâts pendant que la carte est ouverte. Mets-toi à l’abri. La barre du haut indique sa vie.

## Commandes

| Action | Commande |
|---|---|
| Ouvrir ou fermer la carte | **F12** ou **Fn + F12** selon le clavier |
| Déplacer la caméra | Flèches ou ZQSD / WASD |
| Zoom | Molette |
| Faire pivoter la caméra | **C** et **E** |
| Revenir au personnage | Espace ou bouton **Centrer** |
| Ouvrir ou fermer le chantier | **F6** ou bouton **Plans libres** |
| Tourner le plan de 90° | **R** ou bouton **Pivoter** |
| Alterner entre modèle texturé et tracé au sol | **V** |
| Repartir du début | Clic droit ou **Annuler** |
| Vérifier les réserves à pied | **F7** ou `/village` |
| Poser des blocs à pied avec Effortless Building | Alt gauche |
| Défaire le dernier ouvrage intact | Ferme le chantier avec **F6**, clique sur **Défaire**, puis confirme dans les 5 secondes |

## Chantier aérien

Les modèles utilisent les textures chargées dans Minecraft. Le contour au sol passe de l’or au vert quand le serveur valide l’emplacement. Les blocs occupés sont repérés en rouge. Le panneau affiche le prix, les quantités manquantes ou le solde prévu. Tu peux ajuster la hauteur du sol de −2 à +2 avant de confirmer. Le tracé se cale sur le premier point. Les petits creux sont comblés avec des pierres facturées au prix affiché, jusqu’à deux blocs sous chaque appui. Le chantier ne creuse pas le terrain.

| Outil | Sélection |
|---|---|
| Bloc | Clique sur le support |
| Mur | Départ et arrivée, de 1 à 8 blocs de haut |
| Sol | Deux coins opposés |
| Enclos | Deux coins opposés, de 1 à 8 blocs de haut |
| Tour | Centre et bord, rayon de 1 à 12 blocs |
| Plans | Choisis une famille, utilise les flèches puis clique à l’emplacement du centre |

Les 20 plans comprennent les entrées, fortifications, habitations et bâtiments de marché. Chaque modèle a une miniature. Après chaque pose, l’outil et sa rotation restent sélectionnés. Les constructions libres se placent instantanément. Une maison dessinée par ce menu reste décorative et ne fournit aucun logement à MineColonies. Les ordres des bâtisseurs et des autres citoyens se donnent avec les interfaces de MineColonies.

## Comment sont payés les blocs

Le chantier prélève **des planches de chêne** (`minecraft:oak_planks`) et **des pierres** (`minecraft:cobblestone`). Il les transforme selon les tarifs du pack. Le coût inclut les soubassements et les détails du plan. Seules les piles ordinaires sans données spéciales sont utilisées.

- Avant la fondation ou en terrain libre, le chantier utilise les 36 cases principales du joueur.
- Quand le propriétaire se trouve dans sa colonie, le chantier utilise en priorité les étagères chargées des entrepôts terminés. Il prend le complément dans l’inventaire. Les matériaux ne sont pas réservés et peuvent être utilisés par les livreurs entre l’aperçu et le clic. Le serveur vérifie le stock une seconde fois.
- Le chantier n’utilise ni les conteneurs ordinaires ni les réserves des autres colonies. Il refuse les zones de bâtiments MineColonies et les emplacements occupés. Le mode Créatif dispense du paiement.
- Le bouton **Défaire** vise uniquement le dernier chantier de la session, tant qu’il est intact et à portée. Le retour des matériaux payés se fait dans les cases vides de ton inventaire, y compris si l’entrepôt a fourni les matériaux. Il n’y a aucun retour pour une pose gratuite.

| Matériau libre | Prix par bloc |
|---|---|
| Planches de chêne ou de sapin | 1 planche de chêne |
| Bûche de chêne | 4 planches de chêne |
| Pierre taillée, pavé ou enduit | 1 pierre |
| Briques ou verre | 2 pierres |

**Limites** — 384 blocs par ordre, 32 × 32 au sol, dans le monde principal et à 48 blocs maximum du personnage. Le rayon d’action est distinct de la portée de la caméra. Le profil cible le solo. Les serveurs publics, les protections de terrain tierces et les shaders externes n’ont pas été validés.

## Create et compatibilité

Create, Steam ’n’ Rails, Big Cannons et Effortless Building restent intégrés. Le plan Create `porte_du_bourg.nbt` est disponible à la table à plans. Le canon à schémas utilise ses propres coffres et les matériaux correspondant à son plan. Le chantier aérien lit l’entrepôt de MineColonies et ton inventaire. Les machines Create restent pilotées au sol.

Le paquet utilise [MineColonies 1.1.1318](https://www.curseforge.com/minecraft/mc-mods/minecolonies/files/9624306), Structurize, BlockUI, Domum Ornamentum et Multi-Piston. Les 13 fichiers externes et leurs empreintes sont dans [mods.lock.json](mods.lock.json). Seul le JAR de la caméra développée pour ce dépôt est fourni dans l’archive.

## Reconstruire et vérifier

Utilise le JDK 17, Python 3.10+ et les bibliothèques d’une installation complète du client Forge 47.4.32. La caméra cible les noms SRG du client installé. La compilation utilise uniquement la bibliothèque standard de Python et le compilateur Java. Le paramètre `--mods` est facultatif. Il compare les tailles et les empreintes SHA-512 des treize fichiers téléchargés à celles du dépôt.

```sh
python3 build.py --libraries /chemin/vers/libraries --mods /chemin/vers/mods
node --test tests/*.cjs
```

[Caméra et rendu](camera/src/fr/cossaks/vue) · [Géométrie et tarifs](src/plans.js) · [États orientés](src/etats.js) · [Interface](src/atelier_client.js) · [Réserves](overrides/kubejs/server_scripts/village.js) · [Validation serveur](src/chantier.js)

[Profil 0.4.0](Cossaks-Minecraft-0.4.0.zip) · [Profil 0.3.0](Cossaks-Minecraft-0.3.0.zip)

Versions précédentes pour les parties Reign of Nether — [0.2.0](Cossaks-Minecraft-0.2.0.mrpack) et [0.1.0](Cossaks-Minecraft-0.1.0.mrpack).
