// Travel grant lifecycle demo. All people, trips, and IDs are fictional.
{
  const root = document.getElementById('travel-demo');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const RULES = {maxTrips: 2, annualCap: 5000};
  const PATH = ['Requested', 'Approved', 'Traveling', 'Report due', 'Report received', 'Closed'];
  const money = n => '$' + Number(n).toLocaleString('en-US');
  const people = [
    {id:'003Fx02', first:'Samira', name:'Samira Khoury', kind:'Fellow, 2026 cohort', trips:[{id:'a0T01', type:'Regional conference', dest:'Denver, CO', est:2200, approved:2200, paid:2140, status:'Closed', start:'Feb 3', end:'Feb 6', due:'Mar 8'}]},
    {id:'003Fx10', first:'Marcus', name:'Marcus Hale', kind:'Member', trips:[]},
    {id:'003Fx11', first:'Lin', name:'Lin Okafor', kind:'Fellow, 2026 cohort', trips:[
      {id:'a0T02', type:'Research trip', dest:'Honolulu, HI', est:3000, approved:3000, paid:2950, status:'Closed', start:'Jan 12', end:'Jan 20', due:'Feb 19'},
      {id:'a0T03', type:'Regional conference', dest:'Atlanta, GA', est:1500, approved:1500, paid:0, status:'Report due', start:'Mar 2', end:'Mar 5', due:'Apr 4'}]}
  ];
  let pid = people[0].id, tid = null, log = [];
  const person = () => people.find(p => p.id === pid);
  const active = p => p.trips.filter(t => t.status !== 'Declined');
  const committed = p => active(p).reduce((s, t) => s + (t.approved || 0), 0);
  const field = (name, val) => `<span class="mf" title="${name}">${esc(val)}</span>`;

  function email(t, kind) {
    const p = person();
    const head = `<p class="em-h">To: ${esc(p.name)} &nbsp;·&nbsp; Template: ${kind}</p>`;
    if (kind === 'Trip approved') return head + `<p>Dear ${field('Contact.FirstName', p.first)},</p><p>Your ${field('Trip_Type__c', t.type.toLowerCase())} to ${field('Destination__c', t.dest)} is approved for up to ${field('Approved_Amount__c', money(t.approved))}. Your trip report is due ${field('Report_Due_Date__c', t.due || '30 days after you return')}.</p><p>You have ${field('Remaining_Budget__c', money(RULES.annualCap - committed(p)))} left in this year's travel budget.</p>`;
    if (kind === 'Report reminder') return head + `<p>Dear ${field('Contact.FirstName', p.first)},</p><p>A reminder that your report on your ${field('Trip_Type__c', t.type.toLowerCase())} to ${field('Destination__c', t.dest)} is due ${field('Report_Due_Date__c', t.due)}. Use your personal report link to submit it and upload receipts.</p>`;
    if (kind === 'Reimbursement sent') return head + `<p>Dear ${field('Contact.FirstName', p.first)},</p><p>We've sent your reimbursement of ${field('Reimbursed_Amount__c', money(t.paid))} for your trip to ${field('Destination__c', t.dest)}. Thank you for your report.</p>`;
    if (kind === 'Request not eligible') return head + `<p>Dear ${field('Contact.FirstName', p.first)},</p><p>Thank you for your request. You've already used ${field('Trips_This_Year__c', RULES.maxTrips)} of ${RULES.maxTrips} trips this year, so we can't approve another one before January.</p>`;
    return '';
  }
  function note(trigger, action, mail) { log.unshift({pid, trigger, action, mail}); }

  function act(a) {
    const p = person(), t = p.trips.find(x => x.id === tid);
    if (a === 'approve') { t.approved = Math.min(t.est, RULES.annualCap - committed(p)); t.status = 'Approved'; note('Status changed to Approved', 'Flow sends the approval email and sets Remaining Budget', email(t, 'Trip approved')); }
    if (a === 'decline') { t.status = 'Declined'; note('Status changed to Declined', 'Flow sends a decline email; the trip no longer counts toward the limit', ''); }
    if (a === 'start') { t.status = 'Traveling'; t.start = 'Apr 14'; note('Start date reached', 'Scheduled path moves the status to Traveling', ''); }
    if (a === 'end') { t.status = 'Report due'; t.end = 'Apr 18'; t.due = 'May 18'; note('Return date entered', 'Report Due Date = Return Date + 30 days (formula). Reminder scheduled 7 days before', ''); }
    if (a === 'remind') note('7 days before Report Due Date', 'Scheduled path sends a reminder if no report is in', email(t, 'Report reminder'));
    if (a === 'report') { t.status = 'Report received'; note('Report form submitted', 'FormAssembly updates the trip by its record ID; status moves to Report received; finance is notified', ''); }
    if (a === 'pay') {
      const amt = +root.querySelector('#tv-amt').value || 0;
      if (amt > t.approved) { note('Reimbursement amount entered', `Blocked by validation rule: ${money(amt)} is more than the approved ${money(t.approved)}`, ''); render(); return; }
      t.paid = amt; t.status = 'Closed'; note('Status changed to Closed', 'Flow sends the reimbursement email', email(t, 'Reimbursement sent'));
    }
    render();
  }

  function request() {
    const p = person();
    const type = root.querySelector('#tv-type').value, dest = root.querySelector('#tv-dest').value, est = +root.querySelector('#tv-est').value || 0;
    if (active(p).length >= RULES.maxTrips) {
      const t = {id:'a0T' + Math.random().toString(36).slice(2,5), type, dest, est, approved:0, paid:0, status:'Declined'};
      p.trips.push(t); tid = t.id;
      note('Request form submitted', `Flow counts this year's trips: ${RULES.maxTrips} of ${RULES.maxTrips} used. Status set to Declined (over limit)`, email(t, 'Request not eligible'));
    } else {
      const t = {id:'a0T' + Math.random().toString(36).slice(2,5), type, dest, est, approved:0, paid:0, status:'Requested'};
      p.trips.push(t); tid = t.id;
      const left = RULES.annualCap - committed(p);
      note('Request form submitted', `Trip Request created. ${active(p).length} of ${RULES.maxTrips} trips this year. ${est > left ? 'Estimate is over the remaining ' + money(left) + '; flagged for staff.' : 'Within the remaining ' + money(left) + '.'}`, '');
    }
    render();
  }

  function render() {
    const p = person(), t = p.trips.find(x => x.id === tid);
    root.querySelector('#tv-meters').innerHTML = `
      <div><span class="muted">Trips this year</span><b>${active(p).length} of ${RULES.maxTrips}</b><i class="meter"><i style="width:${active(p).length / RULES.maxTrips * 100}%"></i></i></div>
      <div><span class="muted">Budget committed</span><b>${money(committed(p))} of ${money(RULES.annualCap)}</b><i class="meter"><i style="width:${Math.min(100, committed(p) / RULES.annualCap * 100)}%"></i></i></div>`;
    root.querySelector('#tv-trips').innerHTML = p.trips.map(x => `<button class="trip${x.id === tid ? ' on' : ''}" data-t="${x.id}"><b>${esc(x.dest)}</b><span>${esc(x.type)} · ${x.status}</span></button>`).join('') || '<p class="muted">No trips yet this year.</p>';
    root.querySelectorAll('#tv-trips [data-t]').forEach(b => b.onclick = () => { tid = b.dataset.t; render(); });
    const box = root.querySelector('#tv-path');
    if (!t) { box.innerHTML = '<p class="muted">Select a trip, or submit a new request.</p>'; }
    else {
      const i = PATH.indexOf(t.status);
      const steps = t.status === 'Declined' ? `<div class="road mini"><div class="stop now declined"><i></i><b>Declined</b></div></div>` :
        `<div class="road mini">${PATH.map((s, k) => `<div class="stop${k < i ? ' done' : ''}${k === i ? ' now' : ''}"><i></i><b>${s}</b></div>`).join('')}</div>`;
      const btn = (a, l, alt) => `<button class="btn ${alt ? '' : 'primary '}sm" data-a="${a}">${l}</button>`;
      const acts = {
        'Requested': btn('approve', 'Staff: approve') + btn('decline', 'Staff: decline', 1),
        'Approved': btn('start', 'Trip starts'),
        'Traveling': btn('end', 'Fellow returns'),
        'Report due': btn('remind', '7 days before due', 1) + btn('report', 'Fellow: submit report'),
        'Report received': `<label class="muted" for="tv-amt">Receipts total</label><input type="number" id="tv-amt" value="${t.approved}" step="50"> ` + btn('pay', 'Finance: reimburse'),
      }[t.status] || '';
      box.innerHTML = `${steps}<p class="muted" style="margin:10px 0">${esc(t.type)} to ${esc(t.dest)} · estimate ${money(t.est)}${t.approved ? ' · approved ' + money(t.approved) : ''}${t.paid ? ' · reimbursed ' + money(t.paid) : ''}</p><div class="acts">${acts}</div>`;
      box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a));
    }
    const mine = log.filter(l => l.pid === pid);
    root.querySelector('#tv-log').innerHTML = mine.length ? mine.map(l => `<div class="lg"><p><b>${esc(l.trigger)}</b><br>${l.action}</p>${l.mail ? `<div class="em">${l.mail}</div>` : ''}</div>`).join('') : '<p class="muted">Each status change will show here: what triggered it, which automation ran, and the email it sent.</p>';
  }

  root.querySelector('#tv-person').innerHTML = people.map(p => `<option value="${p.id}">${esc(p.name)} (${esc(p.kind)})</option>`).join('');
  root.querySelector('#tv-person').onchange = e => { pid = e.target.value; tid = null; render(); };
  root.querySelector('#tv-req').onclick = request;
  render();
}
