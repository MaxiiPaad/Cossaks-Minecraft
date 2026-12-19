package fr.cossaks.vue;

import com.mojang.blaze3d.vertex.BufferBuilder;
import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.renderer.LevelRenderer;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.block.model.BakedQuad;
import net.minecraft.client.renderer.texture.TextureAtlas;
import net.minecraft.client.resources.model.BakedModel;
import net.minecraft.core.Direction;
import net.minecraft.util.RandomSource;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;
import net.minecraftforge.client.event.RenderLevelStageEvent;
import net.minecraftforge.client.extensions.IForgeVertexConsumer;
import org.joml.Quaternionf;

/** Les modèles proviennent du jeu et de ses packs de ressources. Pas de texture intégrée. */
public final class Maquette {
    private static final MultiBufferSource.BufferSource SOURCE =
        MultiBufferSource.m_109898_(new BufferBuilder(262144));
    private static final int ECLAIRAGE=0xF000F0, NEUTRE=0xA0000;
    private static final Direction[] DIRECTIONS=Direction.values();
    private record Point(int x,int y,int z) {}
    private record Cellule(BlockState etat,boolean plein,boolean obstacle) {}
    private record Objet(Point p, List<BakedQuad> faces) {}
    private final Map<Point,Cellule> blocs=new HashMap<>();
    private final List<Objet> objets=new ArrayList<>();
    private final List<AABB> erreurs=new ArrayList<>();
    private final List<AABB> traits=new ArrayList<>();
    private int xmin=30000000,ymin=400,zmin=30000000,xmax=-30000000,ymax=-100,zmax=-30000000;
    private boolean pret;

    public void ajouter(int x,int y,int z,BlockState etat,boolean plein,boolean obstacle) {
        blocs.put(new Point(x,y,z),new Cellule(etat,plein,obstacle));
        xmin=Math.min(xmin,x); ymin=Math.min(ymin,y); zmin=Math.min(zmin,z);
        xmax=Math.max(xmax,x+1); ymax=Math.max(ymax,y+1); zmax=Math.max(zmax,z+1);
        pret=false;
    }

    private void assembler() {
        if (pret) return;
        objets.clear(); erreurs.clear(); traits.clear();
        var moteur=Minecraft.m_91087_().m_91289_();
        RandomSource hasard=RandomSource.m_216335_(42);
        for (var entry:blocs.entrySet()) {
            Point p=entry.getKey();
            Cellule bloc=entry.getValue();
            int x=p.x,y=p.y,z=p.z;
            if (bloc.obstacle) {
                erreurs.add(new AABB(x-.012,y-.012,z-.012,x+1.012,y+1.012,z+1.012));
                continue;
            }
            BakedModel modele=moteur.m_110910_(bloc.etat);
            List<BakedQuad> faces=new ArrayList<>(modele.m_213637_(bloc.etat,null,hasard));
            for (Direction d:DIRECTIONS) {
                int dx=d.m_122429_(),dy=d.m_122430_(),dz=d.m_122431_();
                Cellule autre=blocs.get(new Point(x+dx,y+dy,z+dz));
                if (y==ymin && dy==0 && autre==null) {
                    double a=x+(dx==1?1:0),b=z+(dz==1?1:0);
                    traits.add(new AABB(a,y+.017,b,a+Math.abs(dz),y+.025,b+Math.abs(dx)));
                }
                if (autre!=null && autre.plein && !autre.obstacle) continue;
                faces.addAll(modele.m_213637_(bloc.etat,d,hasard));
            }
            if (!faces.isEmpty()) objets.add(new Objet(p,faces));
        }
        pret=true;
    }

    private void dessiner(PoseStack pose,float alpha,int dx,int dy,int dz) {
        assembler();
        if (objets.isEmpty()) return;
        // Une seule passe pour toutes les faces visibles, avec tri des transparences.
        var type=RenderType.m_110470_(TextureAtlas.f_118259_);
        VertexConsumer v=SOURCE.m_6299_(type);
        try {
            for (Objet o:objets) {
                pose.m_85836_();
                try {
                    pose.m_85837_((double)o.p.x-dx,(double)o.p.y-dy,(double)o.p.z-dz);
                    for (BakedQuad q:o.faces) {
                        ((IForgeVertexConsumer)v).putBulkData(pose.m_85850_(),q,1,1,1,alpha,ECLAIRAGE,NEUTRE,true);
                    }
                } finally { pose.m_85849_(); }
            }
        } finally { SOURCE.m_109911_(); }
    }

    public void monde(RenderLevelStageEvent e, boolean valide, boolean empreinte) {
        if (e.getStage()!=RenderLevelStageEvent.Stage.AFTER_CUTOUT_BLOCKS || blocs.isEmpty()) return;
        PoseStack pose=e.getPoseStack();
        Vec3 v=e.getCamera().m_90583_();
        pose.m_85836_();
        try {
            // Les écarts sont calculés en double pour conserver la précision loin du point de départ.
            pose.m_85837_(xmin-v.f_82479_,ymin-v.f_82480_,zmin-v.f_82481_);
            if (!empreinte) dessiner(pose,.82f,xmin,ymin,zmin);
            else assembler();
            var lignes=SOURCE.m_6299_(RenderType.m_110504_());
            for (AABB b:traits) {
                LevelRenderer.m_109646_(pose,lignes,b.m_82386_(-xmin,-ymin,-zmin),
                    valide?.44f:1f,valide?1f:.81f,valide?.65f:.43f,.94f);
            }
            for (AABB b:erreurs) LevelRenderer.m_109646_(pose,lignes,
                b.m_82386_(-xmin,-ymin,-zmin),1f,.12f,.06f,1f);
            SOURCE.m_109911_();
        } finally { pose.m_85849_(); }
    }

    public void miniature(GuiGraphics g,int x,int y,int taille) {
        if (blocs.isEmpty()) return;
        g.m_280262_();
        PoseStack pose=g.m_280168_();
        pose.m_85836_();
        try {
            float dim=(xmax-xmin+zmax-zmin)*.7071f;
            float k=taille/Math.max(dim,.84f*(ymax-ymin)+.55f*dim);
            pose.m_85837_(x,y,80d);
            pose.m_85841_(k,-k,k);
            pose.m_252781_(new Quaternionf().rotateX(.56f).rotateY(2.42f));
            pose.m_85837_((xmin-xmax)*.5,(ymin-ymax)*.5,(zmin-zmax)*.5);
            dessiner(pose,1,xmin,ymin,zmin);
        } finally {pose.m_85849_();}
    }

    public static void texte(GuiGraphics g,String texte,int x,int y,int couleur) {
        g.m_280488_(Minecraft.m_91087_().f_91062_,texte,x,y,couleur);
    }
    public static void icone(GuiGraphics g,ItemStack pile,int x,int y) { g.m_280480_(pile,x,y); }
}
