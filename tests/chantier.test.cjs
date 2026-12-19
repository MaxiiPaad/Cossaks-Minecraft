const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const source = nom => fs.readFileSync(path.join(__dirname, '../src/' + nom + '.js'), 'utf8')
const plans = source('plans')
const chantier = source('chantier')
const client = source('atelier_client')
const tracer = vm.runInNewContext(plans + '\ntracerPlan')
const mur = [1, 0, 3, 0, 0, 0, 64, 0, 9, 0]
const porte = [5, 0, 3, 0, 0, 0, 64, 0, 0, 0]
const positions = plan => Array.from(plan.blocs, b => b.join(',')).sort()

test('Les 20 plans sont distincts et les quatre rotations conservent les prix et les blocs', () => {
  const motifs = new Set()
  for (let i = 0; i < 20; i++) {
    const demande = porte.slice()
    demande[3] = i
    let precedent = tracer(demande)
    motifs.add(positions(precedent).join('/'))
    for (let tour = 1; tour <= 4; tour++) {
      demande[4] = tour % 4
      const plan = tracer(demande)
      assert.ok(plan.blocs.length > 0 && plan.blocs.length <= 256)
      const cases = new Set(plan.blocs.map(b => b.slice(0, 3).join(',')))
      assert.equal(cases.size, plan.blocs.length)
      assert.equal(plan.bois, precedent.bois)
      assert.equal(plan.minerai, precedent.minerai)
      assert.deepEqual(positions(plan),
        Array.from(precedent.blocs, ([x,y,z,m]) => [-z,y,x,m].join(',')).sort())
      precedent = plan
    }
  }
  assert.equal(motifs.size, 20)
  const p = tracer(porte)
  assert.deepEqual([p.blocs.length, p.bois, p.minerai, p.haut], [64,16,48,5])
})

test('Un mur de dix sur trois coûte 30 bois, les coins et intersections ne sont comptés qu’une fois', () => {
  assert.equal(tracer(mur).bois, 30)
  const bloc = tracer([0,2,6,0,0,0,64,0,0,0])
  assert.equal(bloc.bois, 4)
  const sol = tracer([2,3,7,0,0,1,64,2,-2,-2])
  assert.equal(sol.minerai, 4*5*2)
  assert.equal(sol.haut, 1)
  const enclos = tracer([3,1,2,0,0,0,64,0,4,3])
  assert.equal(enclos.minerai, (5*2+2*2)*2)
  const tour = tracer([4,0,3,0,0,0,64,0,3,4])
  assert.equal(tour.bois, tour.colonnes.length*3)
  assert.equal(tour.colonnes.length, 28)
  assert.ok(tour.colonnes.every(([x,y,z]) => Math.abs(Math.hypot(x,z)-5) <= 0.5))
  assert.equal(tracer([1,0,8,0,0,-12,64,-4,19,26]).bois, 256)
})

test('Les sélections hors limites sont rejetées avant tout accès au monde', () => {
  for (const [i,v] of [[0,6],[1,-1],[2,9],[3,20],[4,4],[5,NaN],[6,-64],[7,Infinity],[8,32],[9,1.5]]) {
    const req = mur.slice()
    req[i] = v
    assert.equal(tracer(req), null)
  }
  assert.equal(tracer(mur.slice(1)), null)
  assert.equal(tracer([2,0,1,0,0,0,64,0,16,15]), null)
  assert.equal(tracer([4,0,1,0,0,0,64,0,0,13]), null)
})

function partie(options = {}) {
  const stock = { wood: 200, ore: 100, food: 20 }
  const valeurs = new Map()
  const air = 'minecraft:air'
  let n = 0, reception, reponse
  const niveau = {
    dimension: 'minecraft:overworld',
    hasChunkAt: () => !options.decharge,
    getWorldBorder: () => ({isWithinBounds: () => !options.bord}),
    mayInteract: () => !options.protege,
    getEntitiesWithin() {
      return { size: () => options.unite ? 1 : 0,
        get: () => ({ isLiving: () => true, isSpectator: () => false }) }
    },
    getBlock(x,y,z) {
      const cle = [x,y,z].join(',')
      return {
        pos: {x,y,z}, entity: null,
        get id() { return valeurs.get(cle) || (y === 63 ? 'minecraft:stone' : air) },
        get blockState() {return this.id},
        set(id) {
          valeurs.set(cle,id)
          if (++n === options.echec) throw Error('Échec de pose simulé')
        },
        setBlockState(avant) {valeurs.set(cle,avant)}
      }
    }
  }
  const p = {username:'Bleu',uuid:'1',level:niveau,isSpectator:()=>!options.survie,
    sendData: (_,message) => {reponse = message} }
  const api = {
    FogOfWarServerEvents: {isBlockVisibleFor: () => !options.brume},
    BuildingUtils: {isPosInsideAnyBuilding: () => !!options.batiment},
    AABB: class {}
  }
  const env = {
    console: {error(){}},
    Java: {loadClass: k => api[k.split('.').pop()]},
    NetworkEvents: {dataReceived: (_,fn) => {reception = fn}},
    JoueursRTS: {orthoviewPlayers:{contains: () => !options.cameraFermee}},
    procheVillage: (_,pos) => !options.loin || pos.x < 9,
    compteVillage: () => options.sansCompte ? null : stock,
    modifierStock(compte,prix,signe) {
      compte.food+=prix[0]*signe
      compte.wood+=prix[1]*signe
      compte.ore+=prix[2]*signe
    }
  }
  vm.runInNewContext(plans + '\n' + chantier, env)
  function paquet(req, valider) {
    reception({player:p,data:{getString:()=>req.join(','),getBoolean:()=>valider}})
    return reponse
  }
  return {stock, valeurs, paquet, ordre: (req, ok=true) => env.ordreAerien(p, req.join(','), ok)}
}

test('Aperçu gratuit, double vérification, débit unique sur le vrai nombre de blocs', () => {
  const {stock,valeurs,paquet,ordre} = partie()
  assert.equal(paquet(mur,false).message, '')
  assert.equal(stock.wood,200)
  assert.equal(valeurs.size,0)
  assert.equal(paquet(mur,true).message, '')
  assert.deepEqual(stock,{wood:170,ore:100,food:20})
  assert.equal(valeurs.size,30)
  assert.ok([...valeurs.values()].every(id=>id==='minecraft:oak_planks'))
  assert.match(ordre(mur),/occupé/)
  assert.equal(stock.wood,170)
})

test('Portail pivoté, le serveur débite les deux ressources et préserve les vivres', () => {
  const {stock,valeurs,ordre} = partie()
  const req = porte.slice()
  req[4] = 1
  assert.equal(ordre(req),'')
  assert.deepEqual(stock,{wood:184,ore:52,food:20})
  assert.equal(valeurs.size,64)
  assert.equal(valeurs.get('0,64,0'), undefined)
})

test('Stock ou terrain modifié entre l’aperçu et le clic, aucune livraison partielle', () => {
  const {stock,valeurs,ordre} = partie()
  assert.equal(ordre(mur,false),'')
  stock.wood = 29
  assert.match(ordre(mur),/insuffisant/)
  assert.equal(valeurs.size,0)
  stock.wood = 30
  valeurs.set('9,66,0','minecraft:chest')
  assert.match(ordre(mur),/occupé/)
  assert.equal(valeurs.size,1)
  assert.equal(valeurs.get('9,66,0'),'minecraft:chest')
  assert.equal(stock.wood,30)
})

test('La caméra, le village, les frontières, le relief, la brume et les unités sont contrôlés', () => {
  for (const option of ['survie','cameraFermee','sansCompte','loin','brume','protege','decharge','bord','unite','batiment']) {
    const {stock,valeurs,ordre} = partie({[option]:true})
    assert.notEqual(ordre(mur),'',option)
    assert.equal(stock.wood,200,option)
    assert.equal(valeurs.size,0,option)
  }
  const {stock,valeurs,ordre} = partie()
  valeurs.set('9,63,0','minecraft:water')
  assert.match(ordre(mur),/plat/)
  assert.match(ordre([...mur,0]),/invalide/)
  assert.match(ordre(['blocs',...mur.slice(1)]),/invalide/)
  assert.match(ordre([1,0,3,0,0,0,319,0,0,0]),/Hauteur/)
  assert.equal(stock.wood,200)
})

test('Un échec de pose restaure le terrain et le stock, y compris les plantes', () => {
  const {stock,valeurs,ordre} = partie({echec:16})
  valeurs.set('0,64,0','minecraft:grass')
  assert.match(ordre(mur),/restitué/)
  assert.equal(valeurs.get('0,64,0'),'minecraft:grass')
  valeurs.delete('0,64,0')
  assert.ok([...valeurs.values()].every(id=>id==='minecraft:air'))
  assert.deepEqual(stock,{wood:200,ore:100,food:20})
})

test('Le menu attend le second clic et l’accord du serveur, puis ignore le double clic', () => {
  const envois = []
  let retour
  const curseur = {x:0, y:63, z:0}
  const classes = {
    CursorClientEvents: {getPreselectedBlockPos: () => curseur},
    AABB: class {}
  }
  const env = {
    Java: {loadClass: k => classes[k.split('.').pop()]},
    Client: {
      level: { getBlock: () => ({ id:'minecraft:stone' }) },
      player: {sendData: (_,message) => envois.push(message)}
    },
    global: {},
    NetworkEvents: {dataReceived: (_,fn) => {retour = fn}}
  }
  vm.runInNewContext(plans + '\n' + client, env)
  env.agir('ouvrir')
  env.agir('moins')
  env.choisirPoint()
  assert.equal(envois.length,0)
  curseur.x = 9
  env.choisirPoint()
  env.agir('ok')
  assert.equal(envois.length,1)
  assert.equal(envois[0].code,'1,0,2,0,0,0,64,0,9,0')
  assert.equal(envois[0].valider,false)
  const recevoir = (code,pose=false,message='') => retour({data:{
    getString: k => k==='code'?code:message, getBoolean: () => pose
  }})
  recevoir('autre tracé')
  env.agir('ok')
  assert.equal(envois.length,1)
  recevoir(envois[0].code,false,'Emplacement occupé')
  env.agir('ok')
  assert.equal(envois[1].valider,false)
  recevoir(envois[0].code)
  env.agir('ok')
  env.agir('ok')
  assert.equal(envois.length,3)
  assert.equal(envois[2].valider,true)
  recevoir(envois[0].code,true)
  env.agir('ok')
  assert.equal(envois.length,3)
})
