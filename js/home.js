(function(){

// font picker

const NS='http://www.w3.org/2000/svg', $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
// buildings + billboards
const B=$('bldg'), BB=$('boards'), RF=$('reflect');
// distant skyline: Empire State + Chrysler + towers
const SK=$('skyline');
SK.innerHTML=`<g fill="#3b4560">
<rect x="150" y="190" width="70" height="370"/><rect x="230" y="240" width="60" height="320"/>
<path d="M330,560 L330,200 L345,200 L345,170 L355,170 L355,150 L362,150 L362,120 L368,120 L370,70 L372,120 L378,120 L378,150 L385,150 L385,170 L395,170 L395,200 L410,200 L410,560Z"/>
<path d="M880,560 L880,230 L890,230 Q910,180 930,230 L940,230 L940,560Z"/><path d="M905,195 Q910,150 915,195Z M910,150 L910,105" stroke="#3b4560" stroke-width="2"/>
<path d="M895,232 Q910,200 925,232 M899,218 Q910,192 921,218 M903,205 Q910,185 917,205" stroke="#55617d" stroke-width="2" fill="none"/>
<rect x="1000" y="210" width="80" height="350"/><rect x="1090" y="260" width="70" height="300"/><rect x="40" y="260" width="80" height="300"/></g>`;
// mid buildings
let x=-20, idx=0;
while(x<1220){const w=rnd(95,175),h=rnd(300,520),top=560-h;const brick=(idx%3===0);
 const g=document.createElementNS(NS,'g');
 g.innerHTML=`<rect class="bld" x="${x}" y="${top}" width="${w}" height="${h}" fill="${brick?'#2b2632':['#222a3a','#283042','#1d2433'][idx%3]}"/>`+
 `<rect class="bld" x="${x-3}" y="${top}" width="${w+6}" height="6" fill="#161b26"/>`;
 // windows
 for(let wy=top+22;wy<540;wy+=24)for(let wx=x+12;wx<x+w-12;wx+=20){if(Math.random()<.28)g.innerHTML+=`<rect class="win" x="${wx}" y="${wy}" width="8" height="12" fill="#e5b84b" opacity="${rnd(.15,.5).toFixed(2)}"/>`;}
 // water tower
 if(Math.random()<.55){const tx=x+rnd(18,w-40);g.innerHTML+=`<g class="wt" fill="#141924"><rect x="${tx+3}" y="${top-14}" width="2" height="14"/><rect x="${tx+19}" y="${top-14}" width="2" height="14"/><rect x="${tx}" y="${top-40}" width="24" height="27" rx="3"/><path d="M${tx-2},${top-40} L${tx+12},${top-54} L${tx+26},${top-40}Z"/></g>`;}
 // fire escape on brick buildings
 if(brick){const fx=x+w*0.25,fw=w*0.5;for(let fy=top+50;fy<520;fy+=52){g.innerHTML+=`<g class="fe" stroke="#0f131b" stroke-width="2" fill="none"><path d="M${fx},${fy} H${fx+fw}"/><path d="M${fx},${fy-12} H${fx+fw}" opacity=".6"/><path d="M${fx+fw*0.15},${fy} L${fx+fw*0.8},${fy+40}"/></g>`;}}
 B.appendChild(g); x+=w+rnd(3,14); idx++;}
// crosswalk
const CR=$('cross');for(let i=0;i<9;i++){const x0=180+i*95;CR.innerHTML+=`<path class="zebra" d="M${x0},640 L${x0+50},640 L${x0+64},700 L${x0+8},700Z" fill="#cfd3da" opacity=".16"/>`;}
// steam from manholes
const ST=$('steam');[[300,640],[960,660]].forEach(([sx,sy],k)=>{for(let i=0;i<4;i++)ST.innerHTML+=`<ellipse class="puff" cx="${sx}" cy="${sy}" rx="${30+i*8}" ry="${16+i*4}" fill="#c9cfdb" opacity="0" filter="url(#glow)" style="animation-delay:${k*1.3+i*1.1}s"/>`;});
// taxis
const TX=$('taxis');[[0,690,1,14],[1,612,-1,19]].forEach(([k,ty,dir,dur])=>{const t=document.createElementNS(NS,'g');t.setAttribute('class','taxi');t.style.setProperty('--dur',dur+'s');t.style.setProperty('--anim',dir>0?'driveR':'driveL');t.style.animationDelay=(k*4)+'s';
 const sc=ty>650?1:.7;
 t.innerHTML=`<g transform="translate(0,${ty}) scale(${dir*sc},${sc})"><path d="M-70,0 L-66,-22 Q-60,-30 -40,-32 L-24,-46 Q-18,-50 0,-50 L28,-50 Q36,-50 42,-44 L54,-32 Q70,-30 72,-18 L72,0Z" fill="#E5B84B"/><rect x="-20" y="-44" width="22" height="12" fill="#2a3346"/><rect x="6" y="-44" width="28" height="12" fill="#2a3346"/><rect x="-6" y="-58" width="20" height="8" rx="2" fill="#f4eee3"/><circle cx="-44" cy="0" r="10" fill="#111"/><circle cx="46" cy="0" r="10" fill="#111"/><path d="M72,-14 L260,-40 L260,20Z" fill="#fff6d8" opacity=".14"/><ellipse cx="70" cy="-12" rx="4" ry="3" fill="#fff6d8"/></g>`;
 TX.appendChild(t);});
const boards=[[640,60,230,120,'#2F7F79','data that tells a story'],[910,40,250,140,'#c96f8f','people before process'],[700,220,190,100,'#E5B84B','less busywork, more mission'],[940,230,180,90,'#E2583E','every record is a person'],[560,330,140,70,'#3f74b8','made for humans'],[1060,360,120,70,'#E2583E','♥ NYC'],[60,40,120,60,'#3a4a63',''],[230,20,160,70,'#4b3f5a','']];
boards.forEach(([bx,by,bw,bh,c,t],i)=>{const g=document.createElementNS(NS,'g');g.setAttribute('class',i%2?'bb flick':'bb');g.style.animationDelay=(.15*i)+'s';
 g.innerHTML=`<rect class="glowb" x="${bx-10}" y="${by-10}" width="${bw+20}" height="${bh+20}" fill="${c}" filter="url(#glow)" opacity=".55"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="${c}" filter="url(#wc)" opacity=".8"/><text class="bbtext" x="${bx+bw/2}" y="${by+bh/2+12}" text-anchor="middle" font-size="${Math.min(40,bw*1.75/Math.max(4,t.length))}" ${t.length>10?`textLength="${bw-28}" lengthAdjust="spacingAndGlyphs"`:""}>${t}</text>`;
 BB.appendChild(g);
 const rf=document.createElementNS(NS,'rect');rf.setAttribute('x',bx);rf.setAttribute('y',570+(560-by-bh)*.18);rf.setAttribute('width',bw);rf.setAttribute('height',bh*.5);rf.setAttribute('fill',c);rf.setAttribute('filter','url(#glow)');RF.appendChild(rf);});
// crowd with umbrellas
const UCOL=['#E2583E','#2F7F79','#E5B84B','#c96f8f','#3f74b8','#F2C6B4','#8fb98b'];
function person(g,cx,base,s,col,dir){const p=document.createElementNS(NS,'g');p.setAttribute('class','walker');p.style.animationDelay=rnd(.2,1.4)+'s';
 const d=document.createElementNS(NS,'g');d.setAttribute('class','drift');d.style.setProperty('--d',rnd(10,22)+'s');d.style.setProperty('--dx',(dir*rnd(30,90))+'px');
 const b=document.createElementNS(NS,'g');b.setAttribute('class','bob');b.style.animationDelay=rnd(0,.9)+'s';
 const coat=['#2c3a52','#34405a','#3b3f58','#2f4557'][Math.floor(rnd(0,4))];
 b.innerHTML=`<g transform="translate(${cx},${base}) scale(${s})" opacity=".85"><path d="M-14,-80 Q-18,-30 -14,0 Q0,6 14,0 Q18,-30 14,-80 Q0,-90 -14,-80Z" fill="${coat}"/><circle cx="0" cy="-90" r="9" fill="${coat}"/><path d="M0,-96 L0,-128" stroke="#3a3d46" stroke-width="1.8"/><path class="ucan" style="--c:${col}" d="M-40,-122 Q0,-162 40,-122 Q30,-127 20,-122 Q10,-128 0,-122 Q-10,-128 -20,-122 Q-30,-127 -40,-122Z" fill="#46526e"/></g>`;
 d.appendChild(b);p.appendChild(d);g.appendChild(p);}
[[ 'crowdBack',18,598,.5,.7],['crowdMid',12,652,.72,.88],['crowdFront',7,748,1,1]].forEach(([id,n,base,s,op])=>{const g=$(id);g.setAttribute('opacity',op);for(let i=0;i<n;i++){let cx=rnd(20,1180);if(id==='crowdFront'&&cx>560&&cx<820)cx+=rnd(260,380);person(g,cx,base+rnd(-6,6),s*rnd(.92,1.08),UCOL[Math.floor(rnd(0,UCOL.length))],Math.random()<.5?-1:1);}});
// rain
const cv=$('rain'),cx2=cv.getContext('2d');let drops=[];
function size(){const r=cv.getBoundingClientRect();cv.width=r.width*devicePixelRatio;cv.height=r.height*devicePixelRatio;drops=Array.from({length:Math.round(r.width/5)},()=>({x:rnd(0,cv.width),y:rnd(0,cv.height),l:rnd(10,24)*devicePixelRatio,v:rnd(9,16)*devicePixelRatio,o:rnd(.12,.35)}));}
size();addEventListener('resize',size);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(){cx2.clearRect(0,0,cv.width,cv.height);cx2.lineWidth=1.2*devicePixelRatio;cx2.lineCap='round';for(const d of drops){cx2.strokeStyle=`rgba(220,228,240,${d.o})`;cx2.beginPath();cx2.moveTo(d.x,d.y);cx2.lineTo(d.x-d.l*.18,d.y+d.l);cx2.stroke();d.y+=d.v;d.x-=d.v*.18;if(d.y>cv.height){if(document.getElementById('hero').classList.contains('bright')){d.o=0;}d.y=-d.l;d.x=rnd(0,cv.width*1.1);}}
 if(!reduce)requestAnimationFrame(tick);}
tick();
// me: turn around
const me=$('me'),hint=document.querySelector('.hint');
const hero=$('hero');
const reveal=()=>{if(hero.classList.contains('bright')||me.classList.contains('turning'))return;hint.classList.add('gone');me.classList.add('turning');setTimeout(()=>{me.classList.remove('turning');me.classList.add('turned');},450);setTimeout(()=>hero.classList.add('bright'),700);};
me.addEventListener('mouseenter',reveal);me.addEventListener('click',reveal);me.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();reveal();}});

// featured page flip
const book=$('book');new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){book.classList.add('in');o.disconnect();}}),{threshold:.2}).observe(book);
book.querySelectorAll('.page').forEach(p=>p.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;e.preventDefault();p.classList.add('turning');setTimeout(()=>{location.href=p.getAttribute('href');},600);}));
addEventListener('pageshow',()=>book.querySelectorAll('.page.turning').forEach(p=>p.classList.remove('turning')));

})();
