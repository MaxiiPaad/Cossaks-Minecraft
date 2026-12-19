const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const code=fs.readFileSync(__dirname+'/../src/atelier_client.js','utf8')
function carte(){
  let ouvert=[], liste=[5,2].map(n=>({getId:()=>n,getName:()=>'A'+n,getPosition:()=>null,getJobComponent:()=>null}))
  let colonie={getID:()=>1,getCitizens:()=>({values:()=>({toArray:()=>liste})}),getCitizen:id=>liste.find(v=>v.getId()===id)}
  let pos={x:1,y:64,z:2}
  let api={Carte:{active:()=>({cadrer(){}}),curseur:()=>pos},
    IColonyManager:{getInstance:()=>({getColonyView:()=>colonie})},
    WindowExtendedBuildTool:class{constructor(p){this.p=p} open(){ouvert.push(this.p)}},
    MainWindowCitizen:class{constructor(v){this.id=v.getId()} open(){ouvert.push(this.id)}}}
  let player={mainHandItem:{id:'structurize:sceptergold'},blockPosition:()=>({distSqr:()=>1})}
  let level={hasChunkAt:()=>true,getBlock:(x,y,z)=>({id:'minecraft:stone',pos:{x,y,z}})}
  let env={Java:{loadClass:s=>api[s.split('.').pop()]},Client:{player,level},ClientEvents:{loggedOut(){}},NetworkEvents:{dataReceived(){}},global:{}}
  vm.runInNewContext(code+'\na.stock={id:1};function etat(){return {placement,mode:a.modele}}',env)
  return {env,player,level,ouvert,liste}
}
test('La pose passe le bloc au-dessus du terrain à Structurize et respecte la portée',()=>{
  let {env,player,level,ouvert}=carte()
  env.agir('colonie')
  assert.equal(env.etat().placement,true)
  env.viserPlan()
  assert.deepEqual(ouvert,[{x:1,y:65,z:2}])
  level.hasChunkAt=()=>false
  env.viserPlan()
  level.hasChunkAt=()=>true
  player.blockPosition=()=>({distSqr:()=>2401})
  env.viserPlan()
  assert.equal(ouvert.length,1)
})
test('Outil obligatoire, annulation et flèches des plans libres',()=>{
  let {env,player}=carte()
  player.mainHandItem.id='minecraft:air'
  env.agir('colonie')
  assert.equal(env.etat().placement,false)
  player.mainHandItem.id='structurize:sceptergold'
  env.agir('colonie')
  env.agir('ouvrir')
  assert.equal(env.etat().placement,false)
  env.agir('suivant')
  assert.equal(env.etat().mode,12)
})
test('Navigation des habitants par identifiant, fiche et départ de la colonie',()=>{
  let {env,liste,ouvert}=carte()
  env.agir('apresColon')
  env.agir('fiche')
  env.agir('avantColon')
  env.agir('fiche')
  liste.length=0
  env.agir('fiche')
  assert.deepEqual(ouvert,[2,5])
})
test('Le rappel exige un lieu de travail et une double confirmation',()=>{
  let {env,liste}=carte(), departs=[]
  let col=env.colonieVue()
  col.getClientBuildingManager=()=>({getBuilding:()=>({})})
  env.Java.loadClass=k=>k.endsWith('Network')?{getNetwork:()=>({sendToServer:m=>departs.push(m.id)})}:class{constructor(b,id){this.id=id}}
  let v=liste[1]
  v.getWorkBuilding=()=>null
  env.agir('apresColon')
  env.agir('rappel')
  v.getWorkBuilding=()=>({x:1})
  env.agir('rappel')
  assert.deepEqual(departs,[])
  env.agir('rappel')
  assert.deepEqual(departs,[2])
})
