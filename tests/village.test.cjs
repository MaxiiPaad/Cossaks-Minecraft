// Adaptateurs minimaux de l'inventaire Forge, des étagères MineColonies et du terrain.
const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const path=require('node:path')
const source=['src/plans.js','overrides/kubejs/server_scripts/village.js','src/chantier.js']
  .map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n')
const bois='minecraft:oak_planks', pierre='minecraft:cobblestone', air='minecraft:air'
const mur=[1,0,3,0,0,0,64,0,9,0]
const porte=[5,0,3,0,0,0,64,0,0,0]
function liste(tableau){return {size:()=>tableau.length,get:i=>tableau[i],toArray:()=>tableau}}
function pile(id=air,count=0,nbt=null){
  return {id,count,nbt,isEmpty(){return this.count===0},copy(){return pile(id,this.count,nbt)},
    shrink(n){this.count-=n}}
}
function partie(options={}){
  const pos={x:-9,y:64,z:-9}, cases=new Map()
  const main=[pile(bois,55),pile(pierre,64)]
  const rayon=[pile(bois,14),pile(pierre,29),pile(bois,5,{nom:'Spécial'})]
  const compte=(s,id)=>s.reduce((n,p)=>p&&p.id===id&&!p.nbt?n+p.count:n,0)
  const solde=()=>[compte(main,bois),compte(main,pierre),compte(rayon,bois),compte(rayon,pierre)]
  class Etagere {
    getInventory(){return {getSlots:()=>rayon.length,getStackInSlot:i=>rayon[i],setStackInSlot:(i,t)=>rayon[i]=t}}
  }
  const rack=new Etagere()
  const batiment={isBuilt:()=>!options.inacheve,getContainers:()=>liste([pos,pos]),
    isInBuilding:p=>options.batiment && p.x===9}
  const gestion={getWareHouses:()=>liste([batiment]),getBuildings:()=>({values:()=>liste([batiment])})}
  const colonie={getPermissions:()=>({getOwner:()=>options.autre?'rouge':'bleu'}),getID:()=>1,
    getName:()=>'Rive', getServerBuildingManager:()=>gestion}
  const intrus={getPermissions:()=>({getOwner:()=>'rouge'})}
  const cm={getColonyByPosFromWorld:(l,p)=>{
    if(options.frontiere&&p.x>=16)return intrus
    return options.camp?null:colonie
  }}
  const api={IColonyManager:{getInstance:()=>cm},AbstractTileEntityRack:Etagere,AABB:class{}}
  let n=0
  const niveau={
    dimension:'minecraft:overworld',
    getWorldBorder:()=>({isWithinBounds:()=>!options.bord}),
    hasChunkAt:p=>!(options.decharge&&p.x===9) && !(options.eloigne&&p.x===pos.x),
    mayInteract:()=>!options.protege,
    getEntitiesWithin:()=>liste(options.unite?[{isLiving:()=>true,isSpectator:()=>false}]:[]),
    getBlock(x,y,z) {
      const cle=[x,y,z].join(',')
      return {pos:{x,y,z},entity:x===pos.x && z===pos.z?rack:null,
        get id(){return cases.get(cle)||(y===63?'minecraft:stone':air)},
        get blockState(){return this.id},
        setBlockState(valeur,flags){
          assert.equal(flags,18)
          cases.set(cle,valeur)
          if(++n===options.echec)throw Error('Pose interrompue')
        }}
    }
  }
  const p={level:niveau,uuid:'bleu',blockPosition:()=>({x:0,y:64,z:0,distSqr:b=>b.x*b.x+b.z*b.z+(b.y-64)**2}),
    isCreative:()=>!!options.creatif,isSpectator:()=>!!options.spectateur,isAlive:()=>true,
    mayBuild:()=>!options.aventure,sendInventoryUpdate(){},
    inventory:{getItem:i=>main[i]||pile(), setItem:(i,t)=>main[i]=t}}
  const env={console:{error(){}},Java:{loadClass: k=>api[k.split('.').pop()]}, Item:{of:pile},
    NetworkEvents:{dataReceived(){}},PlayerEvents:{loggedIn(){},loggedOut(){}},ServerEvents:{commandRegistry(){}}}
  vm.runInNewContext(source+'\nfunction etatBloc(b){return matieres[b[3]].id}\nfunction dernier(){return dernierOuvrage.bleu?.id}',env)
  function ordre(req=mur,confirmer=true,devis='30,0,30'){
    return env.ordreAerien(p,req.join(','),confirmer,devis)
  }
  return {solde,main,rayon,cases,ordre,stock:()=>env.stockVillage(p),dernier:env.dernier,
    defaire:(id=env.dernier())=>env.demonter(p,id)}
}
test('L’aperçu est gratuit, les étagères sont débitées une seule fois avant le sac',()=>{
  let t=partie()
  assert.equal(t.stock().racks,1)
  assert.equal(t.ordre(mur,false),'')
  assert.deepEqual(t.solde(),[55,64,14,29])
  assert.equal(t.cases.size,0)
  assert.equal(t.ordre(),'')
  assert.deepEqual(t.solde(),[39,64,0,29])
  assert.equal(t.rayon[2].count,5)
  assert.equal(t.cases.size,30)
  assert.match(t.ordre(),/occupé/)
  assert.deepEqual(t.solde(),[39,64,0,29])
})
test('Campement, entrepôt inachevé ou déchargé, seuls les objets du sac sont disponibles',()=>{
  for(const opt of ['camp','inacheve','eloigne']){
    const t=partie({[opt]:true})
    assert.equal(t.stock().racks,0)
    assert.equal(t.ordre(),'')
    assert.deepEqual(t.solde(),[25,64,14,29])
  }
})
test('La porte débite les deux types de matériaux avec deux origines',()=>{
  const t=partie()
  assert.equal(t.ordre(porte,true,'16,48,64'),'')
  assert.deepEqual(t.solde(),[53,45,0,0])
  assert.equal(t.cases.size,64)
  assert.equal(t.cases.get('0,64,0'),undefined)
})
test('Permissions, distance, frontière, huttes, unités et secteurs non chargés sont contrôlés',()=>{
  for(const opt of ['autre','decharge','unite','protege','aventure','spectateur','bord','batiment']){
    const t=partie({[opt]:true})
    assert.ok(t.ordre(),opt)
    assert.deepEqual(t.solde(),[55,64,14,29])
    assert.equal(t.cases.size,0)
  }
  const t=partie({frontiere:true})
  assert.match(t.ordre([1,0,3,0,0,10,64,0,19,0]),/autre colonie/)
  assert.match(t.ordre([1,0,3,0,0,48,64,0,57,0]),/48 blocs|autre colonie/)
  assert.equal(partie({autre:true}).stock().racks,0)
  assert.match(partie().ordre([1,0,3,0,0,48,64,0,57,0]),/48 blocs/)
})
test('Une modification du terrain, du solde ou du devis bloque la pose sans débit',()=>{
  let t=partie()
  assert.equal(t.ordre(mur,false),'')
  t.main[0].count=3
  assert.match(t.ordre(),/insuffisants/)
  t.main[0].count=55
  t.cases.set('9,66,0','minecraft:chest')
  assert.match(t.ordre(),/occupé/)
  assert.match(t.ordre(mur,true,'1,0,30'),/modifié/)
  assert.match(t.ordre([...mur,1]),/invalide/)
  assert.match(t.ordre(['test',...mur.slice(1)]),/invalide/)
  assert.equal(t.cases.size,1)
  assert.deepEqual(t.solde(),[55,64,14,29])
})
test('Un échec de pose rend les matériaux aux bonnes cases et restaure les plantes',()=>{
  const t=partie({echec:16})
  t.cases.set('0,64,0','minecraft:grass')
  assert.match(t.ordre(),/restitué/)
  assert.deepEqual(t.solde(),[55,64,14,29])
  assert.equal(t.cases.get('0,64,0'),'minecraft:grass')
  t.cases.delete('0,64,0')
  assert.ok([...t.cases.values()].every(id=>id===air))
  assert.equal(t.dernier(),undefined)
})
test('Défaire rend les composants une seule fois, uniquement pour une construction intacte',()=>{
  const t=partie()
  assert.equal(t.ordre(),'')
  const id=t.dernier()
  assert.ok(id)
  t.cases.set('1,64,0','minecraft:chest')
  assert.match(t.defaire(),/modifié/)
  t.cases.set('1,64,0',bois)
  t.cases.set('1,67,0',pierre)
  assert.match(t.defaire(),/repose/)
  t.cases.delete('1,67,0')
  assert.equal(t.defaire(),'')
  assert.match(t.defaire(id),/disponible/)
  assert.deepEqual(t.solde(),[69,64,0,29])
  assert.ok([...t.cases.values()].every(id=>id===air))
})
test('Un sac plein empêche le démontage, le créatif ne donne aucune ressource',()=>{
  const t=partie()
  assert.equal(t.ordre(),'')
  for(let i=2;i<36;i++)t.main[i]=pile(bois,64)
  assert.match(t.defaire(),/Libère/)
  assert.equal(t.cases.get('0,64,0'),bois)
  const c=partie({creatif:true})
  assert.equal(c.ordre(),'')
  assert.equal(c.defaire(),'')
  assert.deepEqual(c.solde(),[55,64,14,29])
})

function conseil(){
  const handlers={}, messages=[]
  const env={Java:{loadClass:()=>({getInstance:()=>({getColonyByPosFromWorld:()=>colonie})})},
    NetworkEvents:{dataReceived:(k,f)=>handlers[k]=f},PlayerEvents:{loggedIn(){},loggedOut(){}},ServerEvents:{commandRegistry(){}}}
  const maison=x=>({getPosition:()=>({x,y:62,z:0}),isInBuilding:p=>Math.abs(p.x-x)<=6&&p.y<=71,
    getBuildingLevel:()=>x===4?2:0,isBuilt:()=>x===4})
  const colonie={getPermissions:()=>({getOwner:()=>'bleu'}),getID:()=>3,
    getCitizenManager:()=>({getCurrentCitizenCount:()=>9,getMaxCitizens:()=>12}),
    getServerBuildingManager:()=>({getBuildings:()=>({values:()=>liste([maison(4),maison(-1)])})})}
  const p={uuid:'bleu',level:{getBlock:(x,y,z)=>({pos:{x,y,z}})},blockPosition:()=>({x:0,y:62,z:0}),
    sendData:(k,v)=>messages.push([k,v])}
  vm.runInNewContext(source,env)
  return {env,colonie,p,messages,clic:(x,y)=>handlers.cossaks_choix({player:p,data:{getInt:k=>({x,y,z:0,numero:7})[k]}})}
}
test('Le registre est ordonné et indique les habitants et le stock du dépôt séparément',()=>{
  let t=conseil()
  t.env.envoyerStock(t.p,{colonie:t.colonie,total:[80,100],entrepot:[7,12]})
  let s=t.messages[0][1]
  assert.deepEqual([s.population,s.capacite,s.bois,s.depotBois,s.depotPierre],[9,12,80,7,12])
  assert.deepEqual(JSON.parse(s.registre).map(b=>[b.x,b.niveau,b.fini]),[[-1,0,false],[4,2,true]])
})
test('Le toit sélectionne le bâtiment le plus proche, le bloc principal est prioritaire',()=>{
  let t=conseil()
  t.clic(0,70)
  assert.equal(t.messages[0][1].cle,'-1,62,0')
  assert.equal(t.env.chercherBatiment(t.colonie,{x:4,y:62,z:0}).x,4)
  assert.equal(t.env.chercherBatiment(t.colonie,{x:1,y:78,z:0}),null)
})
test('Pas de sélection hors de portée ou dans une colonie étrangère',()=>{
  let t=conseil()
  t.clic(101,62)
  t.p.uuid='rouge'
  t.clic(4,62)
  assert.equal(t.messages.length,0)
})
