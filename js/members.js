// Member map. All people, organizations, and gifts are fictional.
{
const ORGS = {
  'Harlow University':{sector:'Academia'}, 'Eastbridge College':{sector:'Academia'}, 'Pacific Policy Institute':{sector:'Think tank'},
  'Granite Peak Capital':{sector:'Business'}, 'Lumen Logistics':{sector:'Business'}, 'Northgate Law LLP':{sector:'Law'},
  'Riverside Foundation':{sector:'Philanthropy'}, 'Meridian Media':{sector:'Media'}, 'Office of a State Governor':{sector:'Government'},
  'Cobalt Semiconductor':{sector:'Business'}, 'Saltmarsh Institute':{sector:'Think tank'}, 'Kestrel Partners':{sector:'Business'}
};
const M = [
 ['Amelia Hart','New York, NY',40.71,-74.01,'Harlow University',2019,[['Annual gift 2026','Closed Won',2500],['Spring dinner table','Prospecting',10000]]],
 ['Daniel Okafor','New York, NY',40.75,-73.98,'Granite Peak Capital',2021,[['Annual gift 2026','Closed Won',5000],['Corporate sponsorship 2027','Proposal',25000]]],
 ['Priya Raman','Brooklyn, NY',40.68,-73.94,'Meridian Media',2024,[]],
 ['Thomas Wei','Washington, DC',38.90,-77.04,'Saltmarsh Institute',2018,[['Annual gift 2026','Closed Won',1000]]],
 ['Grace Liang','Washington, DC',38.91,-77.02,'Northgate Law LLP',2022,[['Annual gift 2026','Pledged',1500]]],
 ['Marcus Bell','Arlington, VA',38.88,-77.10,'Office of a State Governor',2020,[]],
 ['Helen Zhou','Boston, MA',42.36,-71.06,'Eastbridge College',2017,[['Annual gift 2026','Closed Won',750]]],
 ['Samuel Ortiz','Cambridge, MA',42.37,-71.11,'Harlow University',2025,[]],
 ['Rebecca Stone','Chicago, IL',41.88,-87.63,'Lumen Logistics',2019,[['Annual gift 2026','Closed Won',2000],['Midwest roundtable sponsor','Negotiation',15000]]],
 ['Kevin Huang','Chicago, IL',41.90,-87.65,'Kestrel Partners',2023,[['Annual gift 2026','Prospecting',1000]]],
 ['Laura Nguyen','Atlanta, GA',33.75,-84.39,'Riverside Foundation',2016,[['Program grant 2026','Closed Won',50000]]],
 ['Jonah Feld','Houston, TX',29.76,-95.37,'Lumen Logistics',2022,[]],
 ['Maria Delgado','Austin, TX',30.27,-97.74,'Cobalt Semiconductor',2024,[['Annual gift 2026','Closed Won',1000]]],
 ['Ethan Brooks','Denver, CO',39.74,-104.99,'Pacific Policy Institute',2021,[]],
 ['Sophie Chen','San Francisco, CA',37.77,-122.42,'Cobalt Semiconductor',2018,[['Annual gift 2026','Closed Won',10000],['Tech forum sponsor','Proposal',30000]]],
 ['Victor Lam','Palo Alto, CA',37.44,-122.14,'Granite Peak Capital',2020,[['Annual gift 2026','Closed Won',5000]]],
 ['Nina Patel','Los Angeles, CA',34.05,-118.24,'Meridian Media',2019,[]],
 ['Oliver Grant','San Diego, CA',32.72,-117.16,'Pacific Policy Institute',2023,[['Annual gift 2026','Pledged',500]]],
 ['Hannah Kim','Seattle, WA',47.61,-122.33,'Eastbridge College',2021,[['Annual gift 2026','Closed Won',600]]],
 ['Paul Rivera','Portland, OR',45.52,-122.68,'Riverside Foundation',2025,[]],
 ['Claire Dubois','Minneapolis, MN',44.98,-93.27,'Kestrel Partners',2017,[['Annual gift 2026','Closed Won',1200]]],
 ['Isaac Moore','Philadelphia, PA',39.95,-75.17,'Northgate Law LLP',2016,[['Annual gift 2026','Closed Won',3000]]],
 ['Ruth Adler','Miami, FL',25.76,-80.19,'Granite Peak Capital',2024,[]],
 ['Leo Tanaka','Honolulu, HI',21.31,-157.86,'Saltmarsh Institute',2022,[]],
 ['Mei Lin','Hong Kong',22.32,114.17,'Kestrel Partners',2019,[['Annual gift 2026','Closed Won',5000],['Asia trip sponsor','Proposal',20000]]],
 ['Arthur Lee','Hong Kong',22.28,114.16,'Granite Peak Capital',2021,[]],
 ['Jia Wang','Shanghai',31.23,121.47,'Lumen Logistics',2020,[['Annual gift 2026','Pledged',2000]]],
 ['Robert Sun','Beijing',39.90,116.41,'Harlow University',2018,[]],
 ['Emily Hsu','Taipei',25.03,121.57,'Cobalt Semiconductor',2023,[['Annual gift 2026','Closed Won',1500]]],
 ['James Tan','Singapore',1.35,103.82,'Pacific Policy Institute',2022,[]],
 ['Charlotte Price','London',51.51,-0.13,'Northgate Law LLP',2017,[['Annual gift 2026','Closed Won',2500]]],
 ['Ben Ito','Tokyo',35.68,139.69,'Kestrel Partners',2025,[]],
 ['Ava Morgan','Toronto',43.65,-79.38,'Meridian Media',2020,[['Annual gift 2026','Closed Won',800]]],
 ['Noah Fischer','Geneva',46.20,6.14,'Riverside Foundation',2024,[]],
].map((r,i)=>({id:'003Mbr'+String(i+1).padStart(4,'0'),name:r[0],city:r[1],lat:r[2],lon:r[3],org:r[4],since:r[5],opps:r[6],us:/, [A-Z]{2}$/.test(r[1])}));
const OPEN = s => !['Closed Won','Closed Lost'].includes(s);
const money = n => '$'+n.toLocaleString('en-US');
M.forEach(m => { m.given = m.opps.filter(o=>o.length&&o[1]==='Closed Won').reduce((a,o)=>a+o[2],0); m.open = m.opps.filter(o=>OPEN(o[1])); });

const root = document.getElementById('mm');
const W=975, H=610;
const svg = d3.select('#mm-map').append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label','Map of members');
const gBase = svg.append('g'), gDots = svg.append('g');
const us = d3.geoAlbersUsa().scale(1300).translate([487.5,305]);
const countries = topojson.feature(WORLD, WORLD.objects.countries);
countries.features = countries.features.filter(f=>f.id!=='010');
const world = d3.geoNaturalEarth1().fitExtent([[10,10],[W-10,H-10]], countries);
let view='us', sector='All', openOnly=false, selMember=null, selOrg=null;

function base(){
  gBase.selectAll('*').remove();
  if(view==='us') gBase.selectAll('path').data(US_STATES).join('path').attr('class','st').attr('d',d=>d.p);
  else { const p=d3.geoPath(world); gBase.selectAll('path.st').data(countries.features).join('path').attr('class','st').attr('d',p); }
}
const proj = m => view==='us' ? (m.us ? us([m.lon,m.lat]) : null) : world([m.lon,m.lat]);
const shown = () => M.filter(m => (sector==='All'||ORGS[m.org].sector===sector) && (!openOnly||m.open.length));
function draw(){
  const list = shown().map(m=>({m,xy:proj(m)})).filter(d=>d.xy);
  // small jitter for same-city members
  const seen={}; list.forEach(d=>{const k=d.m.city; const n=seen[k]=(seen[k]||0)+1; if(n>1){d.xy=[d.xy[0]+(n-1)*9,d.xy[1]-(n-1)*4];}});
  gDots.selectAll('circle').data(list,d=>d.m.id).join('circle')
    .attr('cx',d=>d.xy[0]).attr('cy',d=>d.xy[1])
    .attr('r',d=>5+Math.min(9,Math.sqrt(d.m.open.reduce((a,o)=>a+o[2],0)/1000)))
    .attr('class',d=>'mdot'+(d.m.open.length?' has-open':'')+(selOrg&&d.m.org!==selOrg?' dim':'')+(selMember===d.m?' sel':''))
    .on('click',(e,d)=>{selMember=d.m; selOrg=null; draw(); panel();})
    .selectAll('title').data(d=>[d]).join('title').text(d=>`${d.m.name}, ${d.m.city}`);
  const s=shown(), outside=s.filter(m=>!m.us).length;
  root.querySelector('#mm-count').innerHTML = `<b>${s.length}</b> members shown · ${s.length-outside} in the US · ${outside} outside the US` + (view==='us'&&outside?` <button class="linkbtn" id="mm-goworld">See them on the world map</button>`:'');
  const gw=root.querySelector('#mm-goworld'); if(gw) gw.onclick=()=>setView('world');
  orgs();
}
function orgs(){
  const s=shown(), by={};
  s.forEach(m=>{const o=by[m.org]=by[m.org]||{n:0,given:0,open:0}; o.n++; o.given+=m.given; o.open+=m.open.reduce((a,x)=>a+x[2],0);});
  const rows=Object.entries(by).sort((a,b)=>b[1].n-a[1].n||b[1].open-a[1].open);
  root.querySelector('#mm-orgs').innerHTML = `<table class="mm-t"><thead><tr><th>Affiliation</th><th>Members</th><th>Given 2026</th><th>Open pipeline</th></tr></thead><tbody>`+
    rows.map(([k,v])=>`<tr class="${selOrg===k?'on':''}" data-org="${k}"><td><button class="linkbtn">${k}</button><span class="muted"> · ${ORGS[k].sector}</span></td><td>${v.n}</td><td>${money(v.given)}</td><td>${v.open?money(v.open):'<span class="muted">None</span>'}</td></tr>`).join('')+'</tbody></table>';
  root.querySelectorAll('#mm-orgs tr[data-org]').forEach(tr=>tr.onclick=()=>{const k=tr.dataset.org; selOrg=selOrg===k?null:k; selMember=null; draw(); panel();});
}
function panel(){
  const el=root.querySelector('#mm-panel');
  if(selOrg){
    const ms=shown().filter(m=>m.org===selOrg);
    el.innerHTML=`<p class="muted sm">Account</p><h4>${selOrg}</h4><p class="sm">${ORGS[selOrg].sector} · ${ms.length} member${ms.length>1?'s':''} shown</p><ul class="mm-ul">${ms.map(m=>`<li><button class="linkbtn" data-id="${m.id}">${m.name}</button> <span class="muted">${m.city}</span></li>`).join('')}</ul><p class="sf-path">Accounts › ${selOrg} › Related › Contacts</p>`;
    el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{selMember=M.find(m=>m.id===b.dataset.id); selOrg=null; draw(); panel();});
    return;
  }
  if(!selMember){ el.innerHTML='<p class="muted">Click a dot for a member, or an affiliation in the table to highlight everyone there.</p><p class="muted sm">Larger dots have more open pipeline. Filled dots have an open opportunity.</p>'; return; }
  const m=selMember;
  el.innerHTML=`<p class="muted sm">Contact</p><h4>${m.name}</h4><p class="sm">${m.city} · Member since ${m.since}</p>
  <p class="sm"><b>Affiliation:</b> <button class="linkbtn" id="mm-org">${m.org}</button></p>
  <p class="muted sm" style="margin:10px 0 4px">Opportunities</p>
  ${m.opps.length?`<ul class="mm-ul">${m.opps.map(o=>`<li><b>${o[0]}</b><br><span class="muted">${o[1]} · ${money(o[2])}</span></li>`).join('')}</ul>`:'<p class="sm muted">No opportunities yet. Candidate for a cultivation conversation.</p>'}
  <p class="sf-path">Contacts › ${m.name} › ${m.id}</p>`;
  el.querySelector('#mm-org').onclick=()=>{selOrg=m.org; selMember=null; draw(); panel();};
}
function setView(v){ view=v; root.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===v)); base(); draw(); }
root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
const sel=root.querySelector('#mm-sector');
sel.innerHTML=['All',...new Set(Object.values(ORGS).map(o=>o.sector))].map(s=>`<option>${s}</option>`).join('');
sel.onchange=e=>{sector=e.target.value; selOrg=null; draw(); panel();};
root.querySelector('#mm-open').onchange=e=>{openOnly=e.target.checked; draw(); panel();};
setView('us'); panel();
}
