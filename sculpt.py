"""Rebuild Pawcall's original character surfaces with Blender in background mode.
Run inside pup-lab with blender -b --factory-startup --python-exit-code 1 -P sculpt.py
The artist file uses Blender Z-up. The small game buffer uses Three.js Y-up.
"""
from pathlib import Path
import bpy
import numpy as np
import bmesh
import base64
import json
from math import pi,sin,cos,exp,sqrt
from mathutils import Matrix,Vector

out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bl=bpy.context
surfaces={}
def paint(name,h):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)),1)
    return mat
clay=paint('Honey','ff9d32')
cream=paint('Pearl','ffedd3')
dark=paint('Cocoa','372032')
rose=paint('Rose','ff7483')
def select(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bl.view_layer.objects.active=o
def object_for(name,bm):
    m=bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    o=bpy.data.objects.new(name,m)
    bl.collection.objects.link(o)
    select(o)
    return o
def smooth(o,kind,**attrs):
    mod=o.modifiers.new(kind,kind)
    for a,b in attrs.items():setattr(mod,a,b)
    bpy.ops.object.modifier_apply(modifier=mod.name)
def shape(name,spheres,voxel,limit):
    bm=bmesh.new()
    for x,y,z,w,h,d,*rot in spheres:
        t=Matrix.Translation((x,y,z))@Matrix.Rotation(rot[0] if rot else 0,4,'X')@Matrix.Diagonal((w,h,d,1))
        bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=26,radius=1,matrix=t)
    o=object_for(name,bm)
    o.data.remesh_voxel_size=voxel
    bpy.ops.object.voxel_remesh()
    smooth(o,'SMOOTH',factor=.82,iterations=17)
    smooth(o,'DECIMATE',ratio=min(1,limit/max(1,2*len(o.data.polygons))))
    smooth(o,'SMOOTH',factor=.34,iterations=2)
    return o
def export(o,key,where,mat=clay):
    m=o.data
    m.update()
    m.calc_loop_triangles()
    for f in m.polygons:f.use_smooth=True
    v=np.array([p.co[:] for p in m.vertices])
    faces=np.array([p.vertices[:] for p in m.loop_triangles])
    assert len(v)<65535 and np.max(np.abs(v))<2
    buf=lambda a:base64.b64encode(a.tobytes()).decode()
    surfaces[key]=[buf(np.rint(v*16000).astype('<i2')),buf(faces.astype('<u2'))]
    print(key,len(v),'vertices',len(faces),'triangles')
    o.location=where
    o.data.materials.append(mat)
    return o

def loft(name,point,n=32,rings=33):
    vv=[point(i/rings,2*pi*j/n) for i in range(rings+1) for j in range(n)]
    polys=[]
    for i in range(rings):
        for j in range(n):
            k=i*n+j;l=i*n+(j+1)%n
            polys.append((k,l,l+n,k+n))
    polys.extend([list(range(n)),[n*rings+k for k in range(n)]])
    m=bpy.data.meshes.new(name)
    m.from_pydata(vv,[],polys)
    bm=bmesh.new();bm.from_mesh(m)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bpy.data.meshes.remove(m)
    o=object_for(name,bm)
    smooth(o,'SUBSURF',levels=1)
    return o
# A single rounded shape. The front is kept broad for the oval eyes and a short muzzle.
# The profile is also used for the facial details in faces.js.
def dome(t,a):
    u=sin((t-.5)*pi)*.99996
    y=(.55 if u>0 else .452)*u
    r=sqrt(1-u*u)**(.97 if u>0 else .69)
    w=r*(.661-.017*u+.026*exp(-((u+.26)/.28)**2))
    x=w*cos(a)
    v=sin(a)
    z=.559*r*v
    if v>0:
        z+=v*v*(.153*exp(-(((abs(x)-.051)/.179)**2+((y+.131)/.148)**2))
                +.013*exp(-((x/.081)**2+((y+.115)/.15)**2))
                +.013*exp(-(((abs(x)-.408)/.178)**2+((y+.118)/.17)**2)))
    return (x,y,z)
head=loft('01 | Pip • cheeks',dome,80,44)
export(head,'head',(0,1.201,.455))
# Two soft, swept tips follow the silhouette of the tuft in the training room.
def tuft(t,a):
    h=.172*t-.014
    r=.001+.116*(1-t)**.52+.01*sin(pi*t)
    return (cos(a)*r-.158*t*t*t+.053*t,h,.83*r*sin(a)+.025*sin(pi*t))
export(loft('02 | Pip • cowlick',tuft,16,11),'curl',(.049,1.663,.476))

# Rounded shoulder caps intersect the bib. A separate connected island per
# limb keeps the belly still even when a paw waves above the shoulder.
body=[(0,.641,-.027,.408,.367,.741),(0,.663,.292,.413,.395,.441),
      (0,.759,.411,.365,.399,.315,-.21),(0,.888,.444,.328,.344,.321),
      (0,.66,-.413,.413,.365,.391)]
torso=shape("03 | Pip • body and socks",body,.014,11700)
parts=[torso]
for front in [False, True]:
    for side in [-1,1]:
        x=side*.245
        if front:
            z=.421
            segments=[(x,.549,.358,.176,.268,.198),(x,.342,.383,.141,.217,.15),
                      (x,.207,.405,.125,.155,.134)]
        else:
            z=-.441
            segments=[(x,.532,-.427,.210,.306,.256),(x,.381,-.441,.169,.25,.176,-.22),
                      (x,.26,-.468,.14,.158,.135),(x,.194,-.463,.126,.157,.116,.15)]
        segments.append((x,.112,z+.028,.161,.119,.188))
        for i in (-1,0,1):
            segments.append((x+.085*i,.087,z+.136-.024*abs(i),.071,.089,.106))
        leg=shape('Leg',segments,.009,6390)
        for v in leg.data.vertices:
            q=v.co
            if q.y<.026:q.y=.008+.14*(q.y-.01)
            if q.y<.16 and q.z>z+.125:
                q.z-=.016*exp(-((abs(q.x-x)-.043)/.011)**2)*min(1,(q.z-z-.125)*14)
        parts.append(leg)
bpy.ops.object.select_all(action='DESELECT')
for i,part in enumerate(parts):
    group=part.vertex_groups.new(name='Section '+str(i))
    group.add(list(range(len(part.data.vertices))),1.0,'REPLACE')
    part.select_set(True)
bl.view_layer.objects.active=torso
bpy.ops.object.join()
export(torso,'body',(0,0,0))
ids=[int(torso.vertex_groups[v.groups[0].group].name.split()[1]) for v in torso.data.vertices]
assert set(ids)==set(range(5))
surfaces['body'].append(base64.b64encode(bytes(ids)).decode())

def brush(t,a):
    theta=2.64*t-.02
    r=.008+.095*(1-t)+.172*sin(t*pi)**.55
    return (cos(a)*r,.337*(1-cos(theta))+sin(a)*r*cos(theta),-.4*sin(theta)+sin(a)*r*sin(theta))
export(loft('04 | Pip • brush',brush,24,23),'tail',(0,.701,-.618))
def pinna(t,a):
    w=.004+.22*(1-t)**.48+.046*sin(t*pi)
    h=.554*t-.108
    x=w*cos(a)+.078*t
    v=sin(a)
    rim=.105*(1-t)**.32+.063*sin(pi*t)
    z=v*rim-.072*max(0,v)**3*sin(pi*t)**.43+.046*t**4
    return x,h,z
def floppy(t,a):
    radial=sin(pi*t)**.401
    return (.189*t+.193*cos(a)*radial,.151-.75*t,.152*sin(a)*radial+.11*t*t)
folded=[]
for name,fn in [('ear',pinna),('drop',floppy)]:
    for side in [1,-1]:
        o=loft(name+(' R' if side>0 else ' L'),fn,40,26)
        if side<0:
            for v in o.data.vertices:v.co.x*=-1
            o.data.flip_normals()
        if name=='drop':folded.append(o)
        export(o,name+str(side),(side*.385,1.503,.455))
def noseform(t,a):
    y=(t-.5)*.121
    r=sin(pi*t)**.384
    return (.093*cos(a)*r*(.58+.76*t),y,.052*sin(a)*r)
export(loft('06 | Pip • button nose',noseform,24,15),'nose',(0,1.123,1.106),dark)
# A painted, editable rest pose for the artist file. Keep display guides out of pip_mesh.
def guide(name,mat,xyz,scale):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, location=xyz)
    obj=bl.object
    obj.name='Guide • '+name
    obj.scale=scale
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return obj
blue=paint('Cornflower','245ff1')
gold=paint('Brass','ffbd32')
ivory=paint('Glint','fffbee')
coral=paint('Blush','ff8871')
amber=paint('Cider','ae461e')

# Project paint guides onto the same dome used by the game.
def front(x,y):
    u=y/(.55 if y>0 else .452)
    r=sqrt(1-u*u)**(.97 if u>0 else .69)
    w=r*(.661-.017*u+.026*exp(-((u+.26)/.28)**2))
    v=sqrt(max(0,1-(x/w)**2))
    return .455+.559*r*v+v*v*(.153*exp(-(((abs(x)-.051)/.179)**2+((y+.131)/.148)**2))
            +.013*exp(-((x/.081)**2+((y+.115)/.15)**2))
            +.013*exp(-(((abs(x)-.408)/.178)**2+((y+.118)/.17)**2)))

def dot(name,c,x,y,rx,ry,d,offset):
    obj=guide(name,c,(x,1.201+y,front(x,y)+offset),(1,1,1))
    for p in obj.data.vertices:
        u,v,z=p.co
        p.co.x=u*rx;p.co.y=v*ry
        p.co.z=front(x+u*rx,y+v*ry)-front(x,y)+d*z
    return obj

def stroke(name,c,points,r):
    data=bpy.data.curves.new(name,'CURVE')
    data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=3
    data.use_fill_caps=True
    curve=data.splines.new('BEZIER')
    curve.bezier_points.add(len(points)-1)
    for point,(x,y) in zip(curve.bezier_points,points):
        point.co=(x,y+1.201,front(x,y)+.013)
        point.handle_left_type=point.handle_right_type='AUTO'
    obj=bpy.data.objects.new('Guide • '+name,data)
    bl.collection.objects.link(obj)
    select(obj)
    bpy.ops.object.convert(target='MESH')
    bl.object.data.materials.append(c)
    bpy.ops.object.shade_smooth()
for s in [-1,1]:
    x=s*.269
    dot('Eye',dark,x,.013,.078,.108,.023,.004)
    dot('Highlight',ivory,x-.024,.052,.022,.026,.009,.024)
    dot('Spark',ivory,x+.021,-.026,.008,.009,.008,.024)
    dot('Blush',coral,s*.401,-.106,.075,.033,.009,.005)
    stroke('Brow',cream,[(s*.217,.159),(s*.263,.17),(s*.333,.144)],.018)
    stroke('Smile',dark,[(0,-.12),(.06*s,-.16),(.103*s,-.16),(.133*s,-.14)],.012)
dot('Mouth',dark,0,-.196,.101,.071,.021,.007)
dot('Tongue',rose,0,-.236,.071,.069,.02,.055)
guide('Collar',blue,(0,.769,.386),(.45,.106,.43))
guide('Medallion',gold,(0,.616,.778),(.109,.109,.055))
for j in [0,1]:
    guide('Plus',amber,(0,.616,.838),(.014 if j else .06,.06 if j else .014,.011))
for obj in list(bl.scene.objects):
    if obj.name.startswith('ear'):
        obj.rotation_euler.z=-.215 if obj.name.endswith('R') else .215
    if obj.name.startswith('06'):
        obj.location.z=front(0,-.078)+.002
    if obj.name.startswith('02'):
        obj.location=(.035,1.675,.495)
        obj.rotation_euler.z=-.45
        obj.scale.y=1.23
        curl=obj.copy();curl.data=obj.data.copy()
        curl.location=(-.052,1.675,.491)
        curl.scale=(.84,1,.91);curl.rotation_euler.z=.07
        bl.collection.objects.link(curl)
bl.view_layer.update()

def preview(o):
    m=o.data
    name=o.name
    data=m.color_attributes.new(name='Coat',type='FLOAT_COLOR',domain='POINT')
    m.color_attributes.active_color=data
    for v in m.vertices:
        a,y,z=v.co
        x=abs(a)
        c=o.data.materials[0].diffuse_color
        if name.startswith('01'):
            jaw=-.145+.048*exp(-((x-.477)/.139)**2)-.31*max(0,.25-z)
            blaze=.085*sqrt(max(0,1-(max(0,y)/.32)**2))+.86*max(0,-y)
            if y<jaw or (z>.162 and x<blaze and y<.317):
                c=cream.diffuse_color
        if name.startswith('03') and (y<.334 or z>.46 or y<.51 and x<.223):
            c=cream.diffuse_color
        if name.startswith('04') and y+.15*z>.275:c=cream.diffuse_color
        if name.startswith('ear') and ((x-.039)/.143)**2+((y-.137)/.217)**2<1 and v.normal.z>.27:
            c=coral.diffuse_color
        data.data[v.index].color=c
    mat=bpy.data.materials.new(name+' • Coat')
    if not mat.node_tree:mat.use_nodes=True
    tree=mat.node_tree
    pigment=tree.nodes.new('ShaderNodeAttribute')
    pigment.attribute_name='Coat'
    pigment.location=(-420,160)
    tree.links.new(pigment.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
    o.data.materials[0]=mat
    o.matrix_world=Matrix.Rotation(pi/2,4,'X')@o.matrix_world
for obj in list(bl.scene.objects):preview(obj)
for obj in folded:
    obj.hide_render=obj.hide_viewport=True
bpy.ops.object.select_all(action='DESELECT')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        space.shading.color_type='VERTEX'
        space.shading.show_cavity=True
        space.overlay.show_floor=False
        space.overlay.show_axis_x=False
        space.overlay.show_axis_y=False
        view=space.region_3d
        view.view_location=(0,0,1.02)
        view.view_rotation=Vector((.51,-1,.31)).to_track_quat('Z','Y')
        view.view_distance=4.56
(out.parent/'dist').mkdir(exist_ok=True)

bl.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out.parent/'dist'/'Pip.blend'),compress=True)
(out/'pip_mesh.js').write_text('// Generated by sculpt.py with Blender. Y-up positions and triangle indices.\nconst pipMesh='+json.dumps(surfaces,separators=(',',':'))+';\n')

