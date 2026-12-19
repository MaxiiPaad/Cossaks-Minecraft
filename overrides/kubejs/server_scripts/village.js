// Forge 1.20.1 · Reign of Nether 1.5.2 · KubeJS 2001.6.5
// Toute opération porte sur le joueur qui lance la commande, côté serveur.
const JoueursRTS = Java.loadClass('com.solegendary.reignofnether.player.PlayerServerEvents')
const BatimentsRTS = Java.loadClass('com.solegendary.reignofnether.building.BuildingServerEvents')
const StocksRTS = Java.loadClass('com.solegendary.reignofnether.resources.ResourcesServerEvents')
const MouvementRTS = Java.loadClass('com.solegendary.reignofnether.resources.Resources')
const ModeVillage = Java.loadClass('net.minecraft.world.level.GameType')
const marqueChantier = 'cossaks_chantier_v1'

// Prix par objet en points RTS. Ordre des montants : vivres, bois, minerai.
const fournitures = {
  bois:   ['minecraft:oak_planks',   'Planches', [0, 1, 0]],
  buche:  ['minecraft:oak_log',      'Bûches',   [0, 4, 0]],
  pierre: ['minecraft:stone_bricks', 'Pierres taillées', [0, 0, 1]],
  fer:    ['minecraft:iron_ingot',   'Lingots',  [0, 0, 8]],
  pain:   ['minecraft:bread',        'Pains',    [4, 0, 0]],
  poudre: ['minecraft:gunpowder',    'Poudre',   [0, 0, 4]]
}
const ateliers = {
  porte: {
    nom: 'Matériaux de la porte', prix: [0, 16, 48],
    lots: [['minecraft:oak_planks', 16], ['minecraft:stone_bricks', 48]]
  },
  plans: {
    nom: 'Plans', prix: [0, 32, 24],
    lots: [['create:schematicannon', 1], ['create:schematic_table', 1],
      ['create:schematic_and_quill', 1], ['create:empty_schematic', 1],
      ['minecraft:gunpowder', 4], ['minecraft:chest', 1]]
  },
  scierie: {
    nom: 'Scierie', prix: [0, 48, 32],
    lots: [['create:mechanical_saw', 1], ['create:hand_crank', 1],
      ['create:water_wheel', 1], ['create:shaft', 6], ['create:cogwheel', 4],
      ['create:wrench', 1], ['minecraft:water_bucket', 1], ['minecraft:barrel', 2]]
  }
}

function compteVillage(p) {
  let nom = String(p.username)
  if (!JoueursRTS.isRTSPlayer(nom)) return null
  let liste = StocksRTS.resourcesList
  for (let i = 0; i < liste.size(); i++) {
    let compte = liste.get(i)
    if (String(compte.ownerName) === nom) return compte
  }
  return null
}

function modifierStock(compte, prix, facteur) {
  StocksRTS.addSubtractResources(new MouvementRTS(compte.ownerName,
    prix[0] * facteur, prix[1] * facteur, prix[2] * facteur))
}

function refus(p, message) {
  p.tell(Text.of(message).red())
  return 0
}

function bouton(texte, action, aide) {
  return Text.of('[' + texte + '] ').aqua().clickRunCommand(action ? '/village ' + action : '/village').hover(Text.of(aide))
}

function menuVillage(p, compte) {
  p.tell(Text.of('VILLAGE   •   ' + p.username).gold().bold())
  if (compte) {
    p.tell('Bois ' + compte.wood + '   |   Minerai ' + compte.ore + '   |   Vivres ' + compte.food)
    p.tell(Text.of('Vue aérienne • F6 pour construire près de ton village.').gray())
  } else {
    if (!p.isSpectator() && p.server.isSingleplayerOwner(p.gameProfile)) {
      p.tell(bouton('Prendre le commandement', 'carte', 'Passe en spectateur dans ton monde solo.'))
    }
    p.tell('En Spectateur, appuie sur F12 et place tes ouvriers.')
  }
  if (p.persistentData.getBoolean(marqueChantier)) {
    p.tell(bouton('Retour à la carte', 'carte', 'Repasse en spectateur, puis appuie sur F12.'))
  } else if (compte) {
    p.tell(bouton('Ouvrir le chantier', 'chantier', 'Hors caméra, près de ton bâtiment terminé.'))
  }
  if (!compte || !p.persistentData.getBoolean(marqueChantier)) return 1
  let ligne = Text.of('')
  Object.keys(fournitures).forEach((cle, i) => {
    let f = fournitures[cle]
    let n = 16 / (f[2][0] + f[2][1] + f[2][2])
    let monnaie = f[2][0] ? 'vivres' : f[2][1] ? 'bois' : 'minerai'
    ligne.append(bouton(f[1] + ' ×' + n, 'prendre ' + cle + ' ' + n, 'Coût : 16 ' + monnaie))
    if (i % 3 === 2) {
      p.tell(ligne)
      ligne = Text.of('')
    }
  })
  p.tell(Text.of('').append(bouton('Plans', 'plans', '32 bois, 24 minerai • Canon, table, plume, plan, poudre, coffre'))
    .append(bouton('Porte', 'porte', '16 bois, 48 minerai • Matériaux pour porte_du_bourg.nbt'))
    .append(bouton('Scierie', 'scierie', '48 bois, 32 minerai • Scie, roue, outils et tonneaux'))
    .append(bouton('Verser la pile', 'verser', 'Transfère les matériaux de ta main au village à demi-valeur.')))
  p.tell(Text.of('Quantité au choix • /village prendre bois 32').gray())
  return 1
}

function procheVillage(p, pos) {
  if (String(p.level.dimension) !== 'minecraft:overworld') return false
  let liste = BatimentsRTS.getBuildings()
  for (let i = 0; i < liste.size(); i++) {
    let b = liste.get(i)
    if (b.isBuilt && String(b.ownerName) === String(p.username) && b.centrePos.distSqr(pos || p.blockPosition()) <= 48 * 48) return true
  }
  return false
}

function chantier(p) {
  if (JoueursRTS.orthoviewPlayers.contains(p)) return refus(p, 'Quitte la caméra avec F12.')
  if (!p.isSpectator()) return refus(p, 'Repasse en Spectateur avec /village carte avant le chantier.')
  if (String(p.level.dimension) !== 'minecraft:overworld') return refus(p, 'Retourne dans le monde principal.')
  // Cherche sous les pieds, jamais dans un mur ou au-dessus du vide.
  let x = Math.floor(p.x), z = Math.floor(p.z)
  let sol = ['minecraft:grass_block','minecraft:dirt','minecraft:stone','minecraft:sand','minecraft:gravel',
    'minecraft:cobblestone','minecraft:stone_bricks','minecraft:oak_planks','minecraft:coarse_dirt','minecraft:andesite']
  for (let y = Math.floor(p.y); y >= Math.floor(p.y) - 56; y--) {
    let niveau = p.level
    if (niveau.getBlock(x, y, z).id !== 'minecraft:air' || niveau.getBlock(x, y + 1, z).id !== 'minecraft:air') continue
    let base = niveau.getBlock(x, y - 1, z)
    if (base.id === 'minecraft:air') continue
    if (sol.indexOf(String(base.id)) < 0) break
    if (!procheVillage(p, base.pos.above())) return refus(p, 'Approche-toi à moins de 48 blocs de ton bâtiment terminé.')
    p.teleportTo(x + 0.5, y, z + 0.5)
    if (!p.setGameMode(ModeVillage.SURVIVAL)) return refus(p, 'Changement de mode impossible.')
    p.persistentData.putBoolean(marqueChantier, true)
    p.tell(Text.of('Chantier ouvert. Maintiens Alt pour construire.').green())
    return menuVillage(p, compteVillage(p))
  }
  return refus(p, 'Place-toi juste au-dessus d’un sol plat et dégagé en terre, pierre ou sable.')
}

function carte(p) {
  // L’hôte solo peut démarrer sans activer les commandes de triche.
  if (!p.persistentData.getBoolean(marqueChantier) && !p.server.isSingleplayerOwner(p.gameProfile)) {
    return refus(p, 'Aucun chantier ouvert. Sur serveur, démarre en Spectateur.')
  }
  if (!p.isSpectator() && !p.setGameMode(ModeVillage.SPECTATOR)) return refus(p, 'Retour impossible.')
  p.persistentData.remove(marqueChantier)
  p.tell(Text.of('Appuie sur F12 pour reprendre le commandement.').gold())
  return 1
}

function acheter(p, compte, nom, lots, cout) {
  if (compte.food < cout[0] || compte.wood < cout[1] || compte.ore < cout[2]) {
    return refus(p, 'Stock insuffisant. Il faut ' + cout[1] + ' bois, ' + cout[2] + ' minerai et ' + cout[0] + ' vivres.')
  }
  let inventaire = p.inventory
  let libres = []
  for (let i = 0; i < 36 && libres.length < lots.length; i++) {
    if (inventaire.getItem(i).isEmpty()) libres.push(i)
  }
  if (libres.length < lots.length) {
    let places = lots.length === 1 ? 'une case vide' : lots.length + ' cases vides'
    return refus(p, 'Il faut ' + places + '. Aucun débit.')
  }
  let piles = lots.map(lot => Item.of(lot[0], lot[1]))
  if (piles.some(pile => pile.isEmpty() || pile.count > pile.maxStackSize)) return refus(p, 'Article indisponible.')
  modifierStock(compte, cout, -1)
  try {
    piles.forEach((pile, i) => inventaire.setItem(libres[i], pile))
    p.sendInventoryUpdate()
  } catch (erreur) {
    libres.forEach(i => inventaire.setItem(i, Item.of('minecraft:air')))
    modifierStock(compte, cout, 1)
    throw erreur
  }
  if (nom === ateliers.plans.nom) p.tell('Dans la table, charge porte_du_bourg sur le plan vierge. /village porte fournit les matériaux.')
  p.tell(Text.of(nom + ' • Livraison effectuée. ').green().append(bouton('Village', '', 'Afficher le stock')))
  return 1
}

function verser(p, compte) {
  let pile = p.mainHandItem
  let cle = Object.keys(fournitures).find(k => fournitures[k][0] === String(pile.id))
  if (!cle || pile.nbt != null) return refus(p, 'Tiens en main un matériau du menu sans nom ni données spéciales.')
  let tarifs = fournitures[cle][2]
  let gain = tarifs.map(v => Math.floor(v * pile.count / 2))
  if (gain[0] + gain[1] + gain[2] === 0) return refus(p, 'Il faut au moins deux blocs de ce type.')
  let nombre = (tarifs[1] === 1 || tarifs[2] === 1) ? pile.count - pile.count % 2 : pile.count
  if (Math.max(compte.food + gain[0], compte.wood + gain[1], compte.ore + gain[2]) > 2147483647) {
    return refus(p, 'Le stock du village est plein.')
  }
  modifierStock(compte, gain, 1)
  pile.shrink(nombre)
  p.sendInventoryUpdate()
  p.tell(Text.of('Village   +' + gain[1] + ' bois   +' + gain[2] + ' minerai   +' + gain[0] + ' vivres').green())
  return 1
}

function actionVillage(p, action, cle, nombre) {
  if (action === 'carte') return carte(p)
  let compte = compteVillage(p)
  if (action === 'menu') return menuVillage(p, compte)
  if (!compte) return refus(p, 'Commence une partie RTS avec F12 et place tes ouvriers.')
  if (action === 'chantier') return chantier(p)
  if (!p.persistentData.getBoolean(marqueChantier) || p.isSpectator() || p.isCreative()) {
    return refus(p, 'Ouvre d’abord le chantier avec /village chantier.')
  }
  if (!procheVillage(p)) return refus(p, 'Reviens près de ton bâtiment pour échanger.')
  if (action === 'verser') return verser(p, compte)
  if (action === 'prendre') {
    if (nombre < 1 || nombre > 64) return refus(p, 'Choisis entre 1 et 64 objets.')
    let f = fournitures[cle]
    return acheter(p, compte, f[1] + ' ×' + nombre, [[f[0], nombre]], f[2].map(n => n * nombre))
  }
  let kit = ateliers[action]
  return acheter(p, compte, kit.nom, kit.lots, kit.prix)
}

ServerEvents.commandRegistry(event => {
  let c = event.commands
  let entier = event.arguments.INTEGER
  let racine = c.literal('village').executes(ctx => actionVillage(ctx.source.getPlayerOrException(), 'menu'))
  let actions = ['chantier', 'carte', 'verser'].concat(Object.keys(ateliers))
  actions.forEach(action => {
    racine.then(c.literal(action).executes(ctx => actionVillage(ctx.source.getPlayerOrException(), action)))
  })
  let prendre = c.literal('prendre')
  Object.keys(fournitures).forEach(cle => {
    prendre.then(c.literal(cle).then(c.argument('nombre', entier.create(event))
      .executes(ctx => actionVillage(ctx.source.getPlayerOrException(), 'prendre', cle, entier.getResult(ctx, 'nombre')))))
  })
  event.register(racine.then(prendre))
})

PlayerEvents.loggedIn(event => {
  event.player.tell(Text.of('Cossaks Minecraft  •  ').gold().append(bouton('Village', '', 'Afficher le menu du village'))
    .append(Text.of('F7 ou /village pour commencer.').gray()))
})
