{
const root=document.getElementById('guide'); if(root){
const F=[['Checked for Existing Membership','Tick after searching Salesforce for the nominee.'],['Is Existing Member?','Choose No if the search found no active membership.'],['Meets General Membership Requirements','Yes, No, or Needs review, from the nomination form answers.'],['Nomination Committee Review Status','Set after the committee meeting: Pass or Fail.'],['Board Voting Results','Set after the board vote: Pass or Fail.'],['Nominated Contact','Link the nominee\'s Contact. The invitation can\'t send without it.']];
let on=0;
function render(){
 root.innerHTML=`<div class="gx"><div class="gx-steps"><p class="muted sm" style="margin:0 0 6px">Guide: Getting a nomination ready for its invitation</p><ol>${F.map((f,i)=>`<li class="${i===on?'on':''}" data-i="${i}"><b>${f[0]}</b><span>${f[1]}</span></li>`).join('')}</ol><p class="muted sm">When all six are set, the invitation sends on its own. You don't need to press anything.</p></div>
 <div class="gx-mock"><div class="gx-bar">Membership Nomination · NOM-2026-0042</div><div class="gx-fields">${F.map((f,i)=>`<div class="gx-f ${i===on?'hl':''}" data-i="${i}"><span class="gx-n">${i+1}</span><label>${f[0]}</label><div class="gx-v">${['☑','No','Yes','Pass','Pass','Jordan Lee'][i]}</div></div>`).join('')}
 <div class="gx-f dim"><label>Nomination Cycle</label><div class="gx-v">Winter 2026</div></div><div class="gx-f dim"><label>Nominated By</label><div class="gx-v">Amelia Hart</div></div></div></div></div>`;
 root.querySelectorAll('[data-i]').forEach(e=>e.onmouseenter=e.onclick=()=>{on=+e.dataset.i;
   root.querySelectorAll('.gx-steps li').forEach(li=>li.classList.toggle('on',+li.dataset.i===on));
   root.querySelectorAll('.gx-f[data-i]').forEach(f=>f.classList.toggle('hl',+f.dataset.i===on));});
}
render();
}}
