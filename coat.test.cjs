// Validate the Blender export and the rig independently of the GPU.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const THREE=require('./vendor/three.min.js');
const sources=['pip_mesh.js','coat.js'].map(file=>fs.readFileSync(__dirname+'/'+file,'utf8'));
const {pipMesh,coatWorkshop}=vm.runInNewContext(sources.join('\n')+'\n;({pipMesh,coatWorkshop})',{atob});
const {geometry,swatches}=coatWorkshop(THREE);
const parts=['head','body','tail','curl','ear1','ear-1','drop1','drop-1','nose'];
assert.deepEqual(Object.keys(pipMesh).sort(),parts.slice().sort());
const section=Buffer.from(pipMesh.body[2],'base64');
assert.deepEqual([...new Set(section)].sort(),[0,1,2,3,4]);
function checkRig(g){
  // A face crossing the leg/torso seam would drag the belly along during a wave.
  assert.equal(section.length,g.attributes.position.count);
  const faces=g.index.array;
  for(let i=0;i<faces.length;i+=3){
    assert.equal(section[faces[i]],section[faces[i+1]]);
    assert.equal(section[faces[i]],section[faces[i+2]]);
  }
  const {skinIndex,skinWeight}=g.attributes;
  assert.equal(skinIndex.itemSize,4);
  assert.equal(skinWeight.itemSize,4);
  const used=new Set();
  for(let v=0;v<section.length;v++){
    let sum=0;
    for(let i=v*4;i<v*4+4;i++){
      const joint=skinIndex.array[i],w=skinWeight.array[i];
      assert.ok(joint<13);
      assert.ok(w>=0&&w<=1);
      if(w>0&&joint!==0){
        assert.equal(Math.ceil(joint/3),section[v],'joint influences a different limb or the torso');
      }
      if(w>.01)used.add(joint);
      sum+=w;
    }
    assert.ok(Math.abs(sum-1)<1e-6);
  }
  assert.equal(used.size,13);
}
const cast=['Pip','Bean','Coco','Maple','Nori'];
assert.equal(swatches.length,cast.length);
for(const [kind,name] of cast.entries()){
  for(const part of parts){
    const g=geometry(part,kind);
    assert.equal(geometry(part,kind),g);
    const count=g.attributes.position.count;
    const [points,triangles]=pipMesh[part].slice(0,2).map(str=>Buffer.from(str,'base64').length/6);
    assert.ok(points>0&&triangles>0,part);
    assert.equal(count,points,part);
    assert.equal(g.index.count/3,triangles,part);
    assert.ok(g.index.array.every(v=>v<count),part);
    assert.equal(g.attributes.normal.itemSize,3);
    if(part!=='nose')assert.equal(g.attributes.color.itemSize,3);
    for(const a of Object.values(g.attributes)){
      assert.equal(a.count,count,part);
      assert.ok(a.array.every(Number.isFinite),part);
    }
    if(part==='head'){
      assert.equal(g.attributes.uv.itemSize,2);
      assert.ok(g.attributes.uv.array.every(v=>v>=0&&v<=1),'face paint outside UV bounds');
    }
    if(part==='body')checkRig(g);
  }
  console.log(name,'mesh, face UVs, isolated paws and 13 weighted joints passed');
}
