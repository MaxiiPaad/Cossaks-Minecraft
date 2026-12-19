package fr.cossaks.vue.mix;

import fr.cossaks.vue.Carte;
import net.minecraft.client.Camera;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.level.BlockGetter;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = Camera.class, remap = false)
abstract class PositionCamera {
    @Shadow protected abstract void m_90572_(float yaw, float pitch);
    @Shadow protected abstract void m_90584_(double x, double y, double z);
    @Shadow private boolean f_90560_; // detached

    @Inject(method = "m_90575_", at = @At("RETURN"))
    private void cossaks$placer(BlockGetter level, Entity entity, boolean thirdPerson, boolean mirror,
                                 float delta, CallbackInfo info) {
        Carte vue = Carte.active();
        if (vue == null) return;
        f_90560_ = true;
        m_90572_(vue.cap, Carte.PENTE);
        m_90584_(vue.oeilX(), vue.oeilY(), vue.oeilZ());
    }
}
