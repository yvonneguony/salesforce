{
const v=document.getElementById('doc-view');
const D={invoice:['Sponsor invoice','Gala table, with fair market value, deductible amount, and payment instructions.'],
 receipt:['Gift receipt','Year-end gift by check, with the tax statement and receipt number.'],
 'thank-you':['Thank-you letter','Personal letter that pulls giving history and the year\'s program numbers.']};
let cur=null;
document.querySelectorAll('[data-doc]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.doc;
  if(cur===k){cur=null;v.hidden=true;b.classList.remove('primary');return;}
  cur=k; document.querySelectorAll('[data-doc]').forEach(x=>x.classList.toggle('primary',x===b));
  v.hidden=false;
  v.innerHTML=`<a href="../samples/${k}-sample.pdf" target="_blank" rel="noopener"><img src="../samples/${k}-sample.png" alt="${D[k][0]} sample"></a><div><b>${D[k][0]}</b><p>${D[k][1]}</p><p class="muted sm">The footer lists the Salesforce fields the template reads. Fictional organization, people, and amounts.</p><a class="btn sm" href="../samples/${k}-sample.pdf" target="_blank" rel="noopener">Open the PDF</a></div>`;
});
}
