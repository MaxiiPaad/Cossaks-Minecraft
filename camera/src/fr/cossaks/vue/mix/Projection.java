package fr.cossaks.vue.mix;

import fr.cossaks.vue.Carte;
import net.minecraft.client.renderer.GameRenderer;
import org.joml.Matrix4f;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(value = GameRenderer.class, remap = false)
abstract class Projection {
    @Inject(method = "m_253088_", at = @At("HEAD"), cancellable = true)
    private void cossaks$projection(double fov, CallbackInfoReturnable<Matrix4f> retour) {
        Carte vue = Carte.active();
        if (vue != null) retour.setReturnValue(vue.projection());
    }
}
