// Program metrics and grant report demo. Every number is fictional.
{
const root=document.getElementById('pmx'); if(root){
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const C={inp:'#2F7F79',onl:'#1a9a88'};
const P={
 'Public programs':{metrics:[['Programs held',22],['People attending',6840],['Watched online',3920],['States reached online',41]],inp:[240,280,350,200,310,0,0,160,400,375,345,260],onl:[270,320,370,290,400,220,0,180,510,480,470,410]},
 'Fellowship':{metrics:[['Fellows enrolled',12],['Mentor sessions',96],['Travel trips completed',19],['Fellows completing',0]],inp:[24,24,24,24,24,12,0,0,24,24,24,12],onl:[0,0,0,0,0,0,0,0,0,0,0,0]},
 'Educator workshops':{metrics:[['Workshops held',6],['Teachers trained',174],['Schools represented',88],['Curriculum downloads',1240]],inp:[0,32,28,0,40,0,30,0,0,44,0,0],onl:[0,10,0,0,12,0,0,0,0,8,0,0]},
 'Member engagement':{metrics:[['Member events',6],['Members attending',402],['Member-only briefings',3],['New members',37]],inp:[90,0,0,0,180,160,0,0,0,0,120,0],onl:[52,0,0,88,0,0,0,0,121,0,36,0]},
};
const GRANTS={
 'Riverside Foundation · Public programs, 2026':{due:'Jan 31, 2027',period:'Jan 1 to Dec 31, 2026',rows:[['Public programs held',24,22,'Campaigns, type Public Program, status Completed'],['People attending in person or online',6000,6840,'Campaign Members, status Attended or Attended Online'],['Programs held outside New York',3,2,'Campaign city is not New York'],['Online viewers outside New York','40%','52%','Attended Online, mailing state not NY']]},
 'Saltmarsh Fund · Fellowship, 2026':{due:'Dec 31, 2026',period:'Jan 1 to Dec 31, 2026',rows:[['Fellows enrolled',12,12,'Applications in the 2026 cycle, status Enrolled'],['Travel trips completed',24,19,'Travel Grants, status Report Received'],['Fellows completing the program',10,0,'Status Completed, set after the December review']]},
 'Empire Humanities Fund · Educator workshops':{due:'Mar 15, 2027 (interim)',period:'Sep 1, 2026 to Aug 31, 2027',rows:[['Workshops held',8,6,'Campaigns, type Workshop, status Completed'],['Teachers trained',200,174,'Campaign Members, status Attended'],['Schools represented',75,88,'Distinct Accounts of attending teachers']]},
};
let tab='programs', prog='Public programs', grant=Object.keys(GRANTS)[0];
const num=v=>typeof v==='number'?v.toLocaleString('en-US'):v;
const pct=v=>typeof v==='number'?v:parseFloat(v);
function render(){
  root.innerHTML=`<div class="gd-top"><div class="gd-tabs" role="tablist"><button data-t="programs" class="${tab==='programs'?'on':''}">All programs</button><button data-t="grant" class="${tab==='grant'?'on':''}">Grant report</button><button data-t="year" class="${tab==='year'?'on':''}">Year-end report</button></div><span class="muted sm">Calendar year 2026 · Data as of Dec 15, 2026</span></div><div id="pmx-b"></div><div class="gd-tip" hidden id="pmx-tip"></div>`;
  root.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render();});
  const b=root.querySelector('#pmx-b');
  if(tab==='programs'){
    const p=P[prog];
    b.innerHTML=`<div class="ctl"><label for="pmx-p">Program</label><select id="pmx-p">${Object.keys(P).map(k=>`<option${k===prog?' selected':''}>${k}</option>`).join('')}</select></div>
    <div class="gd-tiles">${p.metrics.map(([k,v])=>`<div class="gd-tile"><div class="gd-tl">${k}</div><div class="gd-v">${num(v)}</div><div class="gd-sub">${v===0?'Counted after the December review':'Year to date'}</div></div>`).join('')}</div>
    <div class="gd-card"><h4>Attendance by month</h4><div class="gd-legend"><span><i style="background:${C.inp}"></i>In person</span><span><i style="background:${C.onl}"></i>Online</span></div><div id="pmx-c"></div></div>`;
    b.querySelector('#pmx-p').onchange=e=>{prog=e.target.value;render();};
    chart(b.querySelector('#pmx-c'),p);
  } else if(tab==='grant'){
    const g=GRANTS[grant];
    const st=(t,a)=>{const r=pct(a)/pct(t); return r>=1?['Met','met','✓']:r>=0.85?['On track','ok','◷']:a===0?['Not yet counted','nc','○']:['Behind','behind','!'];};
    const rows=g.rows.map(r=>({r,s:st(r[1],r[2]),p:Math.min(100,pct(r[2])/pct(r[1])*100)}));
    const met=rows.filter(x=>x.s[1]==='met').length;
    b.innerHTML=`<div class="ctl"><label for="pmx-g">Grant</label><select id="pmx-g">${Object.keys(GRANTS).map(k=>`<option${k===grant?' selected':''}>${k}</option>`).join('')}</select><span class="muted">Period ${g.period} · Report due <b style="color:var(--text)">${g.due}</b></span></div>
    <div class="gd-card"><div class="scroll"><table class="gd-t"><thead><tr><th>Deliverable</th><th>Target</th><th>Actual</th><th style="width:22%">Progress</th><th>Status</th><th>Counted from</th></tr></thead><tbody>
    ${rows.map(({r,s,p})=>`<tr><td><b>${r[0]}</b></td><td>${num(r[1])}</td><td>${num(r[2])}</td><td><div class="gd-meter" style="margin:0"><i style="width:${p}%;background:${s[1]==='behind'?'#b07d2b':'#2F7F79'}"></i></div></td><td><span class="gs gs-${s[1]}">${s[2]} ${s[0]}</span></td><td class="sm muted">${r[3]}</td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="gd-card"><h4>Numbers for the narrative</h4><p class="letter" style="margin:0">${rows.map(({r})=>`${r[0]}: <b>${num(r[2])}</b> against a goal of ${num(r[1])}.`).join(' ')} ${met} of ${rows.length} deliverables met so far.${rows.some(x=>x.s[1]==='behind')?' <span class="muted">Behind-target items need a sentence of explanation before the report is sent.</span>':''}</p>
    <p class="muted sm">Staff write the story. Salesforce supplies the numbers, so they match what the board saw.</p></div>`;
    b.querySelector('#pmx-g').onchange=e=>{grant=e.target.value;render();};
  } else {
    const tot=(k)=>Object.values(P).reduce((a,p)=>a+p[k].reduce((x,y)=>x+y,0),0);
    b.innerHTML=`<div class="gd-tiles"><div class="gd-tile"><div class="gd-tl">People reached in person</div><div class="gd-v">${tot('inp').toLocaleString()}</div><div class="gd-sub">Attendance across all programs</div></div><div class="gd-tile"><div class="gd-tl">People reached online</div><div class="gd-v">${tot('onl').toLocaleString()}</div><div class="gd-sub">Livestream and online sessions</div></div><div class="gd-tile"><div class="gd-tl">Unique people</div><div class="gd-v">5,212</div><div class="gd-sub">Each Contact counted once, across programs</div></div><div class="gd-tile"><div class="gd-tl">Partner organizations involved</div><div class="gd-v">46</div><div class="gd-sub">Accounts linked to a program this year</div></div></div>
    <div class="gd-card"><h4>By program</h4><div class="scroll"><table class="gd-t"><thead><tr><th>Program</th><th>Headline</th><th>In person</th><th>Online</th><th>Grants reporting on it</th></tr></thead><tbody>
    ${Object.entries(P).map(([k,p])=>`<tr><td><b>${k}</b></td><td>${num(p.metrics[0][1])} ${p.metrics[0][0].toLowerCase()}</td><td>${p.inp.reduce((a,b)=>a+b,0).toLocaleString()}</td><td>${p.onl.reduce((a,b)=>a+b,0).toLocaleString()}</td><td class="sm">${Object.keys(GRANTS).filter(g=>g.toLowerCase().includes(k.split(' ')[0].toLowerCase().slice(0,6))).map(g=>g.split(' · ')[0]).join(', ')||'<span class="muted">None</span>'}</td></tr>`).join('')}
    </tbody></table></div><p class="muted sm">Unique people is smaller than the sum because many people attend more than one program. The report says which number it uses.</p></div>`;
  }
}
function chart(el,p){
  const w=640,h=220,m={t:10,r:10,b:26,l:40};
  const x=d3.scaleBand().domain(MONTHS).range([m.l,w-m.r]).padding(.25), x1=d3.scaleBand().domain(['inp','onl']).range([0,x.bandwidth()]).padding(.12);
  const mx=d3.max(MONTHS.map((_,i)=>Math.max(p.inp[i],p.onl[i])))||1, y=d3.scaleLinear().domain([0,mx]).nice(4).range([h-m.b,m.t]);
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${w} ${h}`).attr('role','img').attr('aria-label','Attendance by month');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('class','gd-grid').attr('x1',m.l).attr('x2',w-m.r).attr('y1',y).attr('y2',y);
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('class','gd-ax').attr('x',m.l-6).attr('y',d=>y(d)+4).attr('text-anchor','end').text(d=>d);
  svg.append('g').selectAll('text').data(MONTHS).join('text').attr('class','gd-ax').attr('x',d=>x(d)+x.bandwidth()/2).attr('y',h-8).attr('text-anchor','middle').text(d=>d);
  const tip=root.querySelector('#pmx-tip');
  MONTHS.forEach((mo,i)=>['inp','onl'].forEach(k=>{const v=p[k][i]; if(!v) return;
    svg.append('rect').attr('x',x(mo)+x1(k)).attr('y',y(v)).attr('width',x1.bandwidth()).attr('height',y(0)-y(v)).attr('rx',2).attr('fill',C[k]);}));
  svg.append('g').selectAll('rect').data(MONTHS).join('rect').attr('x',d=>x(d)-4).attr('width',x.bandwidth()+8).attr('y',m.t).attr('height',h-m.t-m.b).attr('fill','transparent')
    .on('mousemove',(e,d)=>{const i=MONTHS.indexOf(d);const r=root.getBoundingClientRect();tip.hidden=false;tip.innerHTML=`<b>${d}</b><br>In person: ${p.inp[i]}<br>Online: ${p.onl[i]}`;tip.style.left=Math.min(e.clientX-r.left+12,r.width-200)+'px';tip.style.top=(e.clientY-r.top+12)+'px';})
    .on('mouseleave',()=>tip.hidden=true);
}
render();
}}
