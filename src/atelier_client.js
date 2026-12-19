// Les positions sont celles du curseur de Reign of Nether, y compris après un zoom.
const EcranRTS = Java.loadClass('com.solegendary.reignofnether.guiscreen.TopdownGui')
const CurseurRTS = Java.loadClass('com.solegendary.reignofnether.cursor.CursorClientEvents')
const InterfaceRTS = Java.loadClass('com.solegendary.reignofnether.hud.HudClientEvents')
const StockLocal = Java.loadClass('com.solegendary.reignofnether.resources.ResourcesClientEvents')
const RenduRTS = Java.loadClass('com.solegendary.reignofnether.util.MyRenderer')
const Limites = Java.loadClass('net.minecraft.world.phys.AABB')
const TypeRendu = Java.loadClass('net.minecraft.client.renderer.RenderType')
const Etapes = Java.loadClass('net.minecraftforge.client.event.RenderLevelStageEvent$Stage')

let atelier = {
  ouvert:false, mode:1, mat:0, hauteur:3, modele:0, rot:0,
  boutons:[], capture:-1, depart:null, fin:null, code:'', plan:null, volumes:[],
  statut:'', retour:'', heure:0, info:'', jusqua:0, sansCouleur:false
}

function effacerPlan() {
  let a=atelier
  a.depart=null; a.fin=null; a.code=''; a.plan=null; a.volumes=[]
  a.statut=''; a.retour=''; a.info=''
}
function basculer() {
  atelier.ouvert=!atelier.ouvert
  atelier.boutons=[]
  effacerPlan()
}
function transmettre(valider) {
  let a=atelier
  if(!a.fin || !a.plan || a.statut==='envoi')return
  a.statut=valider?'envoi':'calcul'
  a.heure=Date.now()
  Client.player.sendData('cossaks_plan',{code:a.code,valider:valider})
}
NetworkEvents.dataReceived('cossaks_resultat',ev=>{
  let d=ev.data, a=atelier
  if(!a.fin || String(d.getString('code'))!==a.code)return
  let pose=d.getBoolean('valider')
  if(a.statut==='envoi' && !pose)return
  let message=String(d.getString('message'))
  if(message){
    a.statut='refus'
    a.retour=message
  }else if(pose){
    let n=a.plan.blocs.length
    effacerPlan()
    a.info=n===1?'Bloc posé':n+' blocs posés'
    a.jusqua=Date.now()+2400
  }else{
    a.statut='pret'
    a.retour=''
  }
})

function pointVise() {
  let pos=CurseurRTS.getPreselectedBlockPos()
  if(!pos)return null
  let sol=String(Client.level.getBlock(pos.x,pos.y,pos.z).id)
  let herbe=sol==='minecraft:grass'||sol==='minecraft:fern'||sol==='minecraft:snow'
  return [pos.x,herbe?pos.y:pos.y+1,pos.z]
}
function deuxClics() {return atelier.mode>0 && atelier.mode<5}
function recalculer(point) {
  let a=atelier, p=a.depart||point, q=a.fin||point||p
  if(!p || !q)return
  let req=[a.mode,a.mat,a.hauteur,a.modele,a.rot,p[0],p[1],p[2],q[0],q[2]]
  let code=req.join(',')
  if(a.code===code)return
  a.code=code; a.statut=''; a.retour=''
  a.plan=tracerPlan(req)
  a.volumes=a.plan?a.plan.blocs.map(b=>new Limites(b[0],b[1],b[2],b[0]+1,b[1]+1,b[2]+1)):[]
  if(a.fin && a.plan)transmettre(false)
}
function choisirPoint() {
  let a=atelier, pt=pointVise()
  if(!pt)return
  if(a.fin)effacerPlan()
  a.info=''
  if(!a.depart){
    a.depart=pt
    if(!deuxClics())a.fin=pt
  }else a.fin=pt
  a.code=''
  recalculer(pt)
}
function agir(cle) {
  let a=atelier
  if(cle==='ouvrir' || cle==='fermer'){basculer();return}
  if(a.statut==='envoi')return
  if(cle==='effacer'){effacerPlan();return}
  if(cle==='ok'){
    if(a.fin && a.plan && a.statut!=='calcul')transmettre(a.statut==='pret')
    return
  }
  if(/^m[0-5]$/.test(cle)){
    a.mode=Number(cle.substring(1))
    effacerPlan()
    return
  }
  if(cle==='vide')return
  let sens=cle==='suivant'?1:-1
  if(cle==='plus')a.hauteur=Math.min(8,a.hauteur+1)
  else if(cle==='moins')a.hauteur=Math.max(1,a.hauteur-1)
  else if(cle==='tourner')a.rot=(a.rot+1)%4
  else if(a.mode===5)a.modele=(a.modele+sens+modeles.length)%modeles.length
  else a.mat=(a.mat+sens+matieres.length)%matieres.length
  if(a.fin)recalculer(a.fin)
}
function boutonSous(x,y) {
  let bs=atelier.boutons
  for(let i=bs.length-1;i>=0;i--) {
    let b=bs[i]
    if(x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h)return b.cle
  }
  return ''
}

function dessinerAtelier(e) {
  if(!(e.screen instanceof EcranRTS))return
  let a=atelier, g=e.guiGraphics, font=Client.font
  let w=g.guiWidth(), echelle=Math.min(1,(w-161)/268)
  let origine=Math.max(95,Math.floor((w-268*echelle)/2))
  let mx=(e.mouseX-origine)/echelle, my=(e.mouseY-4)/echelle
  let pose=g.pose()
  a.boutons=[]
  function zone(cle,x,y,l,h) {
    a.boutons.push({cle:cle,x:origine+x*echelle,y:4+y*echelle,w:l*echelle,h:h*echelle})
  }
  function fond(x,y,l,h,c) {g.fill(x,y,x+l,y+h,c|0)}
  function texte(s,x,y,c) {RenduRTS.drawScaledString(g,font,String(s),x,y,c,1)}
  function centre(s,x,y,l,c) {texte(s,x+Math.floor((l-font.width(String(s)))/2),y,c)}
  function bouton(cle,s,x,y,l,actif,inactif){
    zone(cle,x,y,l,15)
    let sur=mx>=x && mx<x+l && my>=y && my<y+15
    fond(x,y,l,15,inactif?0xFF27313A:sur?0xFFEAC37F:actif?0xFF5EBEAA:0xFF506274)
    fond(x+1,y+1,l-2,13,inactif?0xFF1E2831:actif?0xFF205348:sur?0xFF514330:0xFF283848)
    centre(s,x,y+4,l,inactif?0x8795A3:actif?0xADFFDF:sur?0xFFF0CB:0xF1F4F7)
  }
  pose.pushPose()
  try {
    pose.translate(origine,4,300)
    pose.scale(echelle,echelle,1)
    if(!a.ouvert){
      bouton('ouvrir','Construire  F6',87,0,94,false,false)
      return
    }
    zone('vide',0,0,268,85)
    if(!a.fin && !(mx>=0 && mx<268 && my>=0 && my<85) && !InterfaceRTS.isMouseOverAnyButtonOrHud())recalculer(pointVise())
    if((a.statut==='calcul'||a.statut==='envoi') && Date.now()-a.heure>6000){
      a.statut='refus'; a.retour='Vérifie à nouveau le terrain'
    }
    fond(0,0,268,85,0xFF927C54)
    fond(1,1,266,83,0xF515202B)
    texte('CHANTIER',6,7,0xFFDB94)
    let plan=a.plan, stock=StockLocal.getOwnResources()
    let manque=plan && stock && (plan.bois>stock.wood || plan.minerai>stock.ore)
    a.rouge=!!manque || a.statut==='refus'
    if(plan){
      texte(plan.blocs.length+(plan.blocs.length===1?' bloc':' blocs'),66,7,0xF1F4F7)
      texte(plan.bois+' bois',127,7,stock && plan.bois>stock.wood?0xFC9379:0xFFDA8F)
      texte(plan.minerai+' minerai',180,7,stock && plan.minerai>stock.ore?0xFC9379:0xC5D8F3)
    }
    bouton('fermer','X',247,3,17,false,false)
    outils.forEach((s,i)=>bouton('m'+i,s,5+i*43,20,42,a.mode===i,false))
    bouton('precedent','<',5,38,19,false,false)
    bouton('suivant','>',149,38,19,false,false)
    if(a.mode===5){
      centre((a.modele+1)+'/20  '+modeles[a.modele],25,42,123,0xF4DFC0)
      bouton('tourner','Pivoter  '+(a.rot*90)+'°',172,38,90,false,false)
    }else{
      centre(matieres[a.mat].nom,25,42,123,0xF4DFC0)
      if(a.mode===0 || a.mode===2)centre('Haut. 1',172,42,90,0xABC1CE)
      else {
        bouton('moins','-',172,38,18,false,a.hauteur===1)
        centre('Haut. '+a.hauteur,191,42,52,0xDCE9F0)
        bouton('plus','+',244,38,18,false,a.hauteur===8)
      }
    }
    let conseil=deuxClics()?(a.depart?'Choisis le second point':'Choisis le premier point'):'Clique sur le terrain'
    if(a.fin)conseil='Vérification du terrain…'
    if(a.statut==='pret')conseil='Terrain libre • prêt à bâtir'
    if(a.statut==='envoi')conseil='Construction en cours…'
    if(a.statut==='refus')conseil=a.retour
    if(a.code && !plan)conseil='Tracé trop grand • réduis-le'
    if(a.info && Date.now()<a.jusqua)conseil=a.info
    if(font.width(conseil)>162)conseil=font.plainSubstrByWidth(conseil,155)+'…'
    texte(conseil,6,58,a.statut==='refus'?0xFF9A84:a.statut==='pret'?0x83E6B3:0xF2EDE3)
    let aide='Clic droit pour annuler'
    if(plan && stock && a.fin){
      let bois=stock.wood-plan.bois, minerai=stock.ore-plan.minerai
      if(manque){
        let absent=[]
        if(bois<0)absent.push((-bois)+' bois')
        if(minerai<0)absent.push((-minerai)+' minerai')
        aide='Manque '+absent.join(' et ')
      }else if(a.statut==='pret')aide='Reste '+bois+' bois • '+minerai+' minerai'
    }
    if(font.width(aide)>162)aide=font.plainSubstrByWidth(aide,155)+'…'
    texte(aide,6,71,manque?0xFFAB86:0xA7BECF)
    bouton('effacer','Effacer',168,62,43,false,!a.depart)
    bouton('ok',a.statut==='refus'?'Revoir':'Bâtir',213,62,49,a.statut==='pret',a.statut!=='pret'&&a.statut!=='refus')
  }finally{pose.popPose()}
}

function apercuMonde(e) {
  let a=atelier
  if(!a.ouvert || e.stage!=Etapes.AFTER_CUTOUT_BLOCKS || !a.volumes.length || !(Client.screen instanceof EcranRTS))return
  let valide=a.statut==='pret'
  let r=a.rouge?1:valide?0.25:0.38, v=a.rouge?0.25:0.95, b=a.rouge?0.18:valide?0.58:1
  if(!a.sansCouleur){
    try {
      let pinceau=Client.renderBuffers().bufferSource().getBuffer(TypeRendu.entityTranslucent(RenduRTS.WHITE_TEXTURE))
      a.volumes.forEach(box=>RenduRTS.drawSolidBox(e.poseStack,pinceau,box,null,r,v,b,0.28,RenduRTS.WHITE_TEXTURE))
    } catch(err) {
      a.sansCouleur=true
      console.warn('Aperçu en fil de fer : '+err)
    }
  }
  a.volumes.forEach(box=>RenduRTS.drawLineBox(e.poseStack,box,r,v,b,0.92))
}

global.atelierClient={
  dessiner:dessinerAtelier, monde:apercuMonde,
  appuyer(e) {
    if(!(e.screen instanceof EcranRTS) || (e.button!==0 && e.button!==1))return
    let cle=boutonSous(e.mouseX,e.mouseY)
    if(!cle && (!atelier.ouvert || InterfaceRTS.isMouseOverAnyButtonOrHud()))return
    e.setCanceled(true)
    atelier.capture=e.button
    if(atelier.statut==='envoi')return
    if(e.button===1){
      if(atelier.depart)effacerPlan()
      else basculer()
    }else if(cle)agir(cle)
    else choisirPoint()
  },
  relacher(e) {
    if(atelier.capture===e.button){atelier.capture=-1; e.setCanceled(true)}
  },
  glisser(e) {
    if(atelier.capture===e.button)e.setCanceled(true)
  },
  fermer(e) {
    if(e.screen instanceof EcranRTS){
      atelier.ouvert=false; atelier.capture=-1; atelier.boutons=[]
      effacerPlan()
    }
  },
  touche(e) {
    if(e.screen instanceof EcranRTS && e.keyCode===295){
      e.setCanceled(true); basculer()
    }
  },
  raccourci(e) {
    if(e.action!==1 || !Client.player || Client.screen)return
    if(e.key===295)Client.player.connection.sendCommand('village carte')
    if(e.key===296)Client.player.connection.sendCommand('village')
  }
}
