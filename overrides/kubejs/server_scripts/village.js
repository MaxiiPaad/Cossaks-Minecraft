// Approvisionnement du chantier. Une unité = une planche de chêne ou un bloc de pierres.
// Les étagères chargées des entrepôts du propriétaire passent avant son inventaire.
const Colonies=Java.loadClass('com.minecolonies.api.colony.IColonyManager')
const Etagere=Java.loadClass('com.minecolonies.api.tileentities.AbstractTileEntityRack')
const ressources=['minecraft:oak_planks','minecraft:cobblestone']
const derniereLecture={}

function colonieIci(p,pos) {
  return Colonies.getInstance().getColonyByPosFromWorld(p.level,pos)
}
function proprietaire(p,colonie) {
  return colonie!=null && String(colonie.getPermissions().getOwner())===String(p.uuid)
}
function ajouterReserve(stock,source) {
  for(let i=0;i<source.taille;i++){
    let pile=source.lire(i)
    if(pile.isEmpty())continue
    let type=ressources.indexOf(String(pile.id))
    if(type<0 || pile.nbt!=null)continue
    stock.piles.push({source:source,index:i,type:type,nombre:pile.count})
    stock.total[type]+=pile.count
  }
}
function stockVillage(p) {
  let s={total:[0,0],entrepot:[0,0],piles:[],racks:0,nom:'',colonie:null,libre:p.isCreative()}
  let c=colonieIci(p,p.blockPosition())
  if(proprietaire(p,c)){
    s.colonie=c
    s.nom=String(c.getName())
    let entrepots=c.getServerBuildingManager().getWareHouses(), vus={}
    for(let i=0;i<entrepots.size();i++){
      let bat=entrepots.get(i)
      if(!bat.isBuilt())continue
      let coffres=bat.getContainers()
      for(let j=0;j<coffres.size();j++){
        let pos=coffres.get(j), cle=pos.x+','+pos.y+','+pos.z
        if(vus[cle] || !p.level.hasChunkAt(pos))continue
        vus[cle]=true
        let rayon=p.level.getBlock(pos.x,pos.y,pos.z).entity
        if(!(rayon instanceof Etagere))continue
        let inv=rayon.getInventory()
        ajouterReserve(s,{taille:inv.getSlots(),lire:k=>inv.getStackInSlot(k),
          ecrire:(k,pile)=>inv.setStackInSlot(k,pile)})
        s.racks++
      }
    }
  }
  s.entrepot=s.total.slice()
  ajouterReserve(s,{taille:36,lire:k=>p.inventory.getItem(k),ecrire:(k,pile)=>p.inventory.setItem(k,pile)})
  return s
}

function assez(stock,plan) {
  return stock.libre || (stock.total[0]>=plan.bois && stock.total[1]>=plan.minerai)
}
function debiter(p,stock,plan,retraits){
  if(stock.libre)return
  let reste=[plan.bois,plan.minerai]
  for(let i=0;i<stock.piles.length;i++){
    let t=stock.piles[i], n=Math.min(t.nombre,reste[t.type])
    if(!n)continue
    let avant=t.source.lire(t.index)
    if(String(avant.id)!==ressources[t.type] || avant.nbt!=null || avant.count!==t.nombre)throw Error('Pile modifiée')
    let apres=avant.copy()
    apres.shrink(n)
    retraits.push({source:t.source,index:t.index,original:avant.copy()})
    t.source.ecrire(t.index,apres)
    let ecrit=t.source.lire(t.index)
    if(ecrit.count!==t.nombre-n)throw Error('Débit refusé')
    reste[t.type]-=n
    stock.total[t.type]-=n
    if(reste[0]+reste[1]===0)break
  }
  if(reste[0]+reste[1]!==0)throw Error('Ressources manquantes')
  p.sendInventoryUpdate()
}
function restaurer(p,retraits) {
  let ok=true
  for(let i=retraits.length-1;i>=0;i--){
    let t=retraits[i]
    try{t.source.ecrire(t.index,t.original)}catch(err){ok=false;console.error('Retour du stock impossible '+err)}
  }
  p.sendInventoryUpdate()
  return ok
}
function envoyerStock(p,s) {
  p.sendData('cossaks_solde',{bois:s.total[0],pierre:s.total[1],racks:s.racks,nom:s.nom,libre:s.libre})
}
function menuVillage(p){
  let s=stockVillage(p)
  p.tell(Text.of('Cossaks   •   '+(s.nom||'Campement')).gold().bold())
  p.tell('F12   Vue aérienne     F6   Construire     R   Pivoter')
  p.tell('Total   '+s.total[0]+' planches de chêne   •   '+s.total[1]+' pierres')
  p.tell('Entrepôt   '+s.entrepot[0]+' planches   •   '+s.entrepot[1]+' pierres   •   '+s.racks+' étagères chargées')
  if(!s.nom)p.tell(Text.of('Pour fonder une colonie, commence par le camp de ravitaillement de MineColonies.').gray())
  return 1
}
ServerEvents.commandRegistry(e=>{
  e.register(e.commands.literal('village').executes(c=>menuVillage(c.source.getPlayerOrException())))
})
PlayerEvents.loggedIn(e=>e.player.tell(Text.of('Cossaks   •   F12 Vue aérienne    F7 Village').gold()))
NetworkEvents.dataReceived('cossaks_stock',e=>{
  let p=e.player, cle=String(p.uuid), t=Date.now()
  if(derniereLecture[cle] && t-derniereLecture[cle]<750)return
  derniereLecture[cle]=t
  envoyerStock(p,stockVillage(p))
})
