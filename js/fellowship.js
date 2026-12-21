// Fellowship review demo. All people, programs, and IDs are fictional.
{
  const root = document.getElementById('fellow-demo');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const REVIEWERS = ['Dana Price', 'Luis Romero', 'Mei Lin'];
  const CRIT = ['Record and experience', 'Commitment to the field', 'Fit with the program'];
  const contacts = [
    {id:'003Fx01', name:'Jordan Avery', email:'jordan.avery@example.org'},
    {id:'003Fx02', name:'Samira Khoury', email:'s.khoury@example.edu'},
    {id:'003Fx03', name:'Tomas Rivera', email:'trivera@example.com'},
    {id:'003Fx04', name:'Alicia Wong', email:'awong@example.org'},
    {id:'003Fx05', name:'Ben Okoro', email:'ben.okoro@example.edu'},
    {id:'003Fx06', name:'Hana Sato', email:'hsato@example.com'},
    {id:'003Fx07', name:'Leo Martins', email:'leo.m@example.org'},
    {id:'003Fx08', name:'Grace Fulton', email:'gfulton@example.edu'},
    {id:'003Fx09', name:'Owen Pierce', email:'opierce@example.com'}
  ];
  const s3 = (a,b,c) => ({scores:[a,b,c], done:true});
  const apps = [
    {id:'a1', cycle:'2026', contact:'003Fx01', stage:'Not selected', reviews:[s3(3,3,3),s3(3,4,2),s3(2,3,3)]},
    {id:'a2', cycle:'2026', contact:'003Fx02', stage:'Fellow', reviews:[s3(5,5,4),s3(4,5,5),s3(5,4,5)]},
    {id:'a3', cycle:'2026', contact:'003Fx03', stage:'Alternate', reviews:[s3(4,4,4),s3(4,3,4),s3(4,4,3)]},
    {id:'b1', cycle:'2027', contact:'003Fx04', stage:'In review', reviews:[s3(5,4,4),s3(4,4,5),null]},
    {id:'b2', cycle:'2027', contact:'003Fx05', stage:'In review', reviews:[s3(3,4,3),null,null]},
    {id:'b3', cycle:'2027', contact:'003Fx06', stage:'In review', reviews:[s3(4,5,5),s3(5,5,4),s3(4,5,4)]},
    {id:'b4', cycle:'2027', contact:'003Fx07', stage:'In review', reviews:[null,s3(2,3,3),null]},
    {id:'b5', cycle:'2027', contact:'003Fx08', stage:'In review', reviews:[s3(4,3,4),s3(3,4,4),s3(4,4,4)]}
  ];
  const incoming = [
    {label:'New applicant', name:'Rina Patel', email:'rina.patel@example.org'},
    {label:'Returning applicant (applied in 2026)', name:'Jordan Avery', email:'Jordan.Avery@example.org'},
    {label:'Same person submits twice this year', name:'Alicia Wong', email:'awong@example.org'}
  ];
  let view = 'staff', cycle = '2027', openApp = null, draft = [0,0,0], log = '';
  const who = id => contacts.find(c => c.id === id);
  const total = r => r.scores.reduce((a,b) => a+b, 0);
  const done = a => a.reviews.filter(r => r && r.done).length;
  const avg = a => done(a) === 3 ? (a.reviews.reduce((s,r) => s+total(r), 0) / 3) : null;

  root.querySelector('#fd-view').innerHTML = '<option value="staff">Program staff</option>' + REVIEWERS.map((r,i) => `<option value="${i}">Reviewer: ${r}</option>`).join('');
  root.querySelector('#fd-view').onchange = e => { view = e.target.value; openApp = null; render(); };
  root.querySelector('#fd-cycle').onchange = e => { cycle = e.target.value; openApp = null; render(); };

  function staffView() {
    const list = apps.filter(a => a.cycle === cycle);
    const ranked = list.filter(a => avg(a) !== null).sort((x,y) => avg(y) - avg(x));
    const rows = list.map(a => {
      const v = avg(a), rank = v === null ? '' : ranked.indexOf(a) + 1;
      return `<tr><td>${esc(who(a.contact).name)}</td><td>${a.stage}</td><td>${done(a)} of 3</td>
        <td>${a.reviews.map(r => r && r.done ? `<span class="pill">${total(r)}</span>` : '<span class="pill empty">–</span>').join(' ')}</td>
        <td><b>${v === null ? '' : v.toFixed(1)}</b></td><td>${rank}</td></tr>`;
    }).join('');
    const ready = ranked.filter(a => a.stage === 'In review').length;
    return `<p class="muted">Program staff see every score. Average and rank appear only after all three reviews are in.</p>
      <div class="scroll"><table><thead><tr><th>Applicant</th><th>Stage</th><th>Reviews</th><th>Scores (out of 15)</th><th>Average</th><th>Rank</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${cycle === '2027' ? `<button class="btn primary sm" id="fd-advance"${ready ? '' : ' disabled'}>Move fully reviewed applicants to Interview</button>` : '<p class="muted">The 2026 cycle is closed. Its records stay separate from 2027.</p>'}`;
  }

  function reviewerView(i) {
    const list = apps.filter(a => a.cycle === cycle);
    if (openApp) {
      const a = apps.find(x => x.id === openApp), mine = a.reviews[i];
      const others = a.reviews.filter((r,j) => j !== i && r && r.done).length;
      if (mine && mine.done) return `<button class="link" id="fd-back">&larr; My assignments</button><h4>${esc(who(a.contact).name)}</h4><p>You scored this application <b>${total(mine)}</b> out of 15. Submitted reviews are locked.</p><p class="muted">Other reviewers: ${others} of 2 submitted. Their scores are hidden from you.</p>`;
      return `<button class="link" id="fd-back">&larr; My assignments</button><h4>${esc(who(a.contact).name)}</h4>
        <p class="muted">Other reviewers: ${others} of 2 submitted. Their scores are hidden from you.</p>
        ${CRIT.map((c,k) => `<div class="crit"><span>${c}</span><div class="seg">${[1,2,3,4,5].map(n => `<button data-k="${k}" data-n="${n}" class="${draft[k] === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>`).join('')}
        <button class="btn primary sm" id="fd-submit"${draft.every(Boolean) ? '' : ' disabled'}>Submit review (${draft.reduce((a,b)=>a+b,0)} / 15)</button>`;
    }
    const mineList = list.map(a => {
      const r = a.reviews[i];
      return `<li><span>${esc(who(a.contact).name)}</span><span class="muted">${r && r.done ? 'Submitted' : 'Not started'}</span>${cycle === '2027' && !(r && r.done) ? `<button class="link" data-open="${a.id}">Review</button>` : '<span></span>'}</li>`;
    }).join('');
    return `<p class="muted">Signed in as ${REVIEWERS[i]}. Reviewers only see their own assignments and their own scores.</p><ul class="fd-list">${mineList}</ul>`;
  }

  function render() {
    const body = root.querySelector('.fd-body');
    body.innerHTML = view === 'staff' ? staffView() : reviewerView(+view);
    const adv = body.querySelector('#fd-advance');
    if (adv) adv.onclick = () => { apps.filter(a => a.cycle === cycle && avg(a) !== null && a.stage === 'In review').forEach(a => a.stage = 'Interview'); render(); };
    body.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { openApp = b.dataset.open; draft = [0,0,0]; render(); });
    const back = body.querySelector('#fd-back'); if (back) back.onclick = () => { openApp = null; render(); };
    body.querySelectorAll('.seg button').forEach(b => b.onclick = () => { draft[+b.dataset.k] = +b.dataset.n; render(); });
    const sub = body.querySelector('#fd-submit');
    if (sub) sub.onclick = () => { apps.find(x => x.id === openApp).reviews[+view] = {scores:[...draft], done:true}; render(); };
    root.querySelector('#fd-log').innerHTML = log;
  }

  root.querySelector('#fd-incoming').innerHTML = incoming.map((x,i) => `<option value="${i}">${esc(x.label)}</option>`).join('');
  root.querySelector('#fd-submit-form').onclick = () => {
    const x = incoming[+root.querySelector('#fd-incoming').value];
    const email = x.email.trim().toLowerCase();
    let c = contacts.find(k => k.email.toLowerCase() === email), steps = [];
    steps.push(`Look up Contact where Email = <code>${esc(email)}</code>`);
    if (c) steps.push(`Found ${esc(c.name)} (${c.id}). Update the existing contact instead of creating a new one.`);
    else { c = {id:'003Fx' + (contacts.length + 1).toString().padStart(2,'0'), name:x.name, email:x.email}; contacts.push(c); steps.push(`No match. Create Contact ${esc(c.name)} (${c.id}).`); }
    const dup = apps.find(a => a.contact === c.id && a.cycle === '2027');
    steps.push('Look up Application where Contact = this contact and Cycle = 2027');
    if (dup) steps.push('Found an existing 2027 application. Update it with the new answers. No second application is created.');
    else { apps.push({id:'n' + apps.length, cycle:'2027', contact:c.id, stage:'In review', reviews:[null,null,null]}); steps.push('No match. Create a 2027 Application linked to this contact and assign it to all three reviewers.'); }
    const past = apps.filter(a => a.contact === c.id && a.cycle !== '2027').length;
    if (past) steps.push(`This contact also has ${past} application from an earlier cycle. It stays on the contact record as history.`);
    log = `<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
    cycle = '2027'; root.querySelector('#fd-cycle').value = '2027'; render();
  };
  render();
}
