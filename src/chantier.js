// Validation du tracé et du coût par le serveur à chaque demande.
const VolumeChantier=Java.loadClass('net.minecraft.world.phys.AABB')
const dernierOrdre={}
const dernierOuvrage={}
PlayerEvents.loggedOut(e=>{delete dernierOuvrage[String(e.player.uuid)]})

function salleLibre(niveau,col) {
  let boite=new VolumeChantier(col[0],col[1],col[2],col[0]+1,col[3]+1,col[2]+1)
  let liste=niveau.getEntitiesWithin(boite)
  for(let i=0;i<liste.size();i++) {
    let mob=liste.get(i)
    if(mob.isLiving() && !mob.isSpectator())return false
  }
  return true
}

function acces(p,plan,y,stock) {
  let niveau=p.level, pied=p.blockPosition(), territoires={}
  if(y+plan.haut>320)return 'Hauteur hors du monde'
  if(stock.colonie===null && colonieIci(p,pied))return 'Colonie appartenant à un autre joueur'
  for(let i=0;i<plan.colonnes.length;i++) {
    let col=plan.colonnes[i], x=col[0], z=col[2]
    let pos=niveau.getBlock(x,y,z).pos
    if(pied.distSqr(pos)>48*48)return 'À plus de 48 blocs du personnage'
    if(!niveau.hasChunkAt(pos) || !niveau.getWorldBorder().isWithinBounds(x+.5,z+.5))return 'Terrain hors de la carte'
    if(!niveau.mayInteract(p,pos))return 'Terrain protégé'
    let cle=(x>>4)+','+(z>>4)
    if(!territoires[cle]){
      let c=colonieIci(p,pos)
      if(c && !proprietaire(p,c))return 'Territoire d’une autre colonie'
      if(stock.colonie && (!c || stock.colonie.getID()!==c.getID()))return 'Hors du territoire de la colonie'
      territoires[cle]=true
    }
  }
  return ''
}

function verifierChantier(p,plan,stock,cases) {
  let niveau=p.level
  if(Object.keys(plan.defauts).length)return 'Sol irrégulier ou sans appui'
  let maisons=stock.colonie?stock.colonie.getServerBuildingManager().getBuildings().values().toArray():[]
  for(let col of plan.colonnes) {
    if(!salleLibre(niveau,col))return 'Personnage ou créature sur place'
    for(let i=0;i<maisons.length;i++){
      let m=maisons[i]
      if(m.isInBuilding(niveau.getBlock(col[0],col[1],col[2]).pos) ||
         m.isInBuilding(niveau.getBlock(col[0],col[3],col[2]).pos))return 'Bâtiment MineColonies protégé'
    }
  }
  for(let b of plan.blocs) {
    let cible=niveau.getBlock(b[0],b[1],b[2])
    if(remplacables.indexOf(String(cible.id))<0 || cible.entity!=null)return 'Emplacement occupé'
    cases.push({x:b[0],y:b[1],z:b[2],avant:cible.blockState,ancienId:String(cible.id),id:matieres[b[3]].id,etat:etatBloc(b)})
  }
  return ''
}
function livrerPlan(p,stock,plan,cases) {
  let retraits=[], niveau=p.level, poses=0
  try {
    debiter(p,stock,plan,retraits)
    // 2 + 16 : envoyer les états complets ensemble, sans casser une demi-porte.
    for(let c of cases) {
      let bloc=niveau.getBlock(c.x,c.y,c.z)
      if(String(bloc.id)!==c.ancienId)throw Error('Chantier modifié')
      poses++
      bloc.setBlockState(c.etat,18)
      if(String(niveau.getBlock(c.x,c.y,c.z).id)!==c.id)throw Error('Pose refusée')
    }
    dernierOuvrage[String(p.uuid)]={id:String(Date.now()),cases:cases,plan:plan,libre:stock.libre}
    return ''
  } catch(err) {
    let ok=true
    for(let j=poses-1;j>=0;j--) {
      try {
        let c=cases[j], bloc=niveau.getBlock(c.x,c.y,c.z)
        if(String(bloc.id)===c.id)bloc.setBlockState(c.avant,18)
      }catch(e){ok=false}
    }
    console.error('Construction interrompue '+err)
    return restaurer(p,retraits)&&ok?'Pose annulée, stock restitué':'Vérifie les blocs et les réserves'
  }
}

function ordreAerien(p,texte,construire,devis) {
  if(!p.isAlive() || p.isSpectator() || !p.mayBuild() || String(p.level.dimension)!=='minecraft:overworld')
    return 'Construis en Survie dans le monde principal'
  if(texte.length>120 || !/^-?\d+(,-?\d+){9}$/.test(texte))return 'Plan invalide'
  let req=texte.split(',').map(s=>Number(s)), base=tracerPlan(req)
  if(!base)return 'Tracé trop grand ou invalide'
  let stock=stockVillage(p), erreur=acces(p,base,req[6],stock)
  if(erreur)return erreur
  let plan=asseoir(base,req[6],(x,y,z)=>String(p.level.getBlock(x,y,z).id))
  if(!plan)return 'Trop de blocs avec le soubassement'
  if(devis!==plan.bois+','+plan.minerai+','+plan.blocs.length)return 'Sol modifié, retrace le plan'
  let cases=[]
  erreur=verifierChantier(p,plan,stock,cases)
  if(erreur)return erreur
  if(!assez(stock,plan))return 'Matériaux insuffisants'
  if(!construire)return ''
  return livrerPlan(p,stock,plan,cases)
}

NetworkEvents.dataReceived('cossaks_plan',event=>{
  let p=event.player, d=event.data
  let code=String(d.getString('code')), devis=String(d.getString('devis'))
  if(code.length>120 || devis.length>32)return
  let construire=d.getBoolean('valider'), maintenant=Date.now()
  let nom=String(p.uuid)+'/'+construire, erreur=''
  if(dernierOrdre[nom]!=null && maintenant-dernierOrdre[nom]<120){
    erreur='Attends un instant puis réessaie'
  }else{
    dernierOrdre[nom]=maintenant
    try {
      erreur=ordreAerien(p,code,construire,devis)
      envoyerStock(p,stockVillage(p))
    }catch(err){
      console.error('Chantier '+err+' '+err.stack)
      erreur='Vérification impossible'
    }
  }
  let ouvrage=dernierOuvrage[String(p.uuid)]
  p.sendData('cossaks_resultat',{code:code,devis:devis,valider:construire,message:erreur,
    ouvrage:ouvrage?ouvrage.id:''})
})

// Seule la dernière construction intacte du joueur peut être démontée.
// L'identifiant change à chaque pose. Un deuxième envoi ne crédite rien.
function demonter(p,id) {
  let cle=String(p.uuid), lot=dernierOuvrage[cle]
  if(!lot || lot.id!==id)return 'Cet ouvrage n’est plus disponible'
  if(!p.isAlive() || p.isSpectator() || !p.mayBuild() || String(p.level.dimension)!=='minecraft:overworld')
    return 'Démontage indisponible'
  let niveau=p.level, pied=p.blockPosition()
  let colonie=colonieIci(p,pied)
  if(colonie && !proprietaire(p,colonie))return 'Territoire protégé'
  let maisons=colonie?colonie.getServerBuildingManager().getBuildings().values().toArray():[]
  for(let c of lot.cases){
    let b=niveau.getBlock(c.x,c.y,c.z)
    if(pied.distSqr(b.pos)>48*48 || !niveau.hasChunkAt(b.pos))return 'Rapproche-toi de l’ouvrage'
    if(!niveau.mayInteract(p,b.pos) || b.entity!=null || String(b.blockState)!==String(c.etat))return 'L’ouvrage a été modifié'
    let zone=colonieIci(p,b.pos)
    if(zone && (!proprietaire(p,zone)||!colonie||colonie.getID()!==zone.getID()))return 'Territoire protégé'
    for(let i=0;i<maisons.length;i++)if(maisons[i].isInBuilding(b.pos))return 'Bâtiment MineColonies protégé'
  }
  for(let col of lot.plan.colonnes){
    if(remplacables.indexOf(String(niveau.getBlock(col[0],col[3]+1,col[2]).id))<0)return 'Un autre bloc repose dessus'
  }
  let retour=[], libres=[]
  if(!lot.libre){
    let prix=[lot.plan.bois,lot.plan.minerai]
    for(let i=0;i<2;i++)for(let n=prix[i];n>0;n-=64)retour.push(Item.of(ressources[i],Math.min(64,n)))
    for(let i=0;i<36;i++)if(p.inventory.getItem(i).isEmpty())libres.push(i)
    if(libres.length<retour.length)return 'Libère '+retour.length+' cases dans ton inventaire'
  }
  let n=0,poses=0
  try{
    for(let j=lot.cases.length-1;j>=0;j--){
      let c=lot.cases[j]
      n++
      niveau.getBlock(c.x,c.y,c.z).setBlockState(c.avant,18)
      if(String(niveau.getBlock(c.x,c.y,c.z).id)!==c.ancienId)throw Error('Retrait refusé')
    }
    for(let k=0;k<retour.length;k++){
      poses++
      p.inventory.setItem(libres[k],retour[k])
    }
    p.sendInventoryUpdate()
    delete dernierOuvrage[cle]
    return ''
  }catch(err){
    for(let i=0;i<poses;i++)p.inventory.setItem(libres[i],Item.of('minecraft:air'))
    for(let j=lot.cases.length-n;j<lot.cases.length;j++){
      let c=lot.cases[j]
      niveau.getBlock(c.x,c.y,c.z).setBlockState(c.etat,18)
    }
    p.sendInventoryUpdate()
    return 'Démontage interrompu'
  }
}
NetworkEvents.dataReceived('cossaks_demolir',e=>{
  let p=e.player, cle=String(p.uuid)+'/retirer', t=Date.now()
  if(t-dernierOrdre[cle]<500)return
  dernierOrdre[cle]=t
  let msg=demonter(p,String(e.data.getString('id')))
  p.sendData('cossaks_demoli',{message:msg})
  envoyerStock(p,stockVillage(p))
})
