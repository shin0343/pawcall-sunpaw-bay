// Local stage units. The origin is on the ground midway between the paws.
// Both the garden and the street use this same four-legged character.
const PuppyRig = (()=>{
  const tau=Math.PI*2;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const arc=x=>4*clamp(x)*(1-clamp(x));
  const n=x=>Math.round(x*100)/100;
  const translate=(x,y)=>`translate(${n(x)} ${n(y)})`;
  const rotate=(a,x=0,y=0)=>`rotate(${n(a)} ${x} ${y})`;
  const set=(el,t)=>el.setAttribute('transform',t);
  const leg=i=>`<g id="step${i}" fill="${i<2?'#dc914f':'#fff4d9'}">
    <path class="limb"/><g class="foot"><path d="M-14-15Q-21 1-6 1H18Q31 1 25-11Q21-19 8-18"/><path d="M16 0l-1-6" stroke-width="3"/></g></g>`;
  const dog=`<g id="walker" stroke="#462736" stroke-width="5.3" stroke-linecap="round" stroke-linejoin="round">
    <g id="torso" fill="url(#fur)">
      ${leg(0)}${leg(1)}
      <g id="trailTail">
        <path d="M-59-73C-120-48-183-103-144-147Q-132-159-124-140Q-109-101-67-112Z" fill="#fff6e1"/>
        <path d="M-59-73Q-94-59-121-80Q-108-86-117-98Q-99-99-109-118Q-93-107-68-110Z" stroke="none"/>
      </g>
      <path d="M-87-68Q-94-124-34-122Q8-121 29-139Q81-155 81-84Q79-35 3-37Q-87-30-87-68Z"/>
      <path d="M-54-46Q29-54 41-110L78-103Q89-38 2-40Q-30-38-54-46Z" fill="#fff5da" stroke="none"/>
      ${leg(2)}${leg(3)}
      <path d="M16-136Q15-102 68-86L75-106L32-143Z" fill="#2864df"/>
      <g id="tag"><circle cx="61" cy="-83" r="12" fill="#ffce38" stroke-width="4"/><path d="M57-83h8m-4-4v8" stroke="#b96028" stroke-width="3"/></g>
      <g id="snout">
        <path d="M62-221Q115-309 123-268L117-196" fill="#c86a27"/>
        <path d="M-1-179Q-5-239 62-243L58-255Q69-254 76-244L85-258L92-242Q133-232 137-186L157-178Q166-116 85-113Q-11-107-1-179Z"/>
        <path d="M32-126Q75-128 100-176Q109-191 153-179Q166-119 84-116Q53-115 32-126" stroke="none" fill="#fff6e2"/>
        <g id="walkEar"><path d="M5-166Q-41-187-29-275Q-26-298 50-229" fill="#ffab43"/><path d="M-7-203L-12-249Q19-239 26-222" fill="#fa9890" stroke-width="4"/></g>
        <g id="walkEye" stroke="none">
          <ellipse cx="96" cy="-191" rx="11.5" ry="15" fill="#332431"/>
          <circle cx="93" cy="-197" r="4.5" fill="white"/><circle cx="100" cy="-187" r="2" fill="white"/>
        </g>
        <path d="M86-216q6-8 15-2" stroke="#fff1ce" fill="none" stroke-width="6"/>
        <ellipse cx="68" cy="-166" rx="15" ry="7" fill="#f98b6b" stroke="none"/>
        <path d="M137-184Q151-190 162-181Q160-169 148-167Q135-175 137-184" fill="#332431"/>
        <path id="walkMouth" d="M114-149Q117-112 140-149" fill="#ff8088" stroke-width="4"/>
        <path id="lip" d="M109-156Q123-137 146-157" fill="none"/>
        <g id="carried" visibility="hidden"><circle cx="143" cy="-140" r="32" fill="#ff6540"/><path d="M118-159Q152-150 155-113M130-114Q133-143 170-149" stroke="#fff1b6" fill="none" stroke-width="6"/></g>
      </g>
    </g>
  </g>`;
  function create(node){
    node.insertAdjacentHTML('beforeend',dog);
    const q=selector=>node.querySelector(selector);
    const torso=q('#torso'),body=q('#walker'),head=q('#snout'),ear=q('#walkEar'),tail=q('#trailTail');
    const tag=q('#tag'),eye=q('#walkEye'),mouth=q('#walkMouth'),lip=q('#lip'),carried=q('#carried');
    const legs=Array.from(node.querySelectorAll('.limb')),feet=Array.from(node.querySelectorAll('.foot'));
    function pose({x,y,time,scale=1,face=1,distance=0,pace=0,leap=0,nod=0,crouch=0,sad=false,carry=false,sprint=false,excited=0,turn=1}){
      const gentle=Motion.reduced.matches,m=gentle?.38:1;
      const stride=sprint?164:126;
      const cycle=distance/stride;
      const beat=cycle*tau, lift=(sprint?13:9)*pace*m;
      const bow=crouch*m;
      const bob=lift*(.5-.5*Math.cos(beat*2))+(1-pace)*Math.sin(time*3.8)*2.7*m;
      const altitude=leap*(gentle?24:92);
      const offset=bow-bob;
      set(body,translate(x,y-altitude)+` scale(${face*scale*turn} ${scale})`);
      set(torso,translate(0,offset));
      const shake=pace*Math.sin(beat*2-.55)*4;
      const nodAngle=(nod+shake+Math.sin(time*3.35)*2.7+bow*.52)*m;
      set(head,rotate(nodAngle,40,-108));
      set(ear,rotate(m*(shake*2.7-pace*8+Math.sin(time*5.3)*4-(sad?23:0))-nodAngle*.24,6,-212));
      set(tail,rotate(m*(Math.sin(time*(sad?3:11))*(17+excited*12)+shake-12+pace*12)-(sad?28:0),-70,-83));
      set(tag,rotate(m*(pace*24*Math.sin(beat*2-.8)+Math.sin(time*4)*5),51,-93));
      const blink=Math.pow(Math.max(0,Math.cos(time*2.28)),180);
      set(eye,translate(96,-191)+` scale(1 ${n((1-.93*blink)*(sad?.55:1))})`+translate(-96,191));
      set(mouth,translate(125,-149)+` scale(1 ${n(.94+.29*Math.sin(10*time)*m)})`+translate(-125,149));
      mouth.style.visibility=sad||carry?'hidden':'visible';
      lip.setAttribute('d',sad?'M115-145Q130-160 145-146':'M109-156Q123-137 146-157');
      carried.setAttribute('visibility',carry?'visible':'hidden');
      // Two diagonal support pairs. The hind hock folds back as the knee advances.
      for(let i=0;i<4;i++){
        const front=i%2===1,far=i<2;
        const u=(cycle+[0,.5,.5,0][i])%1;
        const contact=.47, swing=clamp((u-contact)/(1-contact));
        const reach=pace*stride*contact*.5*m;
        const dx=u<contact?reach*(1-u*2/contact):-reach*Math.cos(Math.PI*swing);
        const ground=[-38,62,-62,38][i];
        const up=(sprint?30:22)*Math.sin(swing*Math.PI)*pace*m;
        const fx=ground+dx+leap*m*(front?24:-24), fy=(far?-6:0)-offset-up-leap*20*m;
        const bend=(front?-1:1)*(7+up*.38+leap*8);
        const knee=ground+dx*.36+bend, ankle=fx+(front?1:-7);
        const ky=-43+(fy+offset)*.36;
        // The foot follows a level arc. Skin stretches between hip, joint and ankle.
        legs[i].setAttribute('d',`M${ground-17} -65 Q${n(knee-16)} ${n(ky)} ${n(ankle-14)} ${n(fy-11)} L${n(ankle+10)} ${n(fy-11)} Q${n(knee+15)} ${n(ky)} ${ground+16} -60`);
        set(feet[i],translate(ankle,fy)+rotate((front?-1:1)*up*.82+leap*(front?-25:22)));
      }
    }
    return {pose,body,head,carried};
  }
  return {create,translate,rotate,arc,smooth,clamp};
})();
