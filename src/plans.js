// Géométrie pure, incorporée côté client et côté serveur par build.py.
// Une demande contient uniquement 10 entiers. Le serveur régénère tout le plan.
const matieres = [
  {nom:'Planches', id:'minecraft:oak_planks', bois:1, minerai:0},
  {nom:'Pierre', id:'minecraft:stone_bricks', bois:0, minerai:1},
  {nom:'Bûches', id:'minecraft:oak_log', bois:4, minerai:0},
  {nom:'Verre', id:'minecraft:glass', bois:0, minerai:2}
]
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
  if (mode<0 || mode>=outils.length || mat<0 || mat>=matieres.length || h<1 || h>8 ||
      modele<0 || modele>=modeles.length || rot<0 || rot>3 || Math.abs(ax)>29999900 ||
      Math.abs(az)>29999900 || ay < -63 || ay>319 || Math.abs(dx)>31 || Math.abs(dz)>31) return null
  let cells = {}, exces = false, n = 0
  function pose(x,y,z,m) {
    if (exces) return
    if (mode === 5) {
      for (let i=0; i<rot; i++) { let ex=x; x=-z; z=ex }
    }
    let cle = x+','+y+','+z
    if (!cells[cle] && ++n > 256) { exces=true; return }
    cells[cle] = [ax+x,ay+y,az+z,m]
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
  let blocs=[],bois=0,minerai=0,colonnes={},haut=0
  Object.keys(cells).forEach(cle=>{
    let b=cells[cle], m=matieres[b[3]]
    blocs.push(b)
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
      pose(-a,i,0,id===1?2:1); pose(a,i,0,id===1?2:1)
      if(id===2 && i===3){pose(-2,i,0,1);pose(2,i,0,1)}
    }
    rectangle(-a,a,0,0,hauteur,id===1?0:1)
    if(id===2)rectangle(-1,1,0,0,hauteur+1,1)
  } else if(id<5) {
    for(let x=-4;x<=4;x++) for(let y=0;y<(id===3?2:3)+(x%2===0?1:0);y++) pose(x,y,0,id===3?(x%2===0?2:0):1)
  } else if(id<10) {
    let a=[2,3,1,2,3][id-5], haut=[5,3,5,3,6][id-5]
    for(let x=-a;x<=a;x++)for(let z=-a;z<=a;z++){
      let bord=Math.abs(x)===a || Math.abs(z)===a, coin=Math.abs(x)===a && Math.abs(z)===a
      if(bord)for(let y=0;y<haut;y++){
        if(z===-a && x===0 && y<2)continue
        if(id===7 && !coin)continue
        if(y===haut-2 && (x===0 || z===0))continue
        pose(x,y,z,id===7?2:id===8?0:1)
      }
      if(!(x===0 && z===0)) pose(x,haut,z,0)
      if(bord && (x+z)%2===0)pose(x,haut+1,z,id===7?0:1)
    }
  } else if(id<15) {
    let a=[1,2,2,3,2][id-10], b=[2,2,4,3,3][id-10], hauteur=id===13?4:3
    for(let x=-a;x<=a;x++) for(let z=-b;z<=b;z++){
      if(Math.abs(x)!==a && Math.abs(z)!==b)continue
      let coin=Math.abs(x)===a && Math.abs(z)===b
      for(let y=0;y<hauteur;y++){
        if(z===-b && Math.abs(x)<(id>=13?2:1) && y<(id===13?3:2))continue
        let vitre=y===1 && (x===0 || z===0 || (id===12 && Math.abs(z)===2))
        pose(x,y,z,coin?2:vitre?3:(y===0 || id===14)?1:0)
      }
      if(Math.abs(z)===b)for(let y=0;y<a-Math.abs(x);y++)pose(x,hauteur+y,z,0)
    }
    for(let x=-a;x<=a;x++)rectangle(x,x,-b,b,hauteur+a-Math.abs(x),0)
  } else {
    let a=[3,2,2,1,2][id-15], b=[2,1,1,1,2][id-15], haut=id===17?2:3
    for(let x=-a;x<=a;x+=2*a)for(let z=-b;z<=b;z+=2*b)for(let y=0;y<haut;y++)pose(x,y,z,2)
    if(id===16)rectangle(-a+1,a-1,-b,-b,0,0)
    if(id===17)rectangle(-a,a,b,b,0,2)
    if(id===18){rectangle(-1,1,-1,1,0,1);pose(0,0,0,3)}
    if(id===19)rectangle(-a,a,-b,b,0,1)
    rectangle(-a,a,-b,b,haut,0)
    if(id===15 || id===19)rectangle(1-a,a-1,1-b,b-1,haut+1,id===19?3:0)
  }
}
