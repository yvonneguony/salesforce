// Year-end giving and gala demos. All names, amounts, and organizations are fictional.
{
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const root=document.getElementById('eoy'); if(root){
// gifts by year: [2023,2024,2025,2026]
const D=[
 {name:'Margaret Ellis',seg:'Board',g:[50000,50000,50000,0]},
 {name:'Henry Liu',seg:'Board',g:[10000,10000,10000,0]},
 {name:'Amelia Hart',seg:'Members',g:[1000,2000,2500,0]},
 {name:'Thomas Wei',seg:'Members',g:[500,0,0,0]},
 {name:'Helen Zhou',seg:'Members',g:[750,750,0,750]},
 {name:'Granite Peak Capital',seg:'Partners',g:[0,25000,30000,0]},
 {name:'Riverside Foundation',seg:'Partners',g:[100000,120000,150000,150000]},
 {name:'Diane Foster',seg:'Public',g:[100,100,100,0]},
 {name:'Kofi Mensah',seg:'Public',g:[0,0,250,250]},
 {name:'Laura Chen',seg:'Public',g:[200,0,0,0]},
 {name:'Raj Iyer',seg:'Public',g:[0,0,0,0],first:'Attended a public program in October'},
 {name:'Sofia Marquez',seg:'Public',g:[0,0,0,0],first:'Signed up for the newsletter in September'},
 {name:'Brightwater Giving Fund',seg:'Public',g:[0,5000,0,0],daf:'Recommended by Paul and Anna Rivera'},
];
D.forEach((d,i)=>{d.id=i;d.ack=null;});
const cls=d=>{const [a,b,c,t]=d.g; if(t) return (a||b||c)?'Current':'New this year'; if(c) return 'LYBUNT'; if(a||b) return 'SYBUNT'; return 'First interaction';};
const CLS_NOTE={'Current':'Gave this year. Suppressed from the next round.','New this year':'First gift this year. Suppressed, and gets a welcome note.','LYBUNT':'Gave last year, not yet this year.','SYBUNT':'Gave in an earlier year, not last year or this year.','First interaction':'No gifts yet. Came in through an event or sign-up.'};
let round=1, seg='All', log=[];
const ROUNDS=['Round 1: letter, early November','Round 2: Giving Tuesday email','Round 3: letter and email, mid-December','Round 4: last-chance email, Dec 29'];
const ASK={Board:'Personal letter from the chair',Members:'Letter from the president',Partners:'Note from the relationship lead','Public':'Email from the president'};
function render(){
  const list=D.filter(d=>seg==='All'||d.seg===seg);
  const mailing=D.filter(d=>!['Current','New this year'].includes(cls(d)));
  const queue=D.filter(d=>d.ack==='To Be Acknowledged');
  root.innerHTML=`<div class="ctl"><label for="eo-seg">Segment</label><select id="eo-seg">${['All','Board','Members','Partners','Public'].map(s=>`<option${s===seg?' selected':''}>${s}</option>`).join('')}</select>
  <span class="muted">Next: <b style="color:var(--text)">${ROUNDS[round-1]}</b></span></div>
  <div class="scroll"><table class="gd-t"><thead><tr><th>Donor</th><th>Segment</th><th>2023</th><th>2024</th><th>2025</th><th>2026</th><th>Status</th><th></th></tr></thead><tbody>
  ${list.map(d=>{const c=cls(d);return `<tr><td><b>${d.name}</b>${d.daf?`<br><span class="muted sm">Donor-advised fund · ${d.daf}</span>`:''}${d.first?`<br><span class="muted sm">${d.first}</span>`:''}</td><td>${d.seg}</td>${d.g.map(v=>`<td>${v?money(v):'<span class="muted">·</span>'}</td>`).join('')}<td><span class="cl cl-${c.replace(/ /g,'')}" title="${CLS_NOTE[c]}">${c}</span></td><td>${d.g[3]?'':`<button class="btn sm" data-gift="${d.id}">Record gift</button>`}</td></tr>`;}).join('')}
  </tbody></table></div>
  <div class="eo-grid">
   <div class="gd-card"><h4>${ROUNDS[round-1]}</h4><p class="sm">${mailing.length} people on the list. Anyone who gave this year is left out automatically.</p>
   <ul class="mm-ul">${['Board','Members','Partners','Public'].map(s=>{const n=mailing.filter(d=>d.seg===s).length;return `<li><b>${s}</b>: ${n} · <span class="muted">${ASK[s]}</span></li>`;}).join('')}</ul>
   <button class="btn sm" id="eo-next" ${round>=4?'disabled':''}>Send this round and move to the next</button></div>
   <div class="gd-card"><h4>Acknowledgment queue</h4>${queue.length?`<ul class="mm-ul">${queue.map(d=>`<li><b>${d.name}</b> · ${money(d.g[3])}<br><span class="muted sm">${d.daf?'Thank-you to the fund, plus a personal note to the advisors without tax language':'Letter with tax receipt language'}</span></li>`).join('')}</ul><button class="btn primary sm" id="eo-ack">Generate letters with PDF Butler</button>`:'<p class="muted sm">Record a gift to see it here.</p>'}<div id="eo-letter"></div></div>
  </div>
  <div id="eo-log">${log.slice(0,6).map(x=>`<p>${x}</p>`).join('')}</div>`;
  root.querySelector('#eo-seg').onchange=e=>{seg=e.target.value;render();};
  root.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{const d=D[+b.dataset.gift];const amt=d.g[2]||d.g[1]||d.g[0]||100;d.g[3]=amt;d.ack='To Be Acknowledged';
    log.unshift(`${d.name}: ${money(amt)} recorded in Gift Entry, Primary Campaign Source = Year-End 2026 · ${d.seg}${d.daf?'. Hard credit to the fund, soft credit to the advisors':''}. Acknowledgment Status set to To Be Acknowledged. Removed from the next round.`);render();});
  const nx=root.querySelector('#eo-next'); if(nx) nx.onclick=()=>{log.unshift(`${ROUNDS[round-1]} sent to ${mailing.length}. Each person was added to the round's campaign with status Sent.`);round=Math.min(4,round+1);render();};
  const ak=root.querySelector('#eo-ack'); if(ak) ak.onclick=()=>{const d=queue[0];
    queue.forEach(q=>q.ack='Acknowledged');
    log.unshift(`${queue.length} letter${queue.length>1?'s':''} generated in one batch. PDFs saved to each gift's Files. Acknowledgment Status set to Acknowledged, with today's date.`);
    render();
    root.querySelector('#eo-letter').innerHTML=`<div class="letter"><p class="muted sm">Preview: ${d.name}</p><p>Dear ${d.daf?'Friends at '+d.name:d.name.split(' ')[0]},</p><p>Thank you for your gift of ${money(d.g[3])}, received December 18, 2026, in support of our year-end appeal.</p>${d.daf?'<p class="sm muted">No tax receipt language: the fund is the donor of record.</p>':'<p class="sm">No goods or services were provided in exchange for this contribution.</p>'}<p class="sm muted">Template: Year-End Acknowledgment ${d.daf?'(DAF)':'(Standard)'}</p></div>`;};
}
render();
}}
{
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const root=document.getElementById('gala-demo'); if(root){
const PK={"Chair's Circle":{price:50000,seats:10,fmv:350},'Benefactor':{price:25000,seats:10,fmv:350},'Patron':{price:10000,seats:10,fmv:350},'Individual ticket':{price:1500,seats:1,fmv:350}};
const T=[
 {buyer:'Granite Peak Capital',pk:"Chair's Circle",names:['Daniel Okafor','Victor Lam','Ruth Adler','Arthur Lee','Mia Okafor','Guest of D. Okafor']},
 {buyer:'Riverside Foundation',pk:'Benefactor',names:['Laura Nguyen','Paul Rivera','Anna Rivera','Grace Liang','Tom Price','Ana Silva','Ken Ito','Lucy Ward','Omar Haddad','Nell Grant']},
 {buyer:'Cobalt Semiconductor',pk:'Benefactor',names:['Sophie Chen','Emily Hsu']},
 {buyer:'Margaret Ellis',pk:'Patron',names:['Margaret Ellis','John Ellis','Clara Ellis','Sam Ellis']},
 {buyer:'Northgate Law LLP',pk:'Patron',names:[]},
 {buyer:'Kofi Mensah',pk:'Individual ticket',names:['Kofi Mensah']},
 {buyer:'Helen Zhou',pk:'Individual ticket',names:['Helen Zhou']},
];
let sel=0;
function render(){
  const rev=T.reduce((a,t)=>a+PK[t.pk].price,0), seats=T.reduce((a,t)=>a+PK[t.pk].seats,0), named=T.reduce((a,t)=>a+t.names.length,0);
  const t=T[sel], p=PK[t.pk], fmv=p.fmv*p.seats;
  root.innerHTML=`<div class="gd-tiles"><div class="gd-tile"><div class="gd-tl">Sold</div><div class="gd-v">${money(rev)}</div><div class="gd-sub">${T.length} purchases</div></div>
  <div class="gd-tile"><div class="gd-tl">Seats sold</div><div class="gd-v">${seats}</div><div class="gd-sub">of 300 in the room</div>${'<div class="gd-meter"><i style="width:'+(seats/300*100)+'%;background:#b07d2b"></i></div>'}</div>
  <div class="gd-tile"><div class="gd-tl">Guest names in</div><div class="gd-v">${named} of ${seats}</div><div class="gd-sub">${seats-named} names still needed</div></div>
  <div class="gd-tile"><div class="gd-tl">Fair market value per seat</div><div class="gd-v">${money(350)}</div><div class="gd-sub">Dinner and program, set by finance</div></div></div>
  <div class="eo-grid"><div class="gd-card"><h4>Purchases</h4><ul class="mm-ul">${T.map((x,i)=>`<li class="gl ${i===sel?'on':''}" data-i="${i}"><b>${x.buyer}</b> · ${x.pk}<br><span class="muted sm">${money(PK[x.pk].price)} · ${x.names.length} of ${PK[x.pk].seats} names</span></li>`).join('')}</ul></div>
  <div class="gd-card"><p class="muted sm">Gala Table record</p><h4>${t.buyer} · ${t.pk}</h4>
   <p class="sm">Opportunity: ${money(p.price)} · Record type Gala · Closed Won</p>
   <p class="sm">Fair market value: ${p.seats} × ${money(p.fmv)} = ${money(fmv)} · <b>Deductible: ${money(p.price-fmv)}</b></p>
   <div class="seats">${Array.from({length:p.seats},(_,i)=>`<span class="${t.names[i]?'on':''}">${t.names[i]||'Name needed'}</span>`).join('')}</div>
   <p class="sm muted" style="margin-top:10px">${t.names.length<p.seats?`A reminder for guest names goes to the buyer's contact 3 weeks before the gala.`:'All names in. Ready for seating and name cards.'}</p></div></div>`;
  root.querySelectorAll('[data-i]').forEach(li=>li.onclick=()=>{sel=+li.dataset.i;render();});
}
render();
}}
