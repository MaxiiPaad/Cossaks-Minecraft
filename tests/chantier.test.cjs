const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const source = nom => fs.readFileSync(path.join(__dirname, '../src/' + nom + '.js'), 'utf8')
const plans = source('plans')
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
        Array.from(precedent.blocs, ([x,y,z,m,d]) => (d==null?[-z,y,x,m]:[-z,y,x,m,(d+1)%4]).join(',')).sort())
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
  assert.equal(tracer([2,0,1,0,0,0,64,0,24,15]), null)
  assert.equal(tracer([4,0,1,0,0,0,64,0,0,13]), null)
})

test('Soubassement facturé à 1 ou 2 blocs et signalement des trous plus profonds',()=>{
  const adapter=vm.runInNewContext(plans+'\nasseoir')
  for(let d=0;d<4;d++){
    const plan=adapter(tracer(mur),64,(_,y)=> y===63-d?'minecraft:stone':'minecraft:air')
    assert.equal(plan.fondations,Math.min(d,2)*10)
    assert.equal(plan.minerai,plan.fondations)
    assert.equal(Object.keys(plan.defauts).length,d===3?10:0)
  }
  assert.equal(adapter(tracer([2,0,2,0,0,0,64,0,23,15]),64,(_,y)=>y===62?'minecraft:stone':'minecraft:air'),null)
})

test('Un toit en escalier, deux moitiés de porte et une lanterne dans la maison',()=>{
  const plan=tracer([5,0,3,11,0,0,64,0,0,0])
  assert.deepEqual([plan.blocs.length,plan.bois,plan.minerai],[176,119,207])
  for(const id of [8,13,14,15,16])assert.ok(plan.blocs.some(b=>b[3]===id))
  const bas=plan.blocs.find(b=>b[3]===13)
  assert.ok(plan.blocs.some(b=>b[3]===14 && b[0]===bas[0] && b[2]===bas[2] && b[1]===bas[1]+1))
})

test('Le menu exige deux points, un devis valide, puis un seul clic de confirmation',()=>{
  let messages=[],recus={},curseur={x:0,y:63,z:0}
  const classes={Carte:{curseur:()=>curseur},Maquette:class {ajouter(){}}}
  const env={
    Java:{loadClass: k=>classes[k.split('.').pop()]},
    Client:{level:{getBlock:(x,y)=>({id:y===63?'minecraft:stone':'minecraft:air'})},
            player:{sendData: (_,message)=>messages.push(message)}},
    etatBloc:()=>0,global:{},ClientEvents:{loggedOut(){}},
    NetworkEvents:{dataReceived:(k,fn)=>{recus[k]=fn}}
  }
  vm.runInNewContext(plans+'\n'+client,env)
  env.agir('ouvrir')
  env.agir('m1')
  env.agir('moins')
  env.choisirPoint()
  assert.equal(messages.length,0)
  curseur.x=9
  env.choisirPoint()
  env.agir('ok')
  assert.equal(messages.length,1)
  assert.equal(messages[0].devis,'20,0,20')
  assert.equal(messages[0].valider,false)
  const retour=(c,message='')=>recus.cossaks_resultat({data:{
    getString:k=>({code:c,message,devis:'20,0,20'}[k]), getBoolean:()=>false
  }})
  retour('autre tracé')
  env.agir('ok')
  assert.equal(messages.length,1)
  retour(messages[0].code,'Sol modifié')
  env.agir('ok')
  assert.equal(messages[1].valider,false)
  retour(messages[0].code)
  env.agir('ok')
  env.agir('ok')
  assert.equal(messages.length,3)
  assert.equal(messages[2].valider,true)
})
