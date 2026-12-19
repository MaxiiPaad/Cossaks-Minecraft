// La carte affiche les stocks lus par le serveur. Seul Bâtir envoie un ordre de pose.
const Vue=Java.loadClass('fr.cossaks.vue.Carte')
const Maquette=Java.loadClass('fr.cossaks.vue.Maquette')
const a={
  ouvert:false,mode:5,mat:0,hauteur:3,modele:11,rot:2,niveau:0,empreinte:false,
  boutons:[],capture:-1,depart:null,fin:null,code:'',devis:'',plan:null,scene:null,
  statut:'',retour:'',heure:0,info:'',jusqua:0,stock:null,lecture:0,icones:{},vues:{}
}

const GestionClient=Java.loadClass('com.minecolonies.api.colony.IColonyManager')
let choisi='', numero=0, dernierClic=0, doubleClic=false
const OutilColonie=Java.loadClass('com.ldtteam.structurize.client.gui.WindowExtendedBuildTool')
const FicheColon=Java.loadClass('com.minecolonies.core.client.gui.citizen.MainWindowCitizen')
let placement=false, habitant=null
function quitterChoix(){
  numero++
  choisi=''
  habitant=null
  placement=false
  a.jusqua=0
}
function outilEquipe(){return String(Client.player.mainHandItem.id)==='structurize:sceptergold'}
function lancerPlan(){
  if(!outilEquipe()){messageCarte('Tiens l’outil de construction en main • F12 pour revenir');return}
  quitterChoix()
  placement=true
}
function viserPlan(){
  if(!outilEquipe()){quitterChoix();messageCarte('Reprends l’outil de construction');return}
  let pt=pointVise()
  if(!pt){messageCarte('Choisis un bloc de terrain');return}
  let pos=Client.level.getBlock(pt[0],pt[1],pt[2]).pos
  if(Client.player.blockPosition().distSqr(pos)>48*48||!Client.level.hasChunkAt(pos)){
    messageCarte('Terrain hors de portée • rapproche-toi à pied');return
  }
  Vue.active().cadrer(pos.x,pos.y,pos.z)
  new OutilColonie(pos,1).open()
}
function colonieVue(){
  let c=GestionClient.getInstance().getColonyView(Client.level,Client.player.blockPosition())
  return c&&a.stock&&c.getID()===a.stock.id?c:null
}
function parcourirColons(sens){
  let c=colonieVue(), liste=c?c.getCitizens().values().toArray():[]
  if(!liste.length){messageCarte('Aucun habitant disponible');return}
  let ids=[]
  for(let i=0;i<liste.length;i++)ids.push(liste[i].getId())
  ids.sort((x,y)=>x-y)
  let index=ids.indexOf(habitant?habitant.id:-1)
  let id=ids[((index<0?0:index+sens)+ids.length)%ids.length]
  quitterChoix()
  let v=c.getCitizen(id), p=v.getPosition(), metier=v.getJobComponent()
  habitant={id:id,nom:String(v.getName()),travail:metier?String(metier.getString()):'Sans métier'}
  if(p)Vue.active().cadrer(p.x,p.y,p.z)
}
function rappelerColon(){
  let c=colonieVue(), v=c&&habitant?c.getCitizen(habitant.id):null
  if(!v){quitterChoix();messageCarte('Habitant indisponible');return}
  let pos=v.getWorkBuilding()
  let bat=pos?c.getClientBuildingManager().getBuilding(pos):null
  if(!bat){messageCarte('Aucun lieu de travail disponible');return}
  if(!(habitant.confirmer>Date.now())){
    habitant.confirmer=Date.now()+4000
    messageCarte('Confirmer le rappel au travail ? Clique de nouveau')
    return
  }
  habitant.confirmer=0
  let Rappel=Java.loadClass('com.minecolonies.core.network.messages.server.colony.citizen.RecallSingleCitizenMessage')
  let Reseau=Java.loadClass('com.minecolonies.core.Network')
  Reseau.getNetwork().sendToServer(new Rappel(bat,v.getId()))
  messageCarte('Demande de rappel envoyée')
}
function consulterColon(){
  let c=colonieVue(), v=c&&habitant?c.getCitizen(habitant.id):null
  if(!v){quitterChoix();messageCarte('Habitant indisponible');return}
  new FicheColon(v).open()
}

function reference(b){return [b.x,b.y,b.z].join(',')}
function selection(){
  let liste=a.stock?a.stock.liste:[]
  for(let i=0;i<liste.length;i++)if(reference(liste[i])===choisi)return liste[i]
  return null
}
function messageCarte(msg){a.info=msg;a.jusqua=Date.now()+3200}
function vueBatiment(b){
  let c=GestionClient.getInstance().getColonyView(Client.level,Client.player.blockPosition())
  if(!c||c.getID()!==a.stock.id)return null
  return c.getClientBuildingManager().getBuilding(Client.level.getBlock(b.x,b.y,b.z).pos)
}
function renseigner(b){
  try{
    let v=vueBatiment(b)
    if(v){
      b.nom=String(v.getBuildingDisplayName())
      if(b.nom.indexOf('com.minecolonies.building.')===0)b.nom=String(Text.translate(b.nom).getString())
      b.ordre=v.hasWorkOrder()
    }
  }catch(err){console.warn('Lecture MineColonies '+err)}
}
function gerer(){
  let b=selection()
  if(!b)return
  try{
    let v=vueBatiment(b)
    if(v){v.openGui(false);return}
  }catch(err){console.warn('Fenêtre MineColonies '+err)}
  messageCarte('Gestion indisponible • rapproche-toi du bâtiment')
}
function parcourir(delta){
  numero++
  let liste=a.stock.liste, i=liste.indexOf(selection())
  if(!liste.length){messageCarte('Aucun bâtiment enregistré');return}
  let b=liste[((i<0?(delta>0?-1:0):i)+delta+liste.length)%liste.length]
  choisi=reference(b)
  renseigner(b)
  Vue.active().cadrer(b.x,b.y,b.z)
  a.jusqua=0
}
function viserBatiment(){
  let pos=Vue.curseur()
  if(!a.stock||!a.stock.nom||!pos)return
  let t=Date.now()
  doubleClic=t-dernierClic<450
  dernierClic=t
  Client.player.sendData('cossaks_choix',{x:pos.x,y:pos.y,z:pos.z,numero:++numero})
}
NetworkEvents.dataReceived('cossaks_selection',e=>{
  if(!Vue.active()||a.ouvert||!a.stock||a.stock.id!==e.data.getInt('id')||numero!==e.data.getInt('numero'))return
  let avant=choisi
  choisi=String(e.data.getString('cle'))
  let b=selection()
  if(!b){messageCarte('Aucun bâtiment ici • utilise la liste');return}
  renseigner(b)
  a.jusqua=0
  if(doubleClic&&avant===choisi)gerer()
})

function annuler() {
  a.depart=null; a.fin=null; a.code=''; a.devis=''; a.plan=null; a.scene=null
  a.statut=''; a.retour=''; a.info=''
}
function basculer() {
  quitterChoix()
  a.ouvert=!a.ouvert
  a.boutons=[]
  annuler()
}
function transmettre(valider) {
  if(!a.fin || !a.plan || a.statut==='envoi')return
  a.statut=valider?'envoi':'calcul'
  a.heure=Date.now()
  Client.player.sendData('cossaks_plan',{code:a.code,devis:a.devis,valider:valider})
}
NetworkEvents.dataReceived('cossaks_solde',ev=>{
  let d=ev.data
  if(!a.stock||a.stock.id!==d.getInt('id'))quitterChoix()
  a.stock={id:d.getInt('id'),liste:JSON.parse(String(d.getString('registre'))),
    pop:d.getInt('population'),max:d.getInt('capacite'),db:d.getInt('depotBois'),dp:d.getInt('depotPierre'),bois:d.getInt('bois'),pierre:d.getInt('pierre'),libre:d.getBoolean('libre'),
    nom:String(d.getString('nom')),racks:d.getInt('racks')}
  if(selection())renseigner(selection())
})
NetworkEvents.dataReceived('cossaks_resultat',ev=>{
  let d=ev.data
  if(!a.fin || String(d.getString('code'))!==a.code || String(d.getString('devis'))!==a.devis)return
  let pose=d.getBoolean('valider')
  if(a.statut==='envoi' && !pose)return
  let message=String(d.getString('message'))
  if(message){
    a.statut='refus'
    a.retour=message
  }else if(pose){
    let n=a.plan.blocs.length
    annuler()
    a.ouvrage=String(d.getString('ouvrage'))
    a.nombre=n
    a.confirmation=0
    a.info=(n===1?'Bloc posé':n+' blocs posés')+'   •   Clique pour recommencer'
    a.jusqua=Date.now()+2400
  }else{
    a.statut='pret'
    a.retour=''
  }
})
NetworkEvents.dataReceived('cossaks_demoli',ev=>{
  let erreur=String(ev.data.getString('message'))
  if(!erreur)a.ouvrage=''
  a.info=erreur||'Démontage terminé'
  a.jusqua=Date.now()+3200
  a.confirmation=0
})
function lire(x,y,z){return String(Client.level.getBlock(x,y,z).id)}
function pointVise() {
  let pos=Vue.curseur()
  if(!pos)return null
  let sol=lire(pos.x,pos.y,pos.z)
  let herbe=sol==='minecraft:grass'||sol==='minecraft:fern'||sol==='minecraft:snow'
  return [pos.x,herbe?pos.y:pos.y+1,pos.z]
}
function deuxClics() {return a.mode>0 && a.mode<5}
function maquette(plan,terrain){
  let scene=new Maquette()
  for(let b of plan.blocs) {
    let occupe=terrain && (!!plan.defauts[b[0]+','+b[1]+','+b[2]] ||
      remplacables.indexOf(lire(b[0],b[1],b[2]))<0)
    scene.ajouter(b[0],b[1],b[2],etatBloc(b),!matieres[b[3]].partiel,occupe)
  }
  return scene
}
function miniature(){
  let cle=a.modele+'-'+a.rot
  if(!a.vues[cle])a.vues[cle]=maquette(tracerPlan([5,0,1,a.modele,a.rot,0,64,0,0,0]),false)
  return a.vues[cle]
}
function recalculer(point,force) {
  let p=a.depart||point, q=a.fin||point||p
  if(!p || !q){a.scene=null;a.plan=null;a.code='';return}
  let req=[a.mode,a.mat,a.hauteur,a.modele,a.rot,p[0],p[1]+a.niveau,p[2],q[0],q[2]]
  let code=req.join(',')
  if(!force && a.code===code)return
  a.code=code; a.statut=''; a.retour=''
  let base=tracerPlan(req)
  a.plan=base?asseoir(base,req[6],lire):null
  a.scene=a.plan?maquette(a.plan,true):null
  a.devis=a.plan?a.plan.bois+','+a.plan.minerai+','+a.plan.blocs.length:''
  if(a.fin && a.plan)transmettre(false)
}
function choisirPoint() {
  let pt=pointVise()
  if(!pt)return
  if(a.fin)annuler()
  a.info=''
  if(!a.depart){
    a.depart=pt
    if(!deuxClics())a.fin=pt
  }else a.fin=pt
  recalculer(pt,true)
}
function agir(cle) {
  if(a.statut==='envoi')return
  if(cle==='gerer'){gerer();return}
  if(cle==='retour'){quitterChoix();return}
  if(cle==='colonie'){if(placement)quitterChoix();else lancerPlan();return}
  if(cle==='rappel'){rappelerColon();return}
  if(cle==='fiche'){consulterColon();return}
  if(cle==='avantColon'||cle==='apresColon'){parcourirColons(cle==='apresColon'?1:-1);return}
  if(!a.ouvert&&(cle==='suivant'||cle==='precedent')){parcourir(cle==='suivant'?1:-1);return}
  if(cle==='defaire' && a.ouvrage){
    if(a.confirmation>Date.now()){
      a.confirmation=0
      Client.player.sendData('cossaks_demolir',{id:a.ouvrage})
    }else a.confirmation=Date.now()+5000
    return
  }
  a.confirmation=0
  if(cle==='ouvrir' || cle==='fermer'){basculer();return}
  if(cle==='effacer'){annuler();return}
  if(cle==='ok'){
    if(a.statut==='pret')transmettre(true)
    else if(a.statut==='refus')recalculer(a.fin,true)
    return
  }
  if(cle==='empreinte'){a.empreinte=!a.empreinte;return}
  if(/^m[0-5]$/.test(cle)){a.mode=Number(cle.substring(1));annuler();return}
  if(/^g[0-3]$/.test(cle))a.modele=Number(cle.substring(1))*5
  else if(/^p[0-7]$/.test(cle))a.mat=Number(cle.substring(1))
  else if(cle==='plus')a.hauteur=Math.min(8,a.hauteur+1)
  else if(cle==='moins')a.hauteur=Math.max(1,a.hauteur-1)
  else if(cle==='monter')a.niveau=Math.min(2,a.niveau+1)
  else if(cle==='baisser')a.niveau=Math.max(-2,a.niveau-1)
  else if(cle==='tourner' && a.mode===5)a.rot=(a.rot+1)%4
  else if(cle==='suivant'||cle==='precedent')a.modele=(a.modele+(cle==='suivant'?1:19))%20
  else return
  if(a.fin)recalculer(a.fin)
  else {a.code='';a.plan=null;a.scene=null}
}
function sous(x,y) {
  let bs=a.boutons
  for(let i=bs.length-1;i>=0;i--) {
    let b=bs[i]
    if(x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h)return b.cle
  }
  return ''
}

function dessiner(e){
  if(!(e.screen instanceof Vue))return
  let g=e.guiGraphics, font=Client.font, w=g.guiWidth(), h=g.guiHeight()
  let ech=Math.min(1,(w-8)/356), ox=Math.floor((w-356*ech)/2), oy=Math.floor(h-101*ech)
  let mx=(e.mouseX-ox)/ech, my=(e.mouseY-oy)/ech
  let t=Date.now(), pose=g.pose(), stock=a.stock
  if(t-a.lecture>5000){
    a.lecture=t
    Client.player.sendData('cossaks_stock',{})
  }
  a.boutons=[]
  function zone(cle,x,y,l,k){
    a.boutons.push({cle:cle,x:ox+x*ech,y:oy+y*ech,w:l*ech,h:k*ech})
  }
  function sur(x,y,l,k){return mx>=x && mx<x+l && my>=y && my<y+k}
  function fond(x,y,l,k,c){g.fill(x,y,x+l,y+k,c|0)}
  function texte(s,x,y,c){Maquette.texte(g,String(s),x,y,c)}
  function centre(s,x,y,l,c){texte(s,x+Math.floor((l-font.width(String(s)))/2),y,c)}
  function court(s,l){return font.width(s)>l?font.plainSubstrByWidth(s,l-7)+'…':s}
  function cadre(x,y,l,k){
    fond(x-1,y-1,l+2,k+2,0xC70A1113)
    fond(x,y,l,k,0xFF947850)
    fond(x+1,y+1,l-2,k-2,0xFA182427)
    fond(x+2,y+2,l-4,1,0xFF334145)
  }
  function bouton(cle,s,x,y,l,k,actif,gris) {
    zone(cle,x,y,l,k)
    let dessus=sur(x,y,l,k)
    fond(x,y,l,k,gris?0xFF324045:dessus?0xFFF6D897:actif?0xFFD8B16A:0xFF48595C)
    fond(x+1,y+1,l-2,k-2,gris?0xFF223034:actif?0xFF5F492A:dessus?0xFF3D5051:0xFF263639)
    if(s)centre(s,x,y+Math.floor((k-8)/2),l,gris?0x88999B:dessus||actif?0xFFE7AE:0xDFE7E2)
  }
  function icone(id,x,y){
    if(!a.icones[id])a.icones[id]=Item.of(id)
    Maquette.icone(g,a.icones[id],x,y)
  }
  pose.pushPose()
  try {
    pose.translate(ox,oy,200)
    pose.scale(ech,ech,1)
    let haut=Math.round((6-oy)/ech)
    zone('fond',0,haut,356,22)
    cadre(0,haut,356,22)
    let nom=stock&&stock.nom?stock.nom:'Campement'
    texte(court(nom,81),7,haut+7,0xFFDE9C)
    let libre=stock && stock.libre
    icone(matieres[0].id,90,haut+3)
    texte(libre?'∞':stock?stock.bois:'…',110,haut+7,0xF5D29A)
    icone(matieres[6].id,153,haut+3)
    texte(libre?'∞':stock?stock.pierre:'…',173,haut+7,0xDEE5E7)
    texte('♥ '+Math.ceil(Client.player.health),216,haut+7,0xFF9986)
    bouton('centre','Centrer',252,haut+4,44,14,false,false)
    bouton('sortie','F12  X',299,haut+4,52,14,false,false)
    if(!a.ouvert){
      if(stock&&stock.nom){
        cadre(0,haut+24,356,18)
        zone('fond',0,haut+24,356,18)
        texte('Habitants '+stock.pop+'/'+stock.max,7,haut+29,0x9FE6CB)
        texte('Bâtiments '+stock.liste.length,116,haut+29,0xE2D9BF)
        texte(court('Dépôt  '+stock.db+' bois  '+stock.dp+' pierre',147),204,haut+29,0xF5D29A)
        let b=selection()
        if(b){
          cadre(0,8,356,40)
          zone('fond',0,8,356,40)
          bouton('precedent','<',5,13,20,30,false,false)
          bouton('suivant','>',331,13,20,30,false,false)
          texte(court((stock.liste.indexOf(b)+1)+'/'+stock.liste.length+'   '+(b.nom||'Bâtiment'),215),31,16,0xFFDE9C)
          texte(court('Niv. '+b.niveau+'   •   '+(b.ordre?'Ordre en cours':b.fini?'Construit':'À construire')+'   •   '+b.x+', '+b.z,215),31,31,0xBBD8D5)
          bouton('gerer','Gérer',250,14,75,27,true,false)
        }else if(habitant){
          cadre(0,8,356,40)
          zone('fond',0,8,356,40)
          bouton('avantColon','<',5,13,20,30,false,false)
          bouton('apresColon','>',331,13,20,30,false,false)
          texte(court(habitant.nom,211),31,16,0xFFDE9C)
          texte(court(habitant.travail||'Sans métier',211),31,31,0xBBD8D5)
          bouton('fiche','Fiche',250,11,75,16,true,false)
          bouton('rappel','Rappeler',250,28,75,16,false,false)
        }else if(!placement){
          bouton('suivant','Mes bâtiments',56,29,121,19,false,false)
          bouton('apresColon','Habitants',180,29,120,19,false,false)
        }
      }
      let confirmer=a.confirmation>t
      bouton('colonie',placement?'Annuler':'MineColonies',2,75,109,19,placement,false)
      bouton('ouvrir','Plans libres  F6',114,75,123,19,true,false)
      if(a.ouvrage)bouton('defaire',confirmer?'Confirmer':'Défaire '+a.nombre,240,75,114,19,confirmer,false)
      else bouton('retour','Désélectionner',240,75,114,19,false,false)
      let aide=confirmer?'Dernier ouvrage • retour dans ton inventaire':t<a.jusqua?a.info:placement?'Clique sur le terrain • clic droit pour annuler':''
      if(aide){
        cadre(48,53,260,18)
        centre(court(aide,251),48,58,260,0xF9DDA9)
      }
      return
    }
    zone('fond',0,0,356,95)
    if(!a.fin && !sous(e.mouseX,e.mouseY))recalculer(pointVise())
    if((a.statut==='calcul'||a.statut==='envoi')&&t-a.heure>7500){
      a.statut='refus';a.retour='Vérifie à nouveau le terrain'
    }
    cadre(0,0,356,95)
    let plan=a.plan, modele=a.mode===5
    outils.forEach((s,i)=>bouton('m'+i,s,5+i*43,5,41,15,i===a.mode,false))
    bouton('empreinte',a.empreinte?'Vue 3D  V':'Tracé  V',265,5,66,15,a.empreinte,false)
    bouton('fermer','X',333,5,18,15,false,false)
    fond(5,24,57,51,0xFF34484A)
    fond(6,25,55,49,0xFF101A1D)
    if(modele){
      miniature().miniature(g,33,49,49)
      familles.forEach((titre,i)=>bouton('g'+i,titre,66+i*49,24,48,14,Math.floor(a.modele/5)===i,false))
      bouton('precedent','<',66,41,19,15,false,false)
      centre((a.modele+1)+'/20   '+modeles[a.modele],86,45,154,0xFFE4AF)
      bouton('suivant','>',242,41,19,15,false,false)
      bouton('tourner','R  Pivoter '+(a.rot*90)+'°',66,60,93,15,false,false)
    }else{
      pose.pushPose()
      pose.translate(16,32,1);pose.scale(2.15,2.15,1)
      icone(matieres[a.mat].id,0,0)
      pose.popPose()
      let vue=a.mat
      for(let j=0;j<paletteLibre;j++){
        bouton('p'+j,'',66+24*j,24,23,20,j===a.mat,false)
        icone(matieres[j].id,70+24*j,26)
        if(sur(66+24*j,24,23,20))vue=j
      }
      centre(matieres[vue].nom,66,48,192,0xFFE4AF)
      if(deuxClics()){
        bouton('moins','-',66,60,17,15,false,a.hauteur===1)
        centre('Haut. '+a.hauteur,83,64,59,0xDEE5E7)
        bouton('plus','+',142,60,17,15,false,a.hauteur===8)
      }else centre('1 couche',66,64,93,0xA6B8BB)
    }
    bouton('baisser','-',168,60,17,15,false,a.niveau===-2)
    centre('Sol '+(a.niveau>0?'+':'')+a.niveau,185,64,59,0xDEE5E7)
    bouton('monter','+',244,60,17,15,false,a.niveau===2)
    fond(265,24,86,33,0xFF0F1A1D)
    centre(plan?(plan.blocs.length+(plan.blocs.length===1?' bloc':' blocs')):'Coût',265,27,86,0xDCE6E0)
    icone(matieres[0].id,266,38)
    icone(matieres[6].id,309,38)
    let bois=plan?plan.bois:0,pierre=plan?plan.minerai:0
    let db=stock&&!libre?bois-stock.bois:0, dp=stock&&!libre?pierre-stock.pierre:0
    texte(plan?bois:'-',283,42,db>0?0xFF897A:0xF6DBAE)
    texte(plan?pierre:'-',326,42,dp>0?0xFF897A:0xEBF0F1)
    let pret=a.statut==='pret', refus=a.statut==='refus'
    bouton('ok',refus?'Revoir':'Bâtir',265,60,86,15,pret,!pret&&!refus)
    bouton('effacer','Annuler',265,77,86,14,false,!a.depart)
    let info=deuxClics()?(a.depart?'Choisis le second point':'Choisis le premier point'):'Clique sur le terrain pour vérifier la place'
    if(a.fin)info='Vérification…'
    if(pret)info=stock&&!libre?'Après la pose    '+(stock.bois-bois)+' planches   •   '+(stock.pierre-pierre)+' pierres':'Terrain libre'
    if(a.statut==='envoi')info='Construction en cours…'
    if(refus)info=a.retour
    if(db>0||dp>0)info='Manque   '+(db>0?db+' planches  ':'')+(dp>0?dp+' pierres':'')
    if(a.code && !plan)info='Tracé trop grand   •   384 blocs maximum'
    if(a.info&&t<a.jusqua)info=a.info
    if(sur(0,haut,211,22))info=stock&&stock.racks?'Entrepôt de la colonie puis inventaire':'Réserves de ton inventaire'
    texte(court(info,253),7,81,refus||db>0||dp>0?0xFFA38A:pret?0x90E3AE:0xCFDBD8)
  }finally{pose.popPose()}
}

ClientEvents.loggedOut(()=>{a.ouvrage='';a.vues={};annuler()})
global.atelierClient={
  dessiner:dessiner,
  monde(e){if(a.ouvert && a.scene && Vue.active())a.scene.monde(e,a.statut==='pret',a.empreinte)},
  appuyer(e){
    if(!(e.screen instanceof Vue)||(e.button!==0&&e.button!==1))return
    let cle=sous(e.mouseX,e.mouseY)
    e.setCanceled(true)
    a.capture=e.button
    if(a.statut==='envoi')return
    if(e.button===1){
      if(a.depart)annuler()
      else if(a.ouvert)basculer()
      else quitterChoix()
    }else if(cle==='centre')e.screen.recentrer()
    else if(cle==='sortie')e.screen.onClose()
    else if(cle)agir(cle)
    else if(a.ouvert)choisirPoint()
    else if(placement)viserPlan()
    else {habitant=null;viserBatiment()}
  },
  relacher(e){if(a.capture===e.button){a.capture=-1;e.setCanceled(true)}},
  glisser(e){if(a.capture===e.button)e.setCanceled(true)},
  fermer(e){
    if(e.screen instanceof Vue){
      a.ouvert=false;a.confirmation=0;a.capture=-1;a.boutons=[];a.stock=null;a.lecture=0;quitterChoix();dernierClic=0
      annuler()
    }
  },
  touche(e){
    if(!(e.screen instanceof Vue))return
    if(e.keyCode===295){e.setCanceled(true);agir('ouvrir')}
    else if(a.ouvert && e.keyCode===82){e.setCanceled(true);agir('tourner')}
    else if(a.ouvert && e.keyCode===86){e.setCanceled(true);agir('empreinte')}
  },
  raccourci(e){
    if(e.action===1 && Client.player && !Client.screen && e.key===296)Client.player.connection.sendCommand('village')
  }
}
