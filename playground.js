// Garden action timeline. World motion and interactive props share the same viewBox.
const Playground=(()=>{
  const {smooth,clamp,arc,translate:at,rotate}=PuppyRig;
  const park=$('#park'),pup=$('#puppy'),ball=$('#ball');
  let rig,raf,throwData,held,ropeHandle,ropeTarget=0,ropeX=0,ropeV=0,ropeY=465,last=0;
  const set=(el,v)=>el.setAttribute('transform',v);
  const runTime=2880;
  function clear(){
    cancelAnimationFrame(raf);
    rig=throwData=held=ropeHandle=null;
    ropeTarget=ropeX=ropeV=0;ropeY=465;
    for(const name of ['field','traces','petBed','sleepSky','puff'])$('#'+name)?.remove();
    park.classList.remove('fetching','pulling','lather','dining');
    ball.style.transform='';ball.style.visibility='';
    ball.removeAttribute('transform');
    $('#balance').removeAttribute('transform');
    $('#look').style.transform='';
    $('#neck').style.transform='';
    pup.querySelectorAll('.spray').forEach(e=>e.remove());
  }
  function spray(x,y,palette=['#fff8ca','#ffac33','#fff'],count=9){
    if(Motion.reduced.matches)return;
    const node=document.createElementNS(pup.namespaceURI,'g');
    node.setAttribute('class','spray');node.style.pointerEvents='none';
    set(node,at(x,y));
    pup.append(node);
    for(let i=0;i<count;i++){
      const a=i*2.4,r=56+14*(i%4);
      const dot=document.createElementNS(pup.namespaceURI,i%2?'circle':'path');
      if(i%2)dot.setAttribute('r',5+i%3);
      else dot.setAttribute('d','M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12');
      dot.setAttribute('fill',palette[i%palette.length]);node.append(dot);
      const dx=r*Math.cos(a),dy=r*Math.sin(a)-26;
      dot.animate([{opacity:.5,transform:'scale(.25)'},{opacity:1,offset:.23},
        {opacity:0,transform:`translate(${dx}px,${dy}px) rotate(114deg) scale(.6)`}],{
        duration:490+i*16,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>{dot.remove();if(!node.firstChild)node.remove()};
    }
  }
  function launchField(){
    park.classList.add('fetching');
    ball.insertAdjacentHTML('beforebegin',`<g id="field" pointer-events="none">
      <ellipse id="cast" rx="31" ry="9" fill="#4d7235" opacity=".32" stroke="none"/>
      <ellipse id="pawShade" rx="111" ry="18" fill="#4d7539" stroke="none" opacity=".32"/>
      <g id="traces" stroke="none" fill="#fffad1">${Array.from({length:6},()=>'<ellipse rx="9" ry="5"/>').join('')}</g></g>`);
    rig=PuppyRig.create($('#field'));
    last=performance.now();fieldFrame(last);
  }
  function startThrow(x=83,y=473){
    const left=x>315;
    const facing=left?-1:1;
    throwData={x,y,start:performance.now(),facing,newCatch:true,newDrop:true,bounced:false};
    held=null;ball.style.transform='';
    return runTime;
  }
  function fieldFrame(now){
    const gentle=Motion.reduced.matches, sec=now/1000;
    const d=throwData,t=d?Math.max(0,now-d.start):0;
    const dir=d?.facing||1;
    const span=gentle?98:225;
    const start=gentle?300:dir===1?178:422;
    const end=start+dir*span;
    let x=gentle?300:178,y=424,face=1,pace=0,leap=0,crouch=0,nod=0,distance=0,turn=1;
    let bx=83,by=473,spin=0,carry=false;
    if(!d){
      const bow=Math.pow(Math.max(0,Math.sin(sec*2.5)),5);
      crouch=bow*17;nod=8*Math.sin(sec*3.5)+bow*10;
      if(held){nod=(held.y-320)*.13;face=held.x<x-45?-1:1}
    }else{
      const out=smooth((t-130)/1060),back=smooth((t-1440)/1040);
      const returning=t>=1370;
      const destination=gentle?300:220;
      const scale=.8;
      x=start+(end-start)*out+(destination-end)*back;
      face=returning?-1:dir;
      if(dir>0)turn=1-.72*arc((t-1230)/280);
      if(t>2480){
        turn=1-.72*arc((t-2480)/360);
        if(t>2660)face=1;
        x+=(gentle?0:-42)*smooth((t-2480)/390);
      }
      distance=(Math.abs(end-start)*out+Math.abs(destination-end)*back)/scale;
      pace=Math.max(arc((t-100)/1160),arc((t-1410)/1120));
      leap=arc((t-730)/610);
      crouch=arc(t/215)*25+arc((t-1310)/210)*18+arc((t-2100)/530)*39;
      nod=-arc((t-95)/630)*24+arc((t-2120)/470)*27;
      carry=t>=1030&&t<2310;
      const contact=end+dir*105,catchY=424-scale*140-(gentle?24:92);
      if(t<620){
        const u=t/620;
        bx=d.x+(contact-dir*104-d.x)*u;
        by=d.y+(402-d.y)*u-arc(u)*Math.min(198,d.y*.73)*(gentle?.12:1);
        spin=dir*345*u;
      }else if(t<1030){
        const u=(t-620)/410;
        bx=contact-dir*104*(1-u);by=402+(catchY-402)*u-arc(u)*(gentle?5:35);
        spin=dir*(345+u*168);
        if(!d.bounced){spray(bx,423,['#ffdf73','#fff4be'],5);d.bounced=true}
      }else if(carry){
        if(d.newCatch){
          d.newCatch=false;Foley.effect('pop');spray(contact,catchY);
          say(tr('Caught it!','잡았다!'));
        }
      }else{
        const u=clamp((t-2310)/570);
        if(d.newDrop){d.newDrop=false;say(tr('Here you go!','여기 있어!'));Foley.effect('step')}
        bx=(gentle?206:133)+(83-(gentle?206:133))*u;
        by=473-111*(1-clamp(u*1.6)**2)-arc((u-.625)/.375)*26;
        spin=-115*u;
      }
      if(t>=runTime)throwData=null;
    }
    rig.pose({x,y,time:sec,face,scale:.8,turn,pace,distance,leap,nod,crouch,carry,sprint:true,excited:1});
    set($('#pawShade'),at(x,425)+`scale(${.85-leap*.23} .83)`);
    const traces=$('#traces');
    traces.style.opacity=gentle?0:pace;
    for(let i=0;i<6;i++){
      const a=(sec*2.6+i/6)%1;
      set(traces.children[i],at(x-face*(55+a*79),423-arc(a)*(13+i*3))+`scale(${1-a})`);
    }
    if(!held){
      ball.style.visibility=carry?'hidden':'visible';
      set(ball,at(bx,by)+rotate(spin)+`scale(${1-.2*arc((t-370)/1400)})`+at(-83,-473));
    }
    set($('#cast'),at(held?.x??bx,500));
    $('#cast').style.opacity=carry?0:.25;
    raf=requestAnimationFrame(fieldFrame);
  }
  function grip(x,y){
    held={x,y};
    if(ropeHandle){ropeTarget=Math.max(-149,Math.min(149,x-300));ropeY=Math.max(380,Math.min(493,y))}
  }
  function release(){held=null;ropeTarget=0;ropeY=465}
  function startRope(){
    park.classList.add('pulling');
    const rope=$('#rope');
    rope.insertAdjacentHTML('beforeend','<g id="handle"></g>');
    ropeHandle=$('#handle');rope.querySelectorAll('circle').forEach(c=>ropeHandle.append(c));
    last=performance.now();ropeFrame(last);
  }
  function ropeFrame(now){
    const t=now/1000,k=Motion.reduced.matches?.35:1;
    const dt=Math.min(1/40,Math.max(.001,(now-last)/1000));last=now;
    const target=ropeTarget+Math.sin(t*8)*(held?9:17)*k;
    // Damped handle motion is interrupted by the next pointer sample.
    ropeV+=((target-ropeX)*440-ropeV*34)*dt;
    ropeX+=ropeV*dt;
    const lean=-ropeX*.19*k,brace=4+Math.abs(lean)*.43+Math.sin(t*11)*3*k;
    set($('#balance'),at(lean,brace)+rotate(-lean*.23,300,456));
    const cx=300+ropeX, cy=ropeY+Math.cos(t*11)*6*k;
    set(ropeHandle,at(cx-300,cy-465)+rotate(-ropeX*.16,300,465));
    const start=new DOMPoint(300,310).matrixTransform($('#head').getScreenCTM()).matrixTransform(pup.getScreenCTM().inverse());
    const bend=28*Math.cos(t*6)*(1-Math.min(1,Math.abs(ropeX/100)))*k;
    const path=`M${start.x} ${start.y}Q${(start.x+cx)/2+bend} ${(start.y+cy)/2+9} ${cx} ${cy-41}`;
    $('#rope').querySelectorAll('path').forEach(p=>p.setAttribute('d',path));
    raf=requestAnimationFrame(ropeFrame);
  }
  function resist(dir){
    ropeV+=dir*820;
    if(!held){ropeTarget=0;ropeV+=dir*2600}
    Motion.pose(dir>0?'leftPaw':'paw',[[0,0,0],[.32,dir*10,-21,-dir*18],[1,0,0]],340);
  }
  function floating(){
    document.querySelectorAll('.orb').forEach((el,i)=>{
      el.getAnimations().forEach(a=>a.cancel());
      const k=Motion.reduced.matches?.13:1;
      const frames=Array.from({length:17},(_,j)=>{
        const t=2*Math.PI*j/16;
        const dx=Math.cos(t+i)*22*k,dy=Math.sin(t)*41*k;
        return {transform:`translate(${dx}px,${dy}px) scale(${1+.1*k*Math.cos(2*t)})`};
      });
      el.animate(frames,{duration:3350+i*240,delay:-670*i,iterations:Infinity});
    });
  }
  function pounce(el){
    const p=new DOMPoint(0,0).matrixTransform(el.getScreenCTM()).matrixTransform(pup.getScreenCTM().inverse());
    const {x,y}=p,dir=x<300?-1:1;
    spray(x,y,['#ffffff','#70e6ff','#eebaff','#fff2ac'],14);
    Motion.follow((x-300)/200,(y-290)/200);
    Motion.jump(Math.min(72,Math.max(20,325-y)*.65),Math.max(-85,Math.min(85,(x-300)*.5)));
    Motion.pose(dir<0?'leftPaw':'paw',[[0,0,0],[.2,0,4,dir*12],[.45,dir*6,-12,-dir*148],[.74,0,0,-dir*72],[1,0,0]],643);
  }
  function snuggle(side){
    Motion.pose('head',[[0,0,0],[.33,side*9,13,side*6],[.68,side*13,-3,side*9],[1,0,0]],800);
    Motion.pose('dog',[[0,0,0],[.48,side*8,0,side*2,1.025,.96],[1,0,0]],850);
  }
  function fluff(){
    Motion.pose('head',[[0,0,0],[.13,0,2,-13],[.29,0,-3,14],[.44,0,1,-11],[.61,0,-4,9],[.83,0,0,-5],[1,0,0]],820);
    Motion.flick(-1);Motion.flick(1);
    spray(184,290,['#fff7dc','#fff','#5deeff'],8);
    spray(421,243,['#fff7dc','#fff','#5deeff'],8);
  }
  function bed(){
    $('#shadow').insertAdjacentHTML('beforebegin',`<g id="petBed" stroke="#452838" stroke-width="6">
      <ellipse cx="300" cy="459" rx="233" ry="68" fill="#7d75d9"/>
      <ellipse cx="300" cy="444" rx="232" ry="65" fill="#c7b5ff"/>
      <path d="M94 457Q110 489 172 489M440 485Q488 484 507 454" fill="none" stroke="white" stroke-linecap="round" stroke-dasharray="12 10"/>
    </g>`);
    $('#garden').insertAdjacentHTML('beforeend',`<g id="sleepSky"><rect width="600" height="550" fill="#302954" opacity=".54"/>
      <path d="M124 101a44 44 0 1 0 39 59q-58 10-39-59" fill="#fff3ae"/>
      ${Array.from({length:17},(_,i)=>`<path d="M0-10 3-2 9 0 2 3 0 10-3 2-9 0-3-2Z" fill="#fff9c4" transform="translate(${i*127%592} ${60+i*13%204})" style="animation-delay:-${i*.38}s"/>`).join('')}
      </g>`);
  }
  function wake(){
    $('#petBed')?.remove();$('#sleepSky')?.remove();
    Motion.pose('dog',[[0,0,0,0,1,.86],[.45,0,0,-3,.97,1.04],[1,0,0]],700);
    Motion.pose('paw',[[0,0,0],[.36,0,0,-126],[1,0,0]],840);
  }
  return {clear,launchField,startThrow,grip,release,startRope,resist,floating,pounce,snuggle,fluff,spray,bed,wake};
})();
