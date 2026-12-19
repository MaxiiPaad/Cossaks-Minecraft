// Géométrie pure, incorporée côté client et côté serveur par build.py.
// Une demande contient uniquement 10 entiers. Le serveur régénère tout le plan.
const matieres = [
  {nom:'Planches', id:'minecraft:oak_planks', bois:1, minerai:0},
  {nom:'Pierre', id:'minecraft:stone_bricks', bois:0, minerai:1},
  {nom:'Bûches', id:'minecraft:oak_log', bois:4, minerai:0},
  {nom:'Verre', id:'minecraft:glass', bois:0, minerai:2, partiel:true},
  {nom:'Sapin', id:'minecraft:spruce_planks', bois:1, minerai:0},
  {nom:'Briques', id:'minecraft:bricks', bois:0, minerai:2},
  {nom:'Pavés', id:'minecraft:cobblestone', bois:0, minerai:1},
  {nom:'Enduit', id:'minecraft:white_terracotta', bois:0, minerai:1},
  {nom:'Tuile', id:'minecraft:brick_stairs', bois:0, minerai:2, sens:true, partiel:true},
  {nom:'Toit', id:'minecraft:spruce_stairs', bois:1, minerai:0, sens:true, partiel:true},
  {nom:'Ardoise', id:'minecraft:deepslate_tile_stairs', bois:0, minerai:2, sens:true, partiel:true},
  {nom:'Dalle', id:'minecraft:spruce_slab', bois:1, minerai:0, partiel:true},
  {nom:'Couronne', id:'minecraft:stone_brick_slab', bois:0, minerai:1, partiel:true},
  {nom:'Porte', id:'minecraft:spruce_door', bois:2, minerai:0, sens:true, partiel:true},
  {nom:'Haut de porte', id:'minecraft:spruce_door', bois:0, minerai:0, sens:true, partiel:true},
  {nom:'Volet', id:'minecraft:spruce_trapdoor', bois:2, minerai:0, sens:true, partiel:true},
  {nom:'Lanterne', id:'minecraft:lantern', bois:0, minerai:4, partiel:true},
  {nom:'Faîte', id:'minecraft:brick_slab', bois:0, minerai:1, partiel:true},
  {nom:'Poutre', id:'minecraft:stripped_spruce_log', bois:4, minerai:0},
  {nom:'Feu', id:'minecraft:lantern', bois:0, minerai:4, partiel:true}
]
const limiteBlocs=384
const paletteLibre=8
const familles=['Murs','Tours','Maisons','Marché']
const remplacables=['minecraft:air','minecraft:cave_air','minecraft:grass','minecraft:fern','minecraft:snow']
const appuis=['minecraft:grass_block','minecraft:dirt','minecraft:gravel','minecraft:stone',
  'minecraft:sand','minecraft:coarse_dirt','minecraft:dirt_path','minecraft:podzol',
  'minecraft:granite','minecraft:andesite','minecraft:diorite','minecraft:deepslate',
  'minecraft:cobblestone','minecraft:sandstone','minecraft:moss_block','minecraft:terracotta',
  'minecraft:snow_block','minecraft:packed_mud','minecraft:bricks'].concat(matieres.filter(m=>!m.partiel).map(m=>m.id))
const outils = ['Bloc', 'Mur', 'Sol', 'Enclos', 'Tour', 'Plans']
const modeles = [
  'Porte du bourg', 'Portillon', 'Grande arche', 'Palissade', 'Mur crénelé',
  'Tour de guet', 'Bastion', 'Mirador', 'Poste de garde', 'Donjon',
  'Cabane', 'Maison', 'Longère', 'Grange', 'Atelier',
  'Halle', 'Étal', 'Abri à bois', 'Puits', 'Kiosque'
]

function tracerPlan(req) {
  if (!Array.isArray(req) || req.length !== 10 || req.some(n => typeof n !== 'number' || !isFinite(n) || Math.floor(n) !== n)) return null
  let mode=req[0], mat=req[1], h=req[2], modele=req[3], rot=req[4]
  let ax=req[5], ay=req[6], az=req[7], dx=req[8]-ax, dz=req[9]-az
  if (mode<0 || mode>=outils.length || mat<0 || mat>=paletteLibre || h<1 || h>8 ||
      modele<0 || modele>=modeles.length || rot<0 || rot>3 || Math.abs(ax)>29999900 ||
      Math.abs(az)>29999900 || ay < -63 || ay>319 || Math.abs(dx)>31 || Math.abs(dz)>31) return null
  let cells = {}, exces = false, n = 0
  function pose(x,y,z,m,sens) {
    if (exces) return
    if (mode === 5) {
      for (let i=0; i<rot; i++) { let ex=x; x=-z; z=ex }
    }
    let cle = x+','+y+','+z
    if (!cells[cle] && ++n > limiteBlocs) { exces=true; return }
    let bloc = [ax+x,ay+y,az+z,m]
    if(matieres[m].sens)bloc.push(((sens||0)+rot)%4)
    cells[cle] = bloc
  }
  function colonne(x,z) {
    for(let i=0;i<h;i++) pose(x,i,z,mat)
  }
  if(mode===0) pose(0,0,0,mat)
  if(mode===1) {
    let longueur=Math.max(Math.abs(dx),Math.abs(dz))
    for(let i=0;i<=longueur;i++) colonne(Math.round(dx*i/(longueur||1)),Math.round(dz*i/(longueur||1)))
  }
  if(mode===2 || mode===3) {
    for(let x=Math.min(dx,0);x<=Math.max(dx,0);x++) {
      for(let z=Math.min(dz,0);z<=Math.max(dz,0);z++) {
        if(mode===2) pose(x,0,z,mat)
        else if(x===0 || z===0 || x===dx || z===dz) colonne(x,z)
      }
    }
  }
  if(mode===4) {
    let r=Math.max(1,Math.round(Math.sqrt(dx*dx+dz*dz)))
    if(r>12) return null
    for(let i=-r;i<=r;i++){
      let j=Math.round(Math.sqrt(r*r-i*i))
      colonne(i,j); colonne(i,-j); colonne(j,i); colonne(-j,i)
    }
  }
  if(mode===5) modeleVillage(modele,pose)
  if(exces || !n) return null
  return composer(Object.keys(cells).map(cle=>cells[cle]),ay)
}

function composer(blocs,ay) {
  let bois=0,minerai=0,colonnes={},haut=0
  blocs.forEach(b=>{
    let m=matieres[b[3]]
    bois+=m.bois
    minerai+=m.minerai
    haut=Math.max(haut,b[1]-ay+1)
    let id=b[0]+','+b[2]
    let c=colonnes[id]
    if(!c) colonnes[id]=[b[0],b[1],b[2],b[1]]
    else { c[1]=Math.min(c[1],b[1]); c[3]=Math.max(c[3],b[1]) }
  })
  return {blocs:blocs,bois:bois,minerai:minerai,haut:haut,colonnes:Object.keys(colonnes).map(k=>colonnes[k])}
}

function modeleVillage(id,pose) {
  // 0 planches, 1 pierre, 2 bûches, 3 verre. L'origine est le centre du plan.
  function rectangle(x1,x2,z1,z2,y,m) {
    for(let x=x1;x<=x2;x++) for(let z=z1;z<=z2;z++) pose(x,y,z,m)
  }
  if(id===0) {
    // Même porte que le plan Create livré dans le pack.
    for(let z=-1;z<=1;z+=2) {
      for(let x=-3;x<=3;x++) {
        if(Math.abs(x)>=2)for(let y=0;y<3;y++) pose(x,y,z,1)
        pose(x,3,z,1)
        if(x%2!==0)pose(x,4,z,1)
      }
    }
    for(let x=-3;x<=3;x++){
      pose(x,3,0,0)
      if(Math.abs(x)===3){
        for(let y=0;y<3;y++)pose(x,y,0,0)
        pose(x,4,0,1)
      }
      if(Math.abs(x)===2)pose(x,2,0,0)
    }
    pose(0,4,0,0)
  } else if(id<3) {
    let a=id===1?1:3, hauteur=id===1?2:4
    for(let i=0;i<hauteur;i++){
      pose(-a,i,0,id===1?18:1); pose(a,i,0,id===1?18:1)
      if(id===2 && i===3){pose(-2,i,0,1);pose(2,i,0,1)}
    }
    rectangle(-a,a,0,0,hauteur,id===1?4:1)
    rectangle(-a-1,a+1,0,0,hauteur+1,id===1?11:12)
    if(id===2)for(let x=-3;x<=3;x+=3)pose(x,hauteur+1,0,1)
  } else if(id<5) {
    for(let x=-4;x<=4;x++) {
      let haut=(id===3?2:3)+(x%2===0?1:0)
      for(let y=0;y<haut;y++)pose(x,y,0,id===3?(x%2===0?18:4):(y===0?6:1))
      if(id===4 && x%2===0)pose(x,haut,0,12)
    }
  } else if(id<10) {
    let a=[2,3,1,2,3][id-5], haut=[5,3,5,4,7][id-5]
    for(let x=-a;x<=a;x++)for(let z=-a;z<=a;z++){
      let bord=Math.abs(x)===a || Math.abs(z)===a, coin=Math.abs(x)===a && Math.abs(z)===a
      if(bord)for(let y=0;y<haut;y++){
        if(id===7 && !coin)continue
        if(z===-a && x===0 && y<2){ pose(x,y,z,13+y);continue }
        if(y===haut-2 && (x===0 || z===0))continue
        pose(x,y,z,id===7?18:id===8?(coin?18:y===0?6:7):(coin || y===0?6:1))
      }
      if(!(x===0 && z===0)) pose(x,haut,z,bord&&id!==7?1:4)
      if(bord)pose(x,haut+1,z,(x+z)%2===0?(id===7?4:1):(id===7?11:12))
    }
    if(id===7 || id===8) {
      for(let x of [-a,a])for(let z of [-a,a])pose(x,haut+2,z,18)
      toiture(a,a,haut+3,id===7?9:10)
    }else{
      pose(-a,haut+2,a,19)
      pose(a,haut+2,-a,19)
    }
  } else if(id<15) {
    let a=[2,3,2,3,3][id-10], b=[2,2,4,3,3][id-10], h=id===13?5:4
    for(let x=-a;x<=a;x++)for(let z=-b;z<=b;z++){
      if(Math.abs(x)!==a && Math.abs(z)!==b)continue
      let coin=Math.abs(x)===a && Math.abs(z)===b
      for(let y=0;y<h;y++) {
        if(z===-b && x===0 && y<2 && id!==13){pose(x,y,z,13+y);continue}
        if(id===13 && z===-b && Math.abs(x)<2 && y<3)continue
        let vitre=(y===1||y===2) && (Math.abs(x)===a?(z===0 || (b===4 && Math.abs(z)===2)):(z===b && x===0 || a===3 && Math.abs(x)===2))
        let mur=id===10?0:id===13?4:id===14?5:7
        pose(x,y,z,coin?18:y===0?6:y===h-1?4:vitre?3:x===0&&z===-b?18:mur)
      }
      if(Math.abs(z)===b)for(let y=0;y<a-Math.abs(x);y++)pose(x,h+y,z,x===0?(y===1?3:18):id===13?4:7)
    }
    toiture(a,b,h,id===11 || id===14?8:9)
    // Volets ouverts, appliqués contre les murs latéraux.
    if(id!==13)for(let cote of [-1,1])for(let z of [-1,1])for(let y=1;y<=2;y++)pose(cote*(a+1),y,z,15,cote===1?1:3)
    if(id!==13) {
      for(let y=h-1;y<=h+a;y++)pose(a-1,y,b-1,5)
      pose(a-1,h+a+1,b-1,17)
      pose(0,h-2,-b-1,16)
      pose(0,h-1,-b-1,4)
    }
  } else {
    let a=[3,2,2,1,2][id-15], b=[2,1,1,1,2][id-15], haut=id===17?2:3
    for(let x=-a;x<=a;x+=2*a)for(let z=-b;z<=b;z+=2*b)for(let y=0;y<haut;y++)pose(x,y,z,18)
    if(id===16)rectangle(-a+1,a-1,-b,-b,0,0)
    if(id===17)rectangle(-a,a,b,b,0,2)
    if(id===18){rectangle(-1,1,-1,1,0,1);pose(0,0,0,3)}
    if(id===19)rectangle(-a,a,-b,b,0,1)
    if(id===15 || id===18 || id===19) {
      for(let z of [-b,b]) rectangle(-a,a,z,z,haut-1,4)
      toiture(a,b,haut,id===19?10:9)
      if(id===15 || id===19)pose(0,haut-2,-b,16)
    }else {
      rectangle(-a,a,-b,b,haut,0)
      for(let x=-a;x<=a;x++)pose(x,haut,-b-1,id===16 && x%2===0?5:11)
    }
  }
  function toiture(a,b,h,m){
    for(let x=-a-1;x<=a+1;x++)for(let z=-b-1;z<=b+1;z++){
      let y=h+a-Math.abs(x)
      if(x===0)pose(x,y,z,m===8?17:11)
      else pose(x,y,z,m,x<0?1:3)
    }
  }
}

// Les deux côtés ajoutent le même soubassement payant dans les creux.
// Aucune excavation. Un dénivelé trop important reste indiqué en rouge.
function asseoir(plan,base,lire){
  let ajouts=[], erreurs={}
  for(let col of plan.colonnes){
    let x=col[0],z=col[2]
    if(col[1]!==base)continue
    for(let d=1;d<=3;d++){
      let y=base-d, sol=y< -64?'':lire(x,y,z)
      if(appuis.indexOf(sol)>=0)break
      if(d===3 || remplacables.indexOf(sol)<0){
        erreurs[x+','+base+','+z]=true
        break
      }
      ajouts.push([x,y,z,6])
    }
  }
  if(ajouts.length+plan.blocs.length>limiteBlocs)return null
  let resultat=ajouts.length?composer(ajouts.reverse().concat(plan.blocs),base):plan
  resultat.defauts=erreurs
  resultat.fondations=ajouts.length
  return resultat
}
