(function(){
const D=window.TYPES; if(!D) return;
const $=id=>document.getElementById(id);
const dr=$('types-drawer'), bd=$('types-backdrop'), fab=$('types-open'), list=$('td-types'), out=$('td-result');
const P={}; D.patterns.forEach(p=>P[p.slug]=p);
let last=null;
function card(p){return `<a class="td-card" href="npc/${p.slug}.html"><b>${p.title}</b><span>${p.short}</span><em>NPSP vs Nonprofit Cloud &rarr;</em></a>`;}
function show(i){
  [...list.children].forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-selected',j===i);});
  const t=D.types[i], core=[], common=[];
  D.patterns.forEach(p=>{const v=t.m[p.slug]; if(v===2)core.push(p); else if(v===1)common.push(p);});
  out.innerHTML=`<p class="td-ex">${t.ex}</p><h3>Core to the work</h3><div class="td-grid">${core.map(card).join('')}</div>`+
    (common.length?`<h3>Also common</h3><div class="td-grid sm">${common.map(card).join('')}</div>`:'')+
    ((D.svc||{})[t.name]?`<h3>Service and industry cloud cases</h3><div class="td-grid">${D.svc[t.name].map(c=>`<a class="td-card" href="${c.href}"><b>${c.title}</b><em>Open the case &rarr;</em></a>`).join('')}</div>`:'');
}
D.types.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('role','tab');b.textContent=t.name;b.onclick=()=>show(i);list.appendChild(b);});
show(0);
function open(){last=document.activeElement;bd.hidden=false;dr.setAttribute('aria-hidden','false');requestAnimationFrame(()=>{document.body.classList.add('types-on');});setTimeout(()=>$('types-close').focus(),50);}
function close(){document.body.classList.remove('types-on');dr.setAttribute('aria-hidden','true');setTimeout(()=>{bd.hidden=true;},300);if(history.replaceState&&location.hash==='#types')history.replaceState(null,'',location.pathname);last&&last.focus&&last.focus();}
fab.onclick=open; document.querySelectorAll('[data-open-types]').forEach(b=>b.onclick=open);
$('types-close').onclick=close; bd.onclick=close;
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('types-on'))close();});
if(location.hash==='#types')open();
// show the floating button once the hero is out of view
setTimeout(()=>fab.classList.add('shown'),1200);
addEventListener('hashchange',()=>{if(location.hash==='#types')open();});
})();
