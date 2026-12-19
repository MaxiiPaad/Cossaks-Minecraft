// Forge enregistre ses écouteurs au premier chargement. Les fonctions d’affichage
// restent dans client_scripts pour pouvoir les recharger sans doubler les clics.
if (Platform.isClientEnvironment()) {
  let ecouter = (evenement, nom) => {
    ForgeEvents.onEvent('net.minecraftforge.client.event.' + evenement, e => {
      let ui = global.atelierClient
      if (ui && ui[nom]) ui[nom](e)
    })
  }
  ecouter('ScreenEvent$Render$Post', 'dessiner')
  ecouter('ScreenEvent$MouseButtonPressed$Pre', 'appuyer')
  ecouter('ScreenEvent$MouseButtonReleased$Pre', 'relacher')
  ecouter('ScreenEvent$MouseDragged$Pre', 'glisser')
  ecouter('ScreenEvent$Closing', 'fermer')
  ecouter('ScreenEvent$KeyPressed$Pre', 'touche')
  ecouter('RenderLevelStageEvent', 'monde')
  ecouter('InputEvent$Key', 'raccourci')
}
