"""Create the editable landscape library and its compact static web meshes.
Run blender -b --factory-startup --python-exit-code 1 -P landscape.py
"""
from math import cos, sin, tau, pi
from pathlib import Path
from random import Random
from struct import pack
from base64 import b64encode
import bpy
import json

base=Path(__file__).resolve().parent
out=base.parent/'dist'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=Random(2311)
library={}
verts,faces,tones=[],[],[]

def vertex(x,y,z,value):
    tones.append(tuple(min(255,int(255*v)) for v in value))
    verts.append((x,-z,y))
    return len(verts)-1

def band(n,profile,shape,tint):
    rings=[]
    for j,(r,h) in enumerate(profile):
        loop=[]
        for k in range(1 if r==0 else n):
            a=tau*k/n
            x,y,z=shape(a,h,r,j)
            loop.append(vertex(x,y,z,tint(a,h,r,j)))
        if rings:
            prev=rings[-1]
            for k in range(n):
                # Increasing angle in XZ viewed from above is clockwise.
                face=[prev[k%len(prev)],loop[k%len(loop)],loop[(k+1)%len(loop)],prev[(k+1)%len(prev)]]
                faces.append(list(dict.fromkeys(face)))
        rings.append(loop)

def save(name,color):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    mesh.validate()
    for p in mesh.polygons:p.use_smooth=True
    colors=mesh.color_attributes.new(name='Shade',type='FLOAT_COLOR',domain='POINT')
    for i,(r,g,b) in enumerate(tones):colors.data[i].color=(r/255,g/255,b/255,1)
    asset=bpy.data.objects.new(name,mesh)
    asset.location=(len(library)%4*3.5,len(library)//4*3.5,0)
    bpy.context.collection.objects.link(asset)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*color,1)
    mesh.materials.append(mat)
    mesh.calc_loop_triangles()
    def encode(fmt,rows):
        return b64encode(b''.join(pack('<'+fmt,*row) for row in rows)).decode()
    library[name]=[encode('3h',((round(x*4096),round(z*4096),round(-y*4096)) for x,y,z in verts)),
                   encode('3H',[t.vertices for t in mesh.loop_triangles]),encode('3B',tones)]
    print(name,len(verts),len(mesh.loop_triangles))
    verts.clear()
    faces.clear()
    tones.clear()

def puff(cx,cy,cz,rx,ry,rz,n=12,seed=0,amount=1):
    profile=[(0,-1),(.68,-.76),(.97,-.33),(1,.18),(.84,.62),(.5,.89),(0,1)]
    def shape(a,h,r,j):
        s=1+.085*sin(3*a+seed)+.069*cos(5*a+seed)+.035*sin(7*a+3*h)
        return cx+rx*(r*cos(a)*s+.12*h),cy+ry*(h+.084*r*cos(4*a+seed)),cz+rz*r*sin(a)*s
    def tint(a,h,r,j):
        g=(.72+.28*h+.058*r*sin(3*a))*amount
        return g*(1+.13*h),g,g*(1-.14*h)
    band(n,profile,shape,tint)

puff(0,0,0,1,1,1,18,1)
for i in range(7):
    a=i*tau/7
    puff(.69*cos(a),rng.uniform(-.28,.22),.69*sin(a),.5,.53,.53,9,i)
save('bloom',(.99,.35,.52))
puff(0,0,0,1,1,1,12,3)
save('bud',(.41,.72,.12))
# Curled umbrella of fir boughs. Broad drooping tips and a dark, scalloped under-surface.
def fir(a,h,r,j):
    lobe=(.5+.5*cos(9*a+.52*sin(3*a)))**2
    s=r*(.89+.18*lobe+.036*cos(3*a))
    return s*cos(a)+h*h*.057,h-.29*lobe*r*r,s*sin(a)
def shade(a,h,r,j):
    f=[.18,.34,.46,.91,1,.88,.81,.61][j]*(.92+.08*cos(9*a))
    return f*(.74+.28*h),f,f*.98
band(45,[(0,.06),(.66,.05),(.93,.024),(1,.091),(.83,.28),(.5,.63),(.2,.98),(0,1.37)],fir,shade)
save('spruce',(.085,.43,.33))
band(12,[(0,-.75),(.89,-.56),(1,.05),(.92,.53),(.62,.88),(0,1)],
     lambda a,h,r,j:((r*cos(a)+.18*h)*(1+.12*cos(5*a)),h+.084*r*sin(3*a),r*sin(a)*(1+.17*sin(4*a+.51))),
     lambda a,h,r,j:(.6+.33*h,.66+.3*h,.71+.26*h))
save('stone',(.48,.6,.57))
# Tapered leaf fans, bent along a centre rib.
for name,count in [('fern',11),('grass',7),('reeds',9)]:
    for i in range(count):
        a=i*2.4
        length=rng.uniform(.51,1.1)
        width={'fern':.19,'grass':.084,'reeds':.05}[name]
        lean=(i/count*.74+.25)*(.36 if name=='reeds' else 1)
        def bend(b,h,r,j):
            d=.1+lean*(h*h+.31*h)+.038*r*cos(b)
            q=width*r*sin(b)
            return d*cos(a)-q*sin(a),h*length*(1.35-.83*lean)+.051*r*cos(b),d*sin(a)+q*cos(a)
        band(4,[(0,0),(.67,.24),(1,.61),(.53,.86),(0,1)],bend,
             lambda a,h,r,j:(.28+.72*h,.38+.62*h,.4+.41*h))
    save(name,(.25,.71,.1))
# Five fused petals, a cap with a rolled edge and a curved stem.
for i in range(5):
    a=i*tau/5
    puff(.53*cos(a),.14,.53*sin(a),.45,.28,.45,7,i)
save('posy',(1,.69,.25))
band(18,[(0,-.04),(.7,0),(.95,-.08),(1,.03),(.84,.38),(.49,.64),(0,.75)],
     lambda a,h,r,j:(r*cos(a),h+.05*r*sin(4*a),r*sin(a)),
     lambda a,h,r,j:(.65+.35*h,.68+.38*h,.75+.33*h))
save('cap',(.98,.25,.12))
band(14,[(0,-.02),(1,0),(.76,.12),(.59,.42),(.44,.74),(.31,1),(0,1.02)],
     lambda a,h,r,j:(r*cos(a)+.26*sin(h*6),h,r*sin(a)*(1+.11*cos(4*a))),
     lambda a,h,r,j:(.43+.53*h,.38+.57*h,.49+.48*h))
save('stump',(.39,.21,.13))
bpy.context.scene.display.shading.color_type='MATERIAL'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Sunpaw-Garden.blend'),compress=True)
(base/'scenery_mesh.js').write_text('// Generated in Blender by landscape.py\nconst gardenModels='+json.dumps(library,separators=(',',':'))+';\n')

