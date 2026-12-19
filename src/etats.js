// Ce même constructeur d'états est utilisé pour les maquettes et la pose.
let cacheEtats={}
function etatBloc(b) {
  let index=b[3], m=matieres[index], cle=index+'-'+(b[4]||0)
  if(cacheEtats[cle])return cacheEtats[cle]
  let props=Java.loadClass('net.minecraft.world.level.block.state.properties.BlockStateProperties')
  let etat=Block.getBlock(m.id).defaultBlockState()
  if(m.sens) {
    let dir=Java.loadClass('net.minecraft.core.Direction')
    etat=etat.setValue(props.HORIZONTAL_FACING,[dir.NORTH,dir.EAST,dir.SOUTH,dir.WEST][b[4]])
  }
  if(index===14) {
    let moitie=Java.loadClass('net.minecraft.world.level.block.state.properties.DoubleBlockHalf')
    etat=etat.setValue(props.DOUBLE_BLOCK_HALF,moitie.UPPER)
  }
  if(index===15)etat=etat.cycle(props.OPEN)
  if(index===16)etat=etat.cycle(props.HANGING)
  cacheEtats[cle]=etat
  return etat
}
