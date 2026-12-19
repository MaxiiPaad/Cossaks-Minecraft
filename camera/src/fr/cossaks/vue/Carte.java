package fr.cossaks.vue;

import com.mojang.blaze3d.platform.Window;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.world.level.ClipContext;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.client.event.InputEvent;
import net.minecraftforge.client.event.ScreenEvent;
import net.minecraftforge.client.event.RenderHandEvent;
import net.minecraftforge.client.event.RenderGuiEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;
import org.joml.Matrix4f;
import static org.lwjgl.glfw.GLFW.*;

/** Client uniquement. Aucune téléportation, modification de partie ou de mode de jeu. */
@Mod.EventBusSubscriber(modid="cossaks_vue", value=Dist.CLIENT)
public final class Carte extends Screen {
    public static final float PENTE = 40f;
    private static final double COS = Math.cos(Math.toRadians(PENTE));
    private static final double SIN = Math.sin(Math.toRadians(PENTE));
    private static final double RECUL = 38;
    public float cap = -135;
    private double centreX, centreY, centreZ;
    private float hauteur = 29;
    private long dernier = System.nanoTime();
    private BlockPos cible;

    public Carte() {
        super(Component.m_237113_("Vue de la colonie"));
        recentrer();
    }

    private static Minecraft jeu() { return Minecraft.m_91087_(); }
    public static Carte active() { return jeu().f_91080_ instanceof Carte vue ? vue : fenetre != null && jeu().f_91080_ == fenetre ? fond : null; }

    // Limiter la projection aux fenêtres BlockUI ouvertes depuis cette carte.
    private static Carte fond;
    private static Screen fenetre;
    @SubscribeEvent
    public static void ouverture(ScreenEvent.Opening e) {
        Carte precedente = active();
        Screen suite = e.getNewScreen();
        if (precedente != null && suite != null &&
            suite.getClass().getName().equals("com.ldtteam.blockui.BOScreen")) {
            fond = precedente;
            fenetre = suite;
        } else {
            fond = null;
            fenetre = null;
        }
    }

    @SubscribeEvent
    public static void touche(InputEvent.Key event) {
        if (event.getAction()!=GLFW_PRESS || event.getKey()!=GLFW_KEY_F12) return;
        Minecraft mc=jeu();
        if (mc.f_91074_==null || mc.f_91073_==null) return;
        if (mc.f_91080_==null) mc.m_91152_(new Carte());
        else if (active()!=null) mc.m_91152_(null);
    }

    @SubscribeEvent
    public static void bras(RenderHandEvent event) {
        if (active()!=null) event.setCanceled(true);
    }

    @SubscribeEvent
    public static void masquerBarre(RenderGuiEvent.Pre event) {
        if (active()!=null) event.setCanceled(true);
    }

    public void recentrer() {
        centreX=jeu().f_91074_.m_20185_();
        centreY=jeu().f_91074_.m_20186_();
        centreZ=jeu().f_91074_.m_20189_();
    }
    public void cadrer(int x,int y,int z) { centreX=x+.5; centreY=y+.5; centreZ=z+.5; deplacer(0,0); }
    public void tourner(int sens) { cap=(cap+45*sens)%360; }
    public void zoomer(double delta) {
        hauteur=(float)Math.max(10, Math.min(54, hauteur*Math.pow(.86,delta)));
    }
    private double sinCap() { return Math.sin(Math.toRadians(cap)); }
    private double cosCap() { return Math.cos(Math.toRadians(cap)); }
    public double oeilX() { return centreX + RECUL * sinCap() * COS; }
    public double oeilY() { return centreY + RECUL * SIN; }
    public double oeilZ() { return centreZ - RECUL * cosCap() * COS; }

    private float largeur() {
        Window fenetre=jeu().m_91268_();
        return hauteur*fenetre.m_85441_()/Math.max(1,fenetre.m_85442_());
    }
    public Matrix4f projection() {
        float w=largeur()/2, h=hauteur/2;
        return new Matrix4f().setOrtho(-w,w,-h,h,.05f,350);
    }

    // Dans la projection orthographique le curseur déplace l'origine du rayon.
    private BlockPos viser(int mx,int my) {
        double u=(mx/(double)f_96543_-.5)*largeur();
        double v=(.5-my/(double)f_96544_)*hauteur;
        double x=oeilX()-cosCap()*u-sinCap()*SIN*v;
        double y=oeilY()+COS*v;
        double z=oeilZ()-sinCap()*u+cosCap()*SIN*v;
        Vec3 depart=new Vec3(x,y,z);
        Vec3 fin=new Vec3(x-135*sinCap()*COS,y-135*SIN,z+135*cosCap()*COS);
        BlockHitResult hit=jeu().f_91073_.m_45547_(new ClipContext(depart,fin,
            ClipContext.Block.OUTLINE,ClipContext.Fluid.NONE,jeu().f_91074_));
        return hit.m_6662_()==HitResult.Type.BLOCK ? hit.m_82425_() : null;
    }
    public static BlockPos curseur() { return active()==null?null:active().cible; }
    private void deplacer(double droite,double haut) {
        centreX-=cosCap()*droite+sinCap()*haut;
        centreZ+=cosCap()*haut-sinCap()*droite;
        double x=jeu().f_91074_.m_20185_(), z=jeu().f_91074_.m_20189_();
        centreX=Math.max(x-56,Math.min(x+56,centreX));
        centreZ=Math.max(z-56,Math.min(z+56,centreZ));
    }
    private int touche(int a, int b, int c) {
        long w=jeu().m_91268_().m_85439_();
        return (glfwGetKey(w,a)==GLFW_PRESS||glfwGetKey(w,b)==GLFW_PRESS||glfwGetKey(w,c)==GLFW_PRESS)?1:0;
    }
    @Override public boolean m_7043_() { return false; } // isPauseScreen
    @Override public void m_88315_(GuiGraphics g,int mx,int my,float delta) {
        if (jeu().f_91074_==null || jeu().f_91073_==null) return;
        long now=System.nanoTime();
        double pas=Math.min(.09,(now-dernier)*1e-9)*hauteur*.73;
        dernier=now;
        cible=viser(mx,my);
        deplacer(pas*(touche(GLFW_KEY_RIGHT,68,68)-touche(GLFW_KEY_LEFT,65,81)),
                 pas*(touche(GLFW_KEY_UP,87,90)-touche(GLFW_KEY_DOWN,83,83)));
    }
    @Override public boolean m_6050_(double x,double y,double amount) {
        zoomer(amount);
        return true;
    }
    @Override public boolean m_6375_(double x,double y,int button) {
        return button==GLFW_MOUSE_BUTTON_MIDDLE || super.m_6375_(x,y,button);
    }
    @Override public boolean m_7979_(double x,double y,int button,double dx,double dy) {
        if (button!=GLFW_MOUSE_BUTTON_MIDDLE) return false;
        deplacer(-dx*largeur()/f_96543_,dy*hauteur/(SIN*f_96544_));
        return true;
    }
    @Override public boolean m_7933_(int key,int scan,int mods) {
        if (key==GLFW_KEY_E || key==GLFW_KEY_C) {tourner(key==GLFW_KEY_E?1:-1);return true;}
        if (key==GLFW_KEY_SPACE) {recentrer();return true;}
        return super.m_7933_(key,scan,mods);
    }
}
