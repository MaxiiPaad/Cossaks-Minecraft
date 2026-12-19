// Ce fichier complète village.js dans le paquet. Les prix et les coordonnées
// finales sont calculés ici, jamais transmis sous forme de liste de blocs.
const BrumeRTS = Java.loadClass('com.solegendary.reignofnether.fogofwar.FogOfWarServerEvents')
const ZonesRTS = Java.loadClass('com.solegendary.reignofnether.building.BuildingUtils')
const VolumeChantier = Java.loadClass('net.minecraft.world.phys.AABB')
const dernierOrdre = {}
const remplacables = ['minecraft:air','minecraft:grass','minecraft:fern','minecraft:snow']
const appuis = ['minecraft:grass_block','minecraft:dirt','minecraft:gravel','minecraft:stone',
  'minecraft:sand','minecraft:coarse_dirt','minecraft:dirt_path','minecraft:podzol',
  'minecraft:granite','minecraft:andesite','minecraft:diorite','minecraft:deepslate',
  'minecraft:cobblestone','minecraft:sandstone','minecraft:moss_block','minecraft:terracotta',
  'minecraft:snow_block','minecraft:packed_mud','minecraft:bricks'].concat(matieres.map(m=>m.id))

function salleLibre(niveau, col) {
  let boite = new VolumeChantier(col[0],col[1],col[2],col[0]+1,col[3]+1,col[2]+1)
  let liste = niveau.getEntitiesWithin(boite)
  for(let i=0;i<liste.size();i++) {
    let mob=liste.get(i)
    if(mob.isLiving() && !mob.isSpectator())return false
  }
  return true
}

function verifierChantier(p, req, plan, cases) {
  let niveau=p.level, y=req[6]
  if(y+plan.haut>320) return 'Hauteur hors du monde'
  for(let i=0;i<plan.colonnes.length;i++) {
    let col=plan.colonnes[i], x=col[0], z=col[2]
    let pos=niveau.getBlock(x,y,z).pos
    if(!niveau.hasChunkAt(pos) || !niveau.getWorldBorder().isWithinBounds(x+0.5,z+0.5))return 'Terrain hors de la carte'
    if(!procheVillage(p,pos))return 'À 48 blocs max. de ton bâtiment'
    if(!BrumeRTS.isBlockVisibleFor(String(p.username),x,z))return 'Terrain dans le brouillard'
    if(!niveau.mayInteract(p,pos))return 'Terrain protégé'
    let base=niveau.getBlock(x,y-1,z)
    if(col[1]===y && appuis.indexOf(String(base.id))<0)return 'Choisis un terrain plat et solide'
    if(ZonesRTS.isPosInsideAnyBuilding(false,base.pos))return 'Bâtiment stratégique protégé'
    if(!salleLibre(niveau,col))return 'Une unité occupe le chantier'
  }
  for(let j=0;j<plan.blocs.length;j++) {
    let b=plan.blocs[j], cible=niveau.getBlock(b[0],b[1],b[2])
    if(remplacables.indexOf(String(cible.id))<0 || cible.entity!=null)return 'Emplacement occupé'
    if(ZonesRTS.isPosInsideAnyBuilding(false,cible.pos))return 'Bâtiment stratégique protégé'
    cases.push({x:b[0],y:b[1],z:b[2],ancienId:String(cible.id),avant:cible.blockState,id:matieres[b[3]].id})
  }
  return ''
}

function livrerPlan(p,compte,plan,cases) {
  let prix=[0,plan.bois,plan.minerai]
  if(compte.wood<plan.bois || compte.ore<plan.minerai)return 'Stock du village insuffisant'
  let niveau=p.level, poses=0
  modifierStock(compte,prix,-1)
  try {
    for(let i=0;i<cases.length;i++) {
      let c=cases[i]
      let bloc=niveau.getBlock(c.x,c.y,c.z)
      if(String(bloc.id)!==c.ancienId)throw Error('Chantier modifié')
      poses=i+1
      bloc.set(c.id)
      if(String(niveau.getBlock(c.x,c.y,c.z).id)!==c.id)throw Error('Pose refusée')
    }
    return ''
  } catch(err) {
    let incomplet=false
    for(let j=poses-1;j>=0;j--) {
      try {
        let c=cases[j], bloc=niveau.getBlock(c.x,c.y,c.z)
        if(String(bloc.id)===c.id)bloc.setBlockState(c.avant,3)
      }catch(e){incomplet=true}
    }
    modifierStock(compte,prix,1)
    console.error('Construction annulée : '+err)
    if(incomplet)return 'Stock rendu, vérifie les blocs'
    return 'Pose annulée, stock restitué'
  }
}

function ordreAerien(p,texte,construire) {
  if(!p.isSpectator() || !JoueursRTS.orthoviewPlayers.contains(p) ||
      String(p.level.dimension)!=='minecraft:overworld')return 'Active la vue stratégique avec F12'
  let compte=compteVillage(p)
  if(!compte)return 'Place tes ouvriers avant de construire'
  if(texte.length>120 || !/^-?\d+(,-?\d+){9}$/.test(texte))return 'Plan invalide'
  let req=texte.split(',').map(s=>Number(s)), plan=tracerPlan(req)
  if(!plan)return 'Tracé trop grand ou invalide'
  if(compte.wood<plan.bois || compte.ore<plan.minerai)return 'Stock du village insuffisant'
  let cases=[]
  let erreur=verifierChantier(p,req,plan,cases)
  if(erreur || !construire)return erreur
  return livrerPlan(p,compte,plan,cases)
}

NetworkEvents.dataReceived('cossaks_plan',event=>{
  let p=event.player, d=event.data
  let code=String(d.getString('code'))
  if(code.length>120)return
  let construire=d.getBoolean('valider'), maintenant=Date.now()
  let nom=String(p.uuid)+'/'+construire, erreur=''
  if(dernierOrdre[nom]!=null && maintenant>=dernierOrdre[nom] && maintenant-dernierOrdre[nom]<100){
    erreur='Attends un instant puis réessaie'
  } else {
    dernierOrdre[nom]=maintenant
    try { erreur=ordreAerien(p,code,construire) }
    catch(err) {
      console.error('Atelier : '+err+' '+err.stack)
      erreur='Vérification impossible'
    }
  }
  p.sendData('cossaks_resultat',{code:code,valider:construire,message:erreur})
})
