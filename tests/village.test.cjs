// Tests hors jeu. L'adaptateur ci-dessous simule uniquement les appels de village.js.
const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const source = fs.readFileSync(path.join(__dirname, '../overrides/kubejs/server_scripts/village.js'), 'utf8')

function partie() {
  const moi = { ownerName: 'Bleu', wood: 200, food: 100, ore: 100 }
  const autre = { ...moi, ownerName: 'Rouge' }
  const liste = a => ({ size: () => a.length, get: i => a[i] })
  const batiment = { isBuilt: true, ownerName: 'Bleu', centrePos: { distSqr: pt => pt.d ** 2 } }
  const classes = {
    PlayerServerEvents: { isRTSPlayer: nom => nom === 'Bleu', orthoviewPlayers: { contains: () => false } },
    BuildingServerEvents: { getBuildings: () => liste([batiment]) },
    GameType: { SPECTATOR: 'carte', SURVIVAL: 'chantier' },
    Resources: class { constructor(ownerName, food, wood, ore) { Object.assign(this, { ownerName, food, wood, ore }) } },
    ResourcesServerEvents: {
      resourcesList: liste([autre, moi]),
      addSubtractResources(delta) {
        assert.equal(delta.ownerName, 'Bleu')
        for (const k of ['food', 'wood', 'ore']) moi[k] += delta[k]
      }
    }
  }
  const pile = (id = 'minecraft:air', count = 1) => ({
    id, count, maxStackSize: 64, isEmpty() { return this.id === 'minecraft:air' || !this.count },
    shrink(n) { this.count -= n }
  })
  const cases = Array.from({ length: 36 }, () => pile())
  const texte = new Proxy({}, { get: () => () => texte })
  const etat = new Map()
  const p = {
    username: 'Bleu', mode: 'carte', d: 10, x: 0, y: 80, z: 0,
    level: { dimension: 'minecraft:overworld', getBlock: (x, y) => ({
      id: y === 63 ? 'minecraft:stone' : 'minecraft:air', pos: { above: () => p.blockPosition() }
    }) },
    blockPosition: () => ({ d: p.d }), teleportTo: (x, y) => { p.y = y },
    isCreative: () => false, isSpectator: () => p.mode === 'carte',
    setGameMode: m => { p.mode = m; return true }, server: { isSingleplayerOwner: () => false },
    persistentData: { getBoolean: k => etat.get(k), putBoolean: (k, v) => etat.set(k, v), remove: k => etat.delete(k) },
    inventory: { getItem: i => cases[i], setItem: (i, obj) => { cases[i] = obj } },
    get mainHandItem() { return cases[0] }, sendInventoryUpdate() {}, tell() {}
  }
  const ctx = { Text: texte, Item: { of: pile }, Java: { loadClass: name => classes[name.split('.').pop()] },
    ServerEvents: { commandRegistry() {} }, PlayerEvents: { loggedIn() {} } }
  vm.runInNewContext(source, ctx)
  return { p, moi, cases, batiment, pile, jouer: (...args) => ctx.actionVillage(p, ...args) }
}

test('Le chantier exige un bâtiment à soi, terminé, à 48 blocs au plus', () => {
  const { p, jouer, batiment, moi } = partie()
  assert.equal(jouer('prendre', 'bois', 8), 0)
  batiment.isBuilt = false
  assert.equal(jouer('chantier'), 0)
  batiment.isBuilt = true
  batiment.ownerName = 'Rouge'
  assert.equal(jouer('chantier'), 0)
  batiment.ownerName = 'Bleu'
  p.d = 49
  assert.equal(jouer('chantier'), 0)
  p.d = 48
  assert.equal(jouer('chantier'), 1)
  assert.equal(p.y, 64)
  p.d = 49
  assert.equal(jouer('prendre', 'bois', 1), 0)
  assert.equal(moi.wood, 200)
  assert.equal(jouer('carte'), 1)
  assert.equal(p.mode, 'carte')
  assert.equal(jouer('carte'), 0)
})

test('Un achat et une reprise impaire ne doublent pas les blocs', () => {
  const { jouer, moi, cases } = partie()
  jouer('chantier')
  assert.equal(jouer('prendre', 'bois', 17), 1)
  assert.equal(moi.wood, 183)
  cases[0].nbt = { Custom: true }
  assert.equal(jouer('verser'), 0)
  cases[0].nbt = null
  assert.equal(jouer('verser'), 1)
  assert.equal(moi.wood, 191)
  assert.equal(cases[0].count, 1)
  assert.equal(jouer('verser'), 0)
})

test('Quantité invalide, stock insuffisant ou inventaire plein, aucun débit', () => {
  const { jouer, moi, cases, pile } = partie()
  jouer('chantier')
  for (const n of [-1, 0, 65]) assert.equal(jouer('prendre', 'pierre', n), 0)
  assert.equal(jouer('prendre', 'fer', 64), 0)
  cases.fill(pile('minecraft:stick'), 1)
  assert.equal(jouer('plans'), 0)
  assert.equal(cases[0].isEmpty(), true)
  cases[0] = pile('minecraft:stick')
  assert.equal(jouer('prendre', 'bois', 8), 0)
  assert.deepEqual([moi.wood, moi.ore], [200, 100])
})

test('Les deux kits pour la porte coûtent 48 bois et 72 minerai', () => {
  const { jouer, moi, cases } = partie()
  jouer('chantier')
  assert.equal(jouer('plans'), 1)
  assert.equal(jouer('porte'), 1)
  assert.deepEqual(cases.slice(6, 8).map(s => [s.id, s.count]),
    [['minecraft:oak_planks', 16], ['minecraft:stone_bricks', 48]])
  assert.deepEqual([moi.wood, moi.ore], [152, 28])
})

test('En cas d’erreur de livraison, le débit est annulé', () => {
  const { jouer, p, moi, cases } = partie()
  jouer('chantier')
  p.sendInventoryUpdate = () => { throw Error('simulation') }
  assert.throws(() => jouer('scierie'), /simulation/)
  assert.ok(cases.every(c => c.isEmpty()))
  assert.deepEqual([moi.wood, moi.ore], [200, 100])
})
