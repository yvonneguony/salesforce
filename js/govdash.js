// Governance dashboard prototype. Every name and number is fictional.
{
const C={board:'#0b5cab',members:'#1a9a88',partners:'#b07d2b',last:'#a39a88'};
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const k=n=>n>=1e6?'$'+(n/1e6).toFixed(2)+'M':'$'+Math.round(n/1000)+'K';
const AS_OF='Dec 15, 2026', PREV='Nov 15, 2026';
// ---- data
const DIR=[
['Margaret Ellis','Chair','Executive',50000,'Given',0,120000,4,5],['Robert Chang','Vice Chair','Executive',25000,'Given',0,60000,4,4],
['Susan Patel','Treasurer','Audit and Finance',15000,'Given',0,20000,4,3],['David Kim','Secretary','Governance',10000,'Given',0,5000,3,4],
['Angela Ruiz','Director','Development',25000,'Given',5000,85000,4,6],['Brian Foster','Director','Programs',5000,'Given',0,0,2,2],
['Catherine Lowe','Director','Development',20000,'Pledged',0,40000,4,3],['Daniel Wu','Director','Audit and Finance',10000,'Given',0,10000,3,1],
['Elaine Brooks','Director','Programs',2500,'Given',0,0,4,5],['Frank Morales','Director','Governance',15000,'Given',0,25000,3,2],
['Grace Okoye','Director','Development',30000,'Given',10000,150000,4,4],['Henry Liu','Director','Programs',0,'Not yet',0,0,1,0],
['Irene Novak','Director','Audit and Finance',7500,'Given',0,0,4,2],['James Whitaker','Director','Executive',40000,'Given',0,30000,4,3],
['Karen Yoshida','Director','Programs',5000,'Pledged',0,0,3,3],['Louis Bernard','Director','Development',12000,'Given',0,15000,2,1],
['Michelle Tan','Director','Governance',10000,'Given',0,0,4,4],['Nathan Price','Director','Programs',0,'Not yet',0,0,2,1],
['Olivia Grant','Director','Development',20000,'Given',0,35000,4,5],['Peter Sandoval','Director','Audit and Finance',8000,'Given',0,0,3,2]
].map(r=>({name:r[0],role:r[1],cmte:r[2],amt:r[3],st:r[4],soft:r[5],get:r[6],mtg:r[7],ev:r[8]}));
const PARTNERS=[
['Granite Peak Capital','Corporate',{Sponsorship:60000},25000,6,'Mar 2027'],['Riverside Foundation','Foundation',{Grant:150000},100000,3,'Jun 2027'],
['Cobalt Semiconductor','Corporate',{Sponsorship:40000,'In-kind':8000},30000,5,'Jan 2027'],['Harlow University','Academic',{'In-kind':12000},0,9,'Sep 2027'],
['Lumen Logistics','Corporate',{Sponsorship:25000},15000,4,'Feb 2027'],['Kestrel Partners','Corporate',{Sponsorship:20000},20000,2,'May 2027'],
['Saltmarsh Fund','Foundation',{Grant:75000},0,1,'Dec 2026'],['Meridian Media','Corporate',{'In-kind':15000},0,3,'Aug 2027'],
['Northgate Law LLP','Corporate',{'In-kind':20000,Sponsorship:10000},10000,2,'Apr 2027']
].map(r=>({name:r[0],type:r[1],by:r[2],total:Object.values(r[2]).reduce((a,b)=>a+b,0),pipe:r[3],staff:r[4],renew:r[5]}));
const MEMBER_EVENTS=[['Members briefing, Jan',142],['Spring dinner',310],['Policy roundtable, Apr',88],['Annual meeting, Jun',265],['Members call, Sep',121],['Members briefing, Nov',156]];
const MEM={active:612,renewed:548,due:590,givers:184,giving:236400,attended:402};
const boardTotal=DIR.reduce((a,d)=>a+(d.st==='Given'?d.amt+d.soft:0),0), boardPledged=DIR.reduce((a,d)=>a+(d.st==='Pledged'?d.amt:0),0);
const partnerTotal=PARTNERS.reduce((a,p)=>a+p.total,0);
const gaveN=DIR.filter(d=>d.st==='Given').length, boardGoal=400000;
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const thisY=[42,88,171,236,301,388,409,436,498,561,684,971.4].map(x=>x*1000);
const lastY=[35,80,150,210,262,350,372,401,455,520,640,812,905].slice(0,12).map(x=>x*1000);
const total=boardTotal+MEM.giving+partnerTotal;

const DEF={
 total:['Contributions, calendar year to date','Closed Won Opportunities with a Close Date this year, for board members, members, and partner organizations. Includes soft credits to board members for gifts they direct, such as from a family foundation, counted once. Pledges are shown separately.','Report: Governance · Contributions YTD',`Packet on ${PREV}: ${money(684000)}. Since then: 41 gifts closed (+${money(287400)}). A ${money(22000)} pledge was written off, which didn't change this total, because pledges are never in it.`],
 part:['Board giving participation','Current directors with at least one Closed Won gift or soft credit this calendar year, divided by all current directors. A pledge does not count until the first payment arrives.','Report: Board · Giving status this year',`Packet on ${PREV}: 14 of 20 (70%). Since then: Daniel Wu and Peter Sandoval gave.`],
 boardg:['Board giving toward goal','Closed Won gifts and soft credits from current directors this year, against the goal the board set in January. Pledged amounts are shown beside it, not added.','Report: Board · Giving status this year',`Packet on ${PREV}: ${money(253000)}. Since then: four gifts (+${money(47000)}).`],
 mtg:['Meeting attendance','Board meetings are Campaigns of type Board Meeting. Attendance is Campaign Members with status Attended, divided by directors invited. Four meetings so far this year.','Report: Board · Meeting attendance','No change: no board meeting since the last packet.'],
 renew:['Member renewal rate','Members whose term ended this year and who renewed, divided by all members whose term ended this year.','Report: Members · Renewals this year',`Packet on ${PREV}: 91.8%. Since then: 6 renewals came in.`],
 mgive:['Members who gave','Active members with at least one Closed Won gift this year. Event tickets are a separate record type and are not counted as gifts.','Report: Members · Giving this year',`Packet on ${PREV}: 171. Since then: 13 year-end gifts.`],
 matt:['Members who attended','Active members with status Attended on at least one member-only event this year.','Report: Members · Event attendance','Packet on Nov 15: 371. Since then: the November briefing (156 attended, 31 for the first time this year).'],
 ptot:['Partner contributions','Closed Won Opportunities this year on partner Accounts: sponsorships, grants, and in-kind gifts at fair market value.','Report: Partners · Contributions this year',`Packet on ${PREV}: ${money(415000)}. Since then: Kestrel Partners sponsorship closed (+${money(20000)}).`],
 ppipe:['Open partner pipeline','Open Opportunities on partner Accounts, all stages before Closed, at full amount (not weighted by probability).','Report: Partners · Open pipeline',`Packet on ${PREV}: ${money(220000)}. Since then: one sponsorship closed and left the pipeline.`],
};
// ---- shell
const root=document.getElementById('gd');
const TABS=[['overview','Overview'],['board','Board'],['members','Members'],['partners','Partners']];
let tab='overview', dirFilter='All';
root.innerHTML=`<div class="gd-top"><div class="gd-tabs" role="tablist">${TABS.map(([id,l])=>`<button role="tab" data-tab="${id}">${l}</button>`).join('')}</div><span class="muted sm">Calendar year 2026 · Data as of ${AS_OF}</span></div><div id="gd-body"></div><div class="gd-tip" id="gd-tip" hidden></div>`;
root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});
const tip=root.querySelector('#gd-tip');
function showTip(e,html){tip.innerHTML=html;tip.hidden=false;const r=root.getBoundingClientRect();tip.style.left=Math.min(e.clientX-r.left+12,r.width-220)+'px';tip.style.top=(e.clientY-r.top+12)+'px';}
const hideTip=()=>tip.hidden=true;
function tile(key,value,sub,extra=''){return `<div class="gd-tile"><div class="gd-tl">${DEF[key][0]}</div><div class="gd-v">${value}</div><div class="gd-sub">${sub}</div>${extra}<button class="linkbtn sm" data-def="${key}">Definition and change since last packet</button><div class="gd-def" id="def-${key}" hidden><p><b>Counts:</b> ${DEF[key][1]}</p><p><b>Source:</b> ${DEF[key][2]}</p><p><b>Why it moved:</b> ${DEF[key][3]}</p></div></div>`;}
function bar(pct,color){return `<div class="gd-meter"><i style="width:${Math.min(100,pct)}%;background:${color}"></i></div>`;}
function wireDefs(){root.querySelectorAll('[data-def]').forEach(b=>b.onclick=()=>{const d=root.querySelector('#def-'+b.dataset.def);d.hidden=!d.hidden;});}
// ---- charts
function lineChart(el){
  const w=640,h=260,m={t:16,r:70,b:28,l:54};
  const x=d3.scalePoint().domain(MONTHS).range([m.l,w-m.r]), y=d3.scaleLinear().domain([0,1e6]).range([h-m.b,m.t]);
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${w} ${h}`).attr('role','img').attr('aria-label','Cumulative contributions by month, this year and last year');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('class','gd-grid').attr('x1',m.l).attr('x2',w-m.r).attr('y1',y).attr('y2',y);
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('class','gd-ax').attr('x',m.l-8).attr('y',d=>y(d)+4).attr('text-anchor','end').text(k);
  svg.append('g').selectAll('text').data(MONTHS).join('text').attr('class','gd-ax').attr('x',x).attr('y',h-8).attr('text-anchor','middle').text(d=>d);
  const ln=d3.line().x((d,i)=>x(MONTHS[i])).y(d=>y(d));
  svg.append('path').attr('class','gd-line').attr('d',ln(lastY)).attr('fill','none').style('stroke',C.last).attr('stroke-dasharray','4 4');
  svg.append('path').attr('class','gd-line').attr('d',ln(thisY)).attr('fill','none').style('stroke',C.board);
  svg.append('text').attr('class','gd-lab').attr('x',w-m.r+6).attr('y',y(thisY[11])+4).text('2026');
  svg.append('text').attr('class','gd-lab muted-fill').attr('x',w-m.r+6).attr('y',y(lastY[11])+14).text('2025');
  const hl=svg.append('line').attr('class','gd-cross').attr('y1',m.t).attr('y2',h-m.b).style('display','none');
  const dot=svg.append('circle').attr('r',4).attr('fill',C.board).attr('stroke','#fbf8f2').attr('stroke-width',2).style('display','none');
  svg.append('rect').attr('x',m.l).attr('y',m.t).attr('width',w-m.l-m.r).attr('height',h-m.t-m.b).attr('fill','transparent')
    .on('mousemove',e=>{const [mx]=d3.pointer(e);const i=Math.max(0,Math.min(11,Math.round((mx-m.l)/x.step())));hl.attr('x1',x(MONTHS[i])).attr('x2',x(MONTHS[i])).style('display',null);dot.attr('cx',x(MONTHS[i])).attr('cy',y(thisY[i])).style('display',null);
      showTip(e,`<b>Through ${MONTHS[i]}</b><br>2026: ${money(thisY[i])}<br>2025: ${money(lastY[i])}<br>${thisY[i]>=lastY[i]?'Ahead':'Behind'} by ${money(Math.abs(thisY[i]-lastY[i]))}`);})
    .on('mouseleave',()=>{hl.style('display','none');dot.style('display','none');hideTip();});
}
function hbars(el,rows,color,fmt=money){ // rows: [label,value,color?]
  const w=640,rh=30,m={l:190,r:110},h=rows.length*rh+6,mx=d3.max(rows,r=>r[1]);
  const x=d3.scaleLinear().domain([0,mx]).range([0,w-m.l-m.r]);
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${w} ${h}`).attr('role','img');
  const g=svg.selectAll('g').data(rows).join('g').attr('transform',(d,i)=>`translate(0,${i*rh})`);
  g.append('text').attr('class','gd-ax dark').attr('x',m.l-10).attr('y',rh/2+4).attr('text-anchor','end').text(d=>d[0]);
  g.append('rect').attr('x',m.l).attr('y',7).attr('height',rh-14).attr('rx',3).attr('width',d=>Math.max(2,x(d[1]))).attr('fill',d=>d[2]||color);
  g.append('text').attr('class','gd-ax dark').attr('x',d=>m.l+x(d[1])+6).attr('y',rh/2+4).text(d=>fmt(d[1]));
  g.append('rect').attr('x',0).attr('y',0).attr('width',w).attr('height',rh).attr('fill','transparent')
    .on('mousemove',(e,d)=>showTip(e,`<b>${d[0]}</b><br>${fmt(d[1])}${d[3]?'<br>'+d[3]:''}`)).on('mouseleave',hideTip);
}
// ---- views
function overview(b){
  b.innerHTML=`<div class="gd-tiles">
   ${tile('total',money(total),`Board ${k(boardTotal)} · Members ${k(MEM.giving)} · Partners ${k(partnerTotal)}`)}
   ${tile('part',Math.round(gaveN/DIR.length*100)+'%',`${gaveN} of ${DIR.length} directors · goal 100%`,bar(gaveN/DIR.length*100,C.board))}
   ${tile('renew',(MEM.renewed/MEM.due*100).toFixed(1)+'%',`${MEM.renewed} of ${MEM.due} members due this year`,bar(MEM.renewed/MEM.due*100,C.members))}
   ${tile('ptot',money(partnerTotal),`${PARTNERS.length} partner organizations`)}
  </div>
  <div class="gd-card"><h4>Contributions so far this year, compared with last year</h4><div class="gd-legend"><span><i style="background:${C.board}"></i>2026</span><span><i class="dash"></i>2025</span></div><div id="gd-line"></div></div>
  <div class="gd-card"><h4>Where this year's contributions came from</h4><div class="gd-legend"><span><i style="background:${C.board}"></i>Board</span><span><i style="background:${C.members}"></i>Members</span><span><i style="background:${C.partners}"></i>Partners</span></div><div id="gd-src"></div></div>`;
  lineChart(b.querySelector('#gd-line'));
  const by={};PARTNERS.forEach(p=>Object.entries(p.by).forEach(([t,v])=>by[t]=(by[t]||0)+v));
  hbars(b.querySelector('#gd-src'),[['Board gifts',boardTotal,C.board,'Includes soft credits'],['Member gifts',MEM.giving,C.members],['Partner grants',by.Grant,C.partners],['Partner sponsorships',by.Sponsorship,C.partners],['Partner in-kind',by['In-kind'],C.partners,'At fair market value']]);
}
const ICON={Given:'✓','Pledged':'◷','Not yet':'○'};
function board(b){
  const att=DIR.reduce((a,d)=>a+d.mtg,0)/(DIR.length*4)*100, gets=DIR.reduce((a,d)=>a+d.get,0);
  const rows=DIR.filter(d=>dirFilter==='All'||d.st===dirFilter);
  b.innerHTML=`<div class="gd-tiles">
   ${tile('part',Math.round(gaveN/DIR.length*100)+'%',`${gaveN} of ${DIR.length} directors`,bar(gaveN/DIR.length*100,C.board))}
   ${tile('boardg',money(boardTotal),`of ${money(boardGoal)} goal · ${money(boardPledged)} more pledged`,bar(boardTotal/boardGoal*100,C.board))}
   ${tile('mtg',Math.round(att)+'%','Average across 4 meetings',bar(att,C.board))}
   <div class="gd-tile"><div class="gd-tl">Raised through directors</div><div class="gd-v">${money(gets)}</div><div class="gd-sub">Gifts from others where a director is the solicitor</div></div>
  </div>
  <div class="gd-card"><div class="gd-row"><h4>Directors</h4><label class="sm muted">Show <select id="gd-df">${['All','Given','Pledged','Not yet'].map(s=>`<option${s===dirFilter?' selected':''}>${s}</option>`).join('')}</select></label></div>
  <div class="scroll"><table class="gd-t"><thead><tr><th>Director</th><th>Committee</th><th>Giving status</th><th>Personal gift</th><th>Raised</th><th>Meetings</th><th>Events</th></tr></thead><tbody>
  ${rows.map(d=>`<tr><td><b>${d.name}</b><br><span class="muted sm">${d.role}</span></td><td>${d.cmte}</td><td><span class="st st-${d.st.replace(' ','')}">${ICON[d.st]} ${d.st}</span></td><td>${d.amt?money(d.amt+d.soft):'<span class="muted">None</span>'}${d.soft?`<br><span class="muted sm">incl. ${money(d.soft)} soft credit</span>`:''}</td><td>${d.get?money(d.get):'<span class="muted">None</span>'}</td><td>${d.mtg} of 4</td><td>${d.ev}</td></tr>`).join('')}
  </tbody></table></div><p class="muted sm">The dashboard subscription goes to the board chair and the development director on the first of each month. Directors marked Not yet get a personal note from the chair, not an automated email.</p></div>`;
  b.querySelector('#gd-df').onchange=e=>{dirFilter=e.target.value;render();};
}
function members(b){
  b.innerHTML=`<div class="gd-tiles">
   <div class="gd-tile"><div class="gd-tl">Active members</div><div class="gd-v">${MEM.active}</div><div class="gd-sub">Membership status Active as of ${AS_OF}</div></div>
   ${tile('renew',(MEM.renewed/MEM.due*100).toFixed(1)+'%',`${MEM.renewed} of ${MEM.due} due this year`,bar(MEM.renewed/MEM.due*100,C.members))}
   ${tile('mgive',MEM.givers,`${Math.round(MEM.givers/MEM.active*100)}% of active members · ${money(MEM.giving)} given`,bar(MEM.givers/MEM.active*100,C.members))}
   ${tile('matt',MEM.attended,`${Math.round(MEM.attended/MEM.active*100)}% attended at least one member event`,bar(MEM.attended/MEM.active*100,C.members))}
  </div>
  <div class="gd-card"><h4>Members attending each member-only event</h4><div id="gd-ev"></div></div>`;
  hbars(b.querySelector('#gd-ev'),MEMBER_EVENTS.map(e=>[e[0],e[1],C.members,`${Math.round(e[1]/MEM.active*100)}% of active members`]),C.members,n=>n+' members');
}
function partners(b){
  const ps=[...PARTNERS].sort((a,b)=>b.total-a.total);
  b.innerHTML=`<div class="gd-tiles">
   ${tile('ptot',money(partnerTotal),`${PARTNERS.length} partner organizations`)}
   ${tile('ppipe',money(PARTNERS.reduce((a,p)=>a+p.pipe,0)),'Open opportunities, full amount')}
   <div class="gd-tile"><div class="gd-tl">Partner staff at our events</div><div class="gd-v">${PARTNERS.reduce((a,p)=>a+p.staff,0)}</div><div class="gd-sub">Contacts at partner Accounts with status Attended</div></div>
   <div class="gd-tile"><div class="gd-tl">Renewals in the next 90 days</div><div class="gd-v">${PARTNERS.filter(p=>/2026|Jan 2027|Feb 2027|Mar 2027/.test(p.renew)).length}</div><div class="gd-sub">Based on each partner's renewal date</div></div>
  </div>
  <div class="gd-card"><h4>Contributions by partner this year</h4><div id="gd-pb"></div></div>
  <div class="gd-card"><div class="scroll"><table class="gd-t"><thead><tr><th>Partner</th><th>Type</th><th>Contributed</th><th>By kind</th><th>Open pipeline</th><th>Staff at events</th><th>Renewal</th></tr></thead><tbody>
  ${ps.map(p=>`<tr><td><b>${p.name}</b></td><td>${p.type}</td><td>${money(p.total)}</td><td class="sm">${Object.entries(p.by).map(([t,v])=>`${t} ${k(v)}`).join(' · ')}</td><td>${p.pipe?money(p.pipe):'<span class="muted">None</span>'}</td><td>${p.staff}</td><td>${p.renew}</td></tr>`).join('')}
  </tbody></table></div></div>`;
  hbars(b.querySelector('#gd-pb'),ps.map(p=>[p.name,p.total,C.partners,Object.entries(p.by).map(([t,v])=>`${t}: ${money(v)}`).join('<br>')]),C.partners);
}
function render(){
  root.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('on',b.dataset.tab===tab);b.setAttribute('aria-selected',b.dataset.tab===tab);});
  const b=root.querySelector('#gd-body');hideTip();
  ({overview,board,members,partners})[tab](b); wireDefs();
}
render();
}
