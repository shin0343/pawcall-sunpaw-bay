// Hand-drawn markings in the rest coordinates of Pip's head. The eyes, eyebrows
// and mouth are separate curved surfaces so their shapes can change in motion.
function puppyFaces(T,kit,coats){
  const {group,mesh,oval,texture}=kit,{geometry,finish,swatches}=coats;
  const pi=Math.PI,ink=0x392036;
  const rgb=n=>'#'+n.toString(16).padStart(6,'0');
  function paint(k){
    const [coat,shade,cream]=swatches[k];
    const map=texture(1536,1280,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/1.44,-h/1.2);
      const wash=c.createLinearGradient(0,.55,0,-.43);
      wash.addColorStop(0,rgb(coat));wash.addColorStop(1,rgb(shade));
      c.fillStyle=wash;c.fillRect(-.72,-.6,1.44,1.2);
      c.fillStyle=rgb(coat);c.globalAlpha=.68;c.fillRect(-.72,-.6,1.44,1.2);c.globalAlpha=1;
      function spot(x,y,a,b,fill,tilt=0){
        c.fillStyle=fill;c.beginPath();c.ellipse(x,y,a,b,tilt,0,2*pi);c.fill();
      }
      if(k===2||k===4){
        c.fillStyle=rgb(cream);c.fillRect(-.72,-.6,1.44,1.2);
        // Coco's side part and Nori's little scalloped fringe.
        c.fillStyle=rgb(coat);c.beginPath();c.moveTo(-.72,.6);c.lineTo(-.72,-.11);
        if(k===2){
          c.bezierCurveTo(-.32,-.06,-.04,.26,.076,.362);
          c.bezierCurveTo(.13,.246,.392,.116,.72,.134);
        }else{
          c.bezierCurveTo(-.45,.015,-.294,.371,-.178,.377);
          c.bezierCurveTo(-.21,.191,.048,.207,.085,.364);
          c.bezierCurveTo(.193,.233,.354,.182,.72,.058);
        }
        c.lineTo(.72,.6);c.closePath();c.fill();
        if(k===2)spot(-.309,.021,.18,.181,'#f4b86d',.25);
      }else{
        for(const side of [-1,1]){
          c.save();c.scale(side,1);
          c.fillStyle=rgb(cream);c.beginPath();c.moveTo(-.002,-.53);
          c.lineTo(.715,-.53);c.lineTo(.715,-.185);
          c.bezierCurveTo(.59,-.074,.48,-.062,.348,-.124);
          c.bezierCurveTo(.27,-.156,.214,-.148,.152,-.09);
          if(k===0){
            c.bezierCurveTo(.069,-.014,.075,.317,-.002,.317);
          }else if(k===1){
            c.bezierCurveTo(.1,-.049,.044,-.042,-.002,-.043);
          }else{
            c.bezierCurveTo(.034,-.026,.106,.142,-.002,.202);
          }
          c.closePath();c.fill();
          
          c.restore();
        }
      }
      for(const s of [-1,1]){
        const x=s*.401,y=-.106;
        c.save();c.translate(x,y);c.scale(1,.54);
        const blush=c.createRadialGradient(0,0,.031,0,0,.139);
        blush.addColorStop(0,'#fa6254a3');blush.addColorStop(1,'#ff756300');
        spot(0,0,.15,.15,blush);c.restore();
        spot(x,y,.076,.034,k===1?'#ff9178':'#ff8971',s*.035);
        if(k===3)for(const j of [-1,0,1])spot(x+j*.034,y+(j?.005:-.009),.0075,.0075,'#b05032');
      }
    });
    map.anisotropy=4;
    return finish(map);
  }
  // Same dome as sculpt.py. Local ink follows the cheeks through a blink or a smile.
  function depth(x,y){
    const u=y/(y>0?.55:.452);
    const r=Math.pow(Math.max(.001,1-u*u),y>0?.485:.345);
    const w=r*(.661-.017*u+.026*Math.exp(-(((u+.26)/.28)**2)));
    const v=Math.sqrt(Math.max(0,1-x*x/(w*w)));
    return .559*r*v+v*v*(.153*Math.exp(-(((Math.abs(x)-.051)/.179)**2+((y+.131)/.148)**2))
      +.013*Math.exp(-((x/.081)**2+((y+.115)/.15)**2))
      +.013*Math.exp(-(((Math.abs(x)-.408)/.178)**2+((y+.118)/.17)**2)));
  }
  const mark=new T.MeshBasicMaterial({color:ink});
  const noseMat=new T.MeshStandardMaterial({color:0x462436,roughness:.68});
  const catchlight=new T.MeshBasicMaterial({color:0xfffdfa});
  const rose=new T.MeshBasicMaterial({map:texture(128,160,(c,w,h)=>{
    const t=c.createLinearGradient(0,0,0,h);
    t.addColorStop(0,'#df4254');t.addColorStop(.6,'#ff6772');t.addColorStop(1,'#ff97a0');
    c.fillStyle=t;c.fillRect(0,0,w,h);
    c.lineWidth=4;c.lineCap='round';c.strokeStyle='#df4857';
    c.beginPath();c.moveTo(w*.5,41);c.quadraticCurveTo(w*.51,64,w*.5,99);c.stroke();
  })});
  const gaze=new T.MeshBasicMaterial({map:texture(256,320,(c,w,h)=>{
    const tint=c.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#391e32');tint.addColorStop(.56,'#2e1a2d');tint.addColorStop(1,'#6f3841');
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    for(const [x,y,r] of [[.314,.29,.152],[.648,.682,.064]]){
      c.fillStyle='#fffdf7';c.beginPath();c.arc(x*w,y*h,w*r,0,2*pi);c.fill();
    }
  })});
  function draw(head,k){
    mesh(head,geometry('head',k),paint(k),0,0,0);
    const [, , , , ,browColor]=swatches[k];
    const brow=new T.MeshStandardMaterial({color:browColor,roughness:.85});
    const baby=k===4,eyes=[];
    function arc(pts,r,mat,offset=.009){
      const path=new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,depth(x,y)+offset)));
      const g=group(head);
      mesh(g,new T.TubeGeometry(path,24,r,10,false),mat,0,0,0);
      for(const p of [path.points[0],path.points.at(-1)])oval(g,mat,p.x,p.y,p.z,r,r,r);
      return g;
    }
    // Thin domes have curved fronts and meet the sculpt at every edge.
    function patch(mat,x,y,rx,ry,bulge,offset=0){
      const geo=new T.SphereGeometry(1,32,22),v=geo.attributes.position;
      const source=new Float32Array(v.array);
      for(let i=0;i<v.count;i++)geo.attributes.uv.setXY(i,.5+.5*v.getX(i),.5+.5*v.getY(i));
      const o=mesh(head,geo,mat,0,0,0);
      o.castShadow=o.receiveShadow=false;
      let prev=-1;
      function shape(scale){
        if(Math.abs(prev-scale)<.003)return;
        prev=scale;
        for(let i=0;i<v.count;i++){
          const dx=source[3*i],dy=source[3*i+1],dz=source[3*i+2];
          const a=x+dx*rx,b=y+dy*(dy>0&&mat!==gaze?.024:ry*scale);
          const lower=mat===gaze?0:Math.max(0,-.16-b);
          const protrusion=mat===rose?.046:.013;
          v.setXYZ(i,a,b,depth(a,b)+offset+dz*bulge+protrusion*Math.min(1,lower/.089));
        }
        v.needsUpdate=true;
        geo.computeBoundingSphere();
      }
      shape(1);
      return {o,shape};
    }
    for(const s of [-1,1]){
      const x=(baby?.268:k===1?.267:.269)*s,y=baby?-.013:.013;
      const eye=patch(gaze,x,y,baby?.089:.078,baby?.115:k===3?.101:.108,.023,.004);
      const lid=arc([[x-.068,y-.018],[x-.035,y+.011],[x,y+.019],[x+.035,y+.011],[x+.068,y-.018]],.0135,mark);
      const arch=arc([[x-.052*s,y+.146],[x-.013*s,y+.157],[x+.026*s,y+.151],[x+.065*s,y+.131]],k===1?.026:.019,brow);
      const effort=arc([[x-.051*s,y+.108],[x+.011*s,y+.127],[x+.064*s,y+.153]],.018,brow);
      eyes.push({eye,lid,arch,effort});
    }
    const nose=group(head,0,-.078,depth(0,-.078)+.002);
    mesh(nose,geometry('nose'),noseMat,0,0,0);
    oval(nose,0xb47978,-.026,.022,.048,.024,.009,.005,20).rotation.z=.11;
    // The upper lip is a double arc. The open mouth and tongue tuck beneath it.
    const lips=[];
    for(const s of [-1,1]){
      lips.push(arc([[0,-.124],[s*.03,-.15],[s*.073,-.164],[s*.107,-.159],[s*.133,-.138]],.013,mark,.019));
    }
    const mouth=patch(mark,0,-.163,.1,.138,.017,.006);
    const tongue=patch(rose,0,-.193,.073,.127,.026,.015);
    const pout=arc([[-.054,-.203],[0,-.181],[.054,-.203]],.013,mark);
    const sweat=group(head,-.545,.186,.373);
    oval(sweat,0x48ccff,0,0,0,.058,.084,.05,24);
    oval(sweat,catchlight,-.016,.019,.046,.012,.019,.01);
    function expression(time,run,pet,glad,brace,dip,sick){
      const blink=Math.max(0,Math.cos(time*1.95+k+1))**181;
      const joy=Math.min(1,(pet+.91*glad)*1.67);
      const closed=blink>.42||joy>.52;
      for(const {eye,lid,arch,effort} of eyes){
        eye.o.visible=!closed;lid.visible=closed;
        arch.visible=brace<.5;effort.visible=!arch.visible;
        if(!closed)eye.shape(Math.max(.65,1-.48*blink-.43*joy-.215*brace-(sick?.27:0)));
      }
      const open=Math.min(1,.82+.057*Math.sin(time*8)+run*.19+glad*.19-.74*dip-.71*brace-.82*pet);
      mouth.o.visible=tongue.o.visible=!sick&&open>.395;
      if(mouth.o.visible){mouth.shape(open);tongue.shape(open)}
      for(const lip of lips)lip.visible=!sick;
      pout.visible=sweat.visible=sick;
    }
    return expression;
  }
  return draw;
}
