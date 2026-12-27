{
const $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the call ---------- */
const beats=[
{t:"2:14",s:"Hi, this is Daniel with your bank's fraud department. Did you just spend $1,940 at a store in Houston?",a:["No, that wasn't me.", "Who is this?"]},
{t:"2:15",s:"I didn't think so. You did the right thing picking up. I can hold the next two charges while we're talking.",a:["Thank you.", "What charges?"]},
{t:"2:17",s:"This may be someone at your branch. So for now, please don't discuss it with anyone. Not even family.",a:["Not even my daughter?", "All right."]},
{t:"2:19",s:"You want proof? Good, you should. Read me the number on your screen. Now look at the back of your card.",a:["They match.", "Can I call you back?"]},
{t:"2:24",s:"If you hang up, the hold comes off and I can't get your money back. Are you still with me?",a:["I'm still here.", "I'd feel better calling the bank."]},
{t:"2:31",s:"The safest thing is to move your savings into a protected account. I'll stay with you the whole way. Is your car outside?",a:["Yes, it's in the driveway.", "Is that really necessary?"]},
{t:"2:52",s:"Keep me on the line in your pocket. If the teller asks, say it's for home repairs. They have to ask. You don't have to tell them.",a:["Home repairs. All right.", "Why would I lie to them?"]},
{t:"3:10",s:"The teller counts it once, then looks up. “That's a lot of cash. Is everything all right?”",a:["It's for home repairs.", "There's a man on the phone telling me not to talk to you."],teller:1}];
const rooms=[ // bg, ink, phone, dark, light, type width
['#f4a9b8','#3a0713','#c4122f','#8c0a20','#ea5468',112],
['#f08fa3','#3a0713','#b90f2b','#7d081b','#e34a60',102],
['#b5122b','#ffffff','#f4a9b8','#d6748b','#ffd3dc',84],
['#7a0a1e','#ffffff','#f4a9b8','#d6748b','#ffd3dc',72],
['#3a0713','#ffffff','#e8465c','#a11530','#ff8c9c',64],
['#ffffff','#3a0713','#c4122f','#8c0a20','#ea5468',106]];
const roomOf=[0,0,1,1,2,3,3,4];
let step=-1, mode='ringing', timer=0;
const room=i=>{const r=rooms[i];$('call').style.setProperty('--bg',r[0]);$('call').style.setProperty('--ink',r[1]);$('call').style.setProperty('--w',r[5]);goal=r.slice(2,5).map(rgb);if(calm)skin=goal.map(c=>[...c])};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let goal=rooms[0].slice(2,5).map(rgb), skin=goal.map(c=>[...c]);

function speak(text,big){
  clearInterval(timer);const el=$('line');el.className=big?'big':'';el.replaceChildren();
  const w=text.split(' ').map((x,i)=>{const s=document.createElement('span');s.textContent=x;if(i)el.append(' ');el.append(s);return s});
  if(calm||big)return w.forEach(s=>s.className='on');
  let i=0;timer=setInterval(()=>{if(i<w.length)w[i++].className='on';else clearInterval(timer)},95);
}
function acts(list){
  const had=$('acts').contains(document.activeElement)||document.activeElement===$('hang');
  $('acts').replaceChildren(...list.map(([t,f,main])=>{const b=document.createElement('button');b.textContent=t;if(main)b.className='main';b.onclick=f;return b}));
  if(had)$('acts').firstChild?.focus({preventScroll:true});
}
function go(i){
  step=i;mode='call';const b=beats[i];room(roomOf[i]);
  $('clock').textContent=b.t+(b.teller?', at the bank counter':i==6?', in the parking lot':', on the phone');
  $('more').textContent='';speak(b.s);$('hang').hidden=false;
  acts(b.a.map((t,k)=>[t,()=>i<7?go(i+1):k?end('told'):end('lost')]));
  pull=i/7;wake();
}
const answer=()=>{if(mode!='ringing')return;snd.click();snd.hum(true);go(0)};
function end(how){
  mode=how;const at=step;clearInterval(timer);$('hang').hidden=true;pull=0;snd.hum(false);snd.click();
  const E={
  ring:['Tuesday, 2:15','It stopped.',"You let it ring, and it cost you nothing. If it was the bank, there'll be a letter or a message, and you can call the number on your card."],
  hung:[beats[Math.max(at,0)].t+', and quiet',at<4?'You hung up.':'You hung up anyway.',at<4?`${at?at+1+' moves':'One move'} in, and he has nothing. Now dial the number on your card yourself. If it really was the bank, they'll be glad you checked.`:"That was after he'd made it feel dangerous, which is when it's hardest. Nothing you did before that moment matters. Now call the number on your card."],
  told:['3:11, at the bank counter','“Let me hang that up for you.”',"You said it out loud, and that was enough. Your savings go back in the drawer. She has seen this before."],
  lost:['3:12 in the afternoon','The money is gone.',"The teller had no reason to push. You kept every promise you made, and he had written all of them. See how it was done."]}[how];
  room(how=='lost'?4:5);$('clock').textContent=E[0];speak(E[1],how!='told');$('more').textContent=E[2];
  acts([['See what he was doing',()=>$('replay').scrollIntoView(),1],['Take the call again',again]]);
  if(how!='lost')snd.dial();wake();
}
function again(){step=-1;mode='ringing';pull=0;room(0);$('clock').textContent='Tuesday, 2:14 in the afternoon';speak('Your bank is calling.',1);$('more').textContent='Same name on the screen. What will you do this time?';
  acts([['Answer it',answer,1],['Let it ring',()=>end('ring')]]);snd.ring();wake()}
$('acts').onclick=e=>{const a=e.target.dataset?.a;if(a=='answer')answer();if(a=='ring')end('ring')};
$('hang').onclick=()=>end('hung');

/* ---------- sound, off until asked for ---------- */
const snd={on:false,c:null,h:null,
 tone(fs,at,len,v){if(!this.on)return;const c=this.c,g=c.createGain(),t=c.currentTime+at;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+len-.04);g.gain.linearRampToValueAtTime(0,t+len);g.connect(c.destination);fs.forEach(f=>{const o=c.createOscillator();o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+len)})},
 ring(){clearTimeout(this.rt);if(this.on&&mode=='ringing'){this.tone([440,480],0,1.8,.05);this.rt=setTimeout(()=>this.ring(),4600)}},
 click(){this.tone([190],0,.05,.16);this.tone([90],.03,.06,.2)},
 dial(){this.tone([350,440],.35,2.2,.045)},
 hum(b){if(this.h){this.h.stop();this.h=null}if(b&&this.on){const c=this.c,n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.5;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=n;s.loop=true;f.type='bandpass';f.frequency.value=1300;g.gain.value=.012;s.connect(f).connect(g).connect(c.destination);s.start();this.h=s}},
 pluck(p){if(!this.on)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type='triangle';o.frequency.value=90+p*330;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g).connect(c.destination);o.start();o.stop(t+.7)}};
$('snd').onclick=e=>{snd.on=!snd.on;e.target.textContent=snd.on?'Sound: on':'Sound: off';e.target.setAttribute('aria-pressed',snd.on);
 if(snd.on){try{snd.c=snd.c||new (window.AudioContext||webkitAudioContext)();snd.c.resume()}catch{snd.on=false}snd.ring();snd.hum(mode=='call')}else{snd.hum(false);clearTimeout(snd.rt);snd.c?.suspend()}};

/* ---------- the telephone: a 600 x 600 drawing with a simulated cord ---------- */
const cv=$('phone'),g=cv.getContext('2d'),VW=600,VH=628,N=30,LEN=385;
let k=1,ox=0,oy=0,pull=0,drag=null,seen=true,raf=0,rest=0,T=0;
const hook={x:262,y:262,r:0},hs={...hook},base={x:408,y:270,r:0};
const jack=()=>({x:base.x-58+Math.sin(base.r)*-165,y:base.y+168});
const tail=()=>{const c=Math.cos(hs.r),s=Math.sin(hs.r);return{x:hs.x+4*c-124*s,y:hs.y+4*s+124*c}};
const pts=[...Array(N+1)].map((_,i)=>({x:330-60*i/N,y:440,px:330-60*i/N,py:440}));
function size(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=r.width*d;cv.height=r.height*d;k=Math.min(cv.width/VW,cv.height/VH);ox=(cv.width-VW*k)/2;oy=(cv.height-VH*k)/2;wake()}
function sim(){
  T+=1/60;
  const ring=mode=='ringing'&&!calm&&T%3<1.5, up=mode=='call';
  // the harder he pulls, the further the handset is dragged from the wall
  const to=up?{x:196-pull*62,y:232-pull*132,r:.35+pull*.75}:hook;
  if(!drag){const e=calm?1:.09;hs.x+=(to.x-hs.x)*e;hs.y+=(to.y-hs.y)*e;hs.r+=(to.r-hs.r)*e}
  if(ring&&!drag){hs.r=Math.sin(T*62)*.022;hs.x=hook.x+Math.sin(T*55)*1.6}
  if(up&&pull>.5&&!calm&&!drag){hs.x+=Math.sin(T*41)*(pull-.5)*1.4}
  base.r+=((up?-pull*pull*.075:ring?Math.sin(T*58)*.004:0)-base.r)*(calm?1:.1);
  const a=jack(),b=tail(),seg=(LEN-pull*84)/N;
  for(const p of pts){const vx=(p.x-p.px)*.965,vy=(p.y-p.py)*.965;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.42}
  for(let n=0;n<14;n++){pts[0].x=a.x;pts[0].y=a.y;pts[N].x=b.x;pts[N].y=b.y;
    for(let i=0;i<N;i++){const p=pts[i],q=pts[i+1],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,m=(d-seg)/d*.5;p.x+=dx*m;p.y+=dy*m;q.x-=dx*m;q.y-=dy*m}}
  pts[0].x=a.x;pts[0].y=a.y;pts[N].x=b.x;pts[N].y=b.y;
  for(let j=0;j<3;j++)for(let c=0;c<3;c++)skin[j][c]+=(goal[j][c]-skin[j][c])*.12;
}
const css=c=>`rgb(${c.map(Math.round)})`;
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function cord(){
  const a=pts[0],b=pts[N],r=Math.min(1,Math.hypot(b.x-a.x,b.y-a.y)/(LEN-pull*84)),A=11.5*(1-Math.pow(r,3)*.86),turns=38,S=turns*14,B=new Path2D,F=new Path2D;
  let was=null;
  for(let i=0;i<=S;i++){const u=i/S*N,j=Math.min(N-1,u|0),f=u-j,p0=pts[Math.max(0,j-1)],p=pts[j],q=pts[j+1],q1=pts[Math.min(N,j+2)];
    const x=p.x+(q.x-p.x)*f,y=p.y+(q.y-p.y)*f;let tx=(q.x-p0.x)*(1-f)+(q1.x-p.x)*f,ty=(q.y-p0.y)*(1-f)+(q1.y-p.y)*f;const d=Math.hypot(tx,ty)||1;tx/=d;ty/=d;
    const e=Math.min(1,i/16,(S-i)/16),th=i/14*Math.PI*2,s=Math.sin(th)*A*e,c=Math.cos(th)*A*.62*e;
    const P=[x-ty*s+tx*c,y+tx*s+ty*c];if(was){const L=Math.cos(th)<0?B:F;L.moveTo(...was);L.lineTo(...P)}was=P}
  g.lineCap='round';g.lineWidth=6;g.strokeStyle=css(skin[1]);g.stroke(B);g.lineWidth=7;g.strokeStyle=css(skin[0]);g.stroke(F);
  g.save();g.translate(-1.2,-1.6);g.lineWidth=1.8;g.strokeStyle=css(skin[2]);g.stroke(F);g.restore();
}
function handset(){
  const cup=y=>{g.save();g.translate(6,y);g.rotate(y<0?.14:-.14);
    g.fillStyle=css(skin[1]);rr(-26,-31,70,62,[22,12,12,22]);g.fill();
    g.fillStyle=css(skin[0]);rr(-28,-33,60,60,[24,10,10,24]);g.fill();
    g.fillStyle=css(skin[2]);rr(-16,-29,38,5,3);g.fill();
    g.fillStyle=css(skin[1]);rr(30,-27,14,52,5);g.fill();g.restore()};
  g.save();g.translate(hs.x,hs.y);g.rotate(hs.r);
  g.lineCap='round';
  const bar=(w,dx,col)=>{g.beginPath();g.moveTo(-6+dx,-96);g.bezierCurveTo(-42+dx,-60,-42+dx,60,-6+dx,96);g.lineWidth=w;g.strokeStyle=col;g.stroke()};
  bar(38,3,css(skin[1]));bar(34,-1,css(skin[0]));cup(-98);cup(98);bar(4,-13,css(skin[2]));
  g.restore();
}
function phone(){
  g.save();g.translate(base.x,base.y);g.rotate(base.r);
  g.fillStyle='rgba(58,7,19,.16)';rr(-96,-150,214,344,34);g.fill();
  g.fillStyle=css(skin[1]);rr(-108,-168,220,346,34);g.fill();
  const m=g.createLinearGradient(-100,-170,90,170);m.addColorStop(0,css(skin[2]));m.addColorStop(.28,css(skin[0]));m.addColorStop(1,css(skin[0]));
  g.fillStyle=m;rr(-108,-172,210,338,32);g.fill();
  // cradle
  g.fillStyle=css(skin[1]);rr(-116,-128,34,54,9);g.fill();rr(-116,68,34,54,9);g.fill();
  // caller display
  g.fillStyle='#3a0713';rr(-62,-142,144,74,10);g.fill();g.fillStyle='#d9e6a8';rr(-54,-134,128,58,5);g.fill();
  g.fillStyle='#3a0713';g.textAlign='left';g.font='800 18px Archivo,Arial';
  const live=mode=='ringing'||mode=='call';
  g.fillText(live?'YOUR BANK':mode=='ring'?'1 missed call':'Call ended',-46,-108);
  g.font='600 15px Archivo,Arial';g.fillText(mode=='ringing'?'calling':mode=='call'?beats[step].t:mode=='lost'?'3:12':'have a nice day',-46,-87);
  // keys
  g.textAlign='center';'123456789*0#'.split('').forEach((c,i)=>{const x=-54+(i%3)*47,y=-46+(i/3|0)*46;
    g.fillStyle=css(skin[1]);rr(x,y+4,38,34,8);g.fill();g.fillStyle='#fff6f8';rr(x,y,38,34,8);g.fill();g.fillStyle='#3a0713';g.font='700 18px Archivo,Arial';g.fillText(c,x+19,y+23)});
  g.restore();
}
function draw(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,ox,oy);phone();cord();handset()}
function loop(){raf=0;sim();draw();const quiet=mode!='ringing'&&!drag&&++rest>420;if(seen&&!quiet)raf=requestAnimationFrame(loop)}
function wake(){rest=0;if(calm){for(let i=0;i<240;i++)sim();draw()}else if(!raf&&seen)raf=requestAnimationFrame(loop)}
const at=e=>{const r=cv.getBoundingClientRect(),d=cv.width/r.width;return{x:((e.clientX-r.left)*d-ox)/k,y:((e.clientY-r.top)*d-oy)/k}};
const hit=p=>Math.abs(p.x-hs.x)<75&&Math.abs(p.y-hs.y)<145;
cv.addEventListener('touchstart',e=>{if(hit(at(e.touches[0])))e.preventDefault()},{passive:false});
cv.onpointerdown=e=>{const p=at(e);if(!hit(p)||!(mode=='ringing'||mode=='call'))return;drag={x:hs.x-p.x,y:hs.y-p.y};cv.setPointerCapture(e.pointerId);cv.className='held';wake()};
cv.onpointermove=e=>{if(!drag)return;const p=at(e);hs.x=p.x+drag.x;hs.y=p.y+drag.y;const a=jack(),d=Math.hypot(hs.x-a.x,hs.y+110-a.y);if(d>LEN){hs.x=a.x+(hs.x-a.x)*LEN/d;hs.y=a.y+(hs.y-a.y)*LEN/d}hs.r=(hook.x-hs.x)/260;wake()};
const drop=()=>{if(!drag)return;drag=null;cv.className='';const d=Math.hypot(hs.x-hook.x,hs.y-hook.y);if(mode=='ringing'&&d>50)answer();else if(mode=='call'&&d<60)end('hung');wake()};
cv.onpointerup=drop;cv.onpointercancel=drop;
const sizer=new ResizeObserver(size);sizer.observe(cv);
const eye=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)wake()});eye.observe(cv);
document.fonts?.ready.then(wake);

/* ---------- the replay, with a cord you can pluck ---------- */
let H=0,W=0,pl=null;
const tight=v=>v<.84?v/.84:Math.max(0,1-(v-.84)/.07);
function strand(){
  if(!H)return;let B='',F='',th=0,was=null,wb=null;const now=performance.now()/1000,max=W/2-5;
  for(let y=6;y<H-6;){const p=tight(y/H),A=max*Math.pow(1-p,1.15)+.6,pitch=23+p*p*34,n=16,e=Math.min(1,y/30,(H-y)/30);
    const w=pl?pl.a*Math.exp(-(now-pl.t)*3.2)*Math.sin((now-pl.t)*46)*Math.exp(-(((y-pl.y)/150)**2)):0;
    const P=(W/2+Math.sin(th)*A*e+w).toFixed(1)+' '+(y+Math.cos(th)*A*.42*e).toFixed(1),back=Math.cos(th)>0;
    if(was){const s=(back===wb?'':'M'+was)+'L'+P;back?B+=s:F+=s}wb=back;was=P;th+=Math.PI*2/n;y+=pitch/n}
  $('cb').setAttribute('d',B.replace(/^L/,'M'));$('cf').setAttribute('d',F.replace(/^L/,'M'));
  if(pl){if(now-pl.t<1.6)requestAnimationFrame(strand);else pl=null}
}
const cordSize=new ResizeObserver(()=>{H=$('steps').clientHeight;W=$('cord').getBoundingClientRect().width;strand()});cordSize.observe($('steps'));
$('steps').addEventListener('pointermove',e=>{if(calm||pl&&performance.now()/1000-pl.t<.35)return;const r=$('cord').getBoundingClientRect();if(Math.abs(e.clientX-r.left-r.width/2)>9)return;const idle=!pl;pl={y:e.clientY-r.top,t:performance.now()/1000,a:12};snd.pluck(tight(pl.y/H));if(idle)strand()});

/* ---------- the card ---------- */
const F=['n1','t1','n2','t2','q'],KEY='sotl-card',get=()=>({...Object.fromEntries(F.map(i=>[i,$(i).value.trim()])),say:document.querySelector('[name=say]:checked').value});
function put(d){if(!d)return;F.forEach(i=>{if(d[i])$(i).value=d[i]});const r=[...document.querySelectorAll('[name=say]')].find(x=>x.value==d.say);if(r)r.checked=true}
const rows=d=>[['Say this',d.say],['Then call',[d.n1,d.t1].filter(Boolean).join(', ')],['Or call',[d.n2,d.t2].filter(Boolean).join(', ')],['If they say they are family, ask',d.q]];
function show(){const d=get();$('dl').replaceChildren(...rows(d).flatMap(([a,b])=>{const t=document.createElement('dt'),v=document.createElement('dd');t.textContent=a;v.textContent=b;if(!b)v.className='blank';return[t,v]}));try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}}
try{put(JSON.parse(localStorage.getItem(KEY)))}catch{}
$('form').oninput=show;$('form').onsubmit=e=>e.preventDefault();show();
$('clear').onclick=()=>{$('form').reset();show();$('said').textContent='Cleared.'};
$('copy').onclick=async()=>{const t='Hang up first.\n\n'+rows(get()).map(([a,b])=>a+': '+(b||'________________')).join('\n');try{await navigator.clipboard.writeText(t);$('said').textContent='Copied.'}catch{$('said').textContent='Copying is blocked here. Select the card and copy it by hand.'}};
function picture(){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=1500;c.height=1050;x.fillStyle='#fff';x.fillRect(0,0,1500,1050);x.fillStyle='#b5122b';x.fillRect(0,0,1500,28);x.font='800 150px Archivo,Arial';x.fillText('Hang up first.',80,210);
  const wrap=(t,y)=>{let l='';for(const w of t.split(' ')){if(x.measureText(l+w).width>1330){x.fillText(l,80,y);y+=58;l=''}l+=w+' '}x.fillText(l,80,y);return y};
  let y=300;x.fillStyle='#3a0713';for(const[a,b]of rows(get())){x.font='500 32px Archivo,Arial';x.fillText(a,80,y);y+=58;if(b){x.font='700 50px Archivo,Arial';y=wrap(b,y)}else x.fillRect(80,y+8,800,3);y+=82}
  return new Promise(r=>c.toBlob(r,'image/png'))}
$('save').onclick=async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(await picture());a.download='hang-up-first.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);$('said').textContent='Saved.'};
$('print').onclick=()=>print();
$('send').onclick=async()=>{const url=location.origin+'/',d={title:'Stay on the line',text:'This pretend phone call shows how bank scams work. Try it, then fill in the card at the end.',url};
  if(navigator.share)try{return await navigator.share(d)}catch(e){if(e.name=='AbortError')return}
  try{await navigator.clipboard.writeText(url);$('sent').textContent='Link copied. Paste it into a message.'}catch{$('sent').textContent='Send them this address: '+url}};
}
