{
const root=document.getElementById('perm'); if(root){
const SETS={'Base staff':['Read Contacts and Accounts','Read Campaigns and Campaign Members','Run shared reports'],
'Events':['Edit Campaigns and Campaign Members','Use the Partner Map and Speaker Finder'],
'Membership':['Edit Membership Nominations','Use the Member Map'],
'Development':['Edit Opportunities, soft credits, and Gift Entry','Generate PDF Butler letters and invoices'],
'Finance view':['Read Opportunities and payments','Run reconciliation reports'],
'Leadership dashboards':['See the Governance dashboard, including director giving']};
const PEOPLE={'Program associate':['Base staff','Events'],'Membership manager':['Base staff','Membership','Events'],'Development associate':['Base staff','Development'],'Finance manager':['Base staff','Finance view'],'Executive director':['Base staff','Finance view','Leadership dashboards'],'Summer intern':['Base staff']};
const CHECKS=[['Edit an event registration','Events'],['Open the Member Map','Membership'],['Record a check gift','Development'],['See what each director gave','Leadership dashboards'],['Run the monthly reconciliation','Finance view']];
let who='Program associate';
function render(){
 const has=PEOPLE[who];
 root.innerHTML=`<div class="ctl"><label for="pm-who">Job</label><select id="pm-who">${Object.keys(PEOPLE).map(k=>`<option${k===who?' selected':''}>${k}</option>`).join('')}</select><span class="muted">Profile for everyone: Standard User, minimum access</span></div>
 <div class="eo-grid" style="margin-top:0"><div class="gd-card"><h4>Permission sets assigned</h4><ul class="mm-ul">${Object.keys(SETS).map(k=>`<li class="${has.includes(k)?'':'pm-off'}"><b>${has.includes(k)?'✓':'·'} ${k}</b><br><span class="sm muted">${SETS[k].join(' · ')}</span></li>`).join('')}</ul></div>
 <div class="gd-card"><h4>Can they…</h4><ul class="mm-ul">${CHECKS.map(([q,k])=>`<li><span class="gs ${has.includes(k)?'gs-met':'gs-nc'}">${has.includes(k)?'✓ Yes':'✕ No'}</span> ${q}</li>`).join('')}</ul><p class="muted sm">Each answer comes from one permission set. To change what someone can do, I add or remove a set, never edit their profile.</p></div></div>`;
 root.querySelector('#pm-who').onchange=e=>{who=e.target.value;render();};
}
render();
}}
