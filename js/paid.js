// Paid event demo: registration, payment, invoice, check-in. Fictional data.
{
  const root = document.getElementById('paid-demo');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const PRICE = 85;
  const people = [
    {id:'00vPx01', name:'Ruth Abernathy', pay:'Card', status:'Registered', opp:'Closed Won', ch:'ch_3QxA1'},
    {id:'00vPx02', name:'Kwame Mensah', pay:'Card', status:'Registered', opp:'Closed Won', ch:'ch_3QxA2'},
    {id:'00vPx03', name:'Orchard Valley Foundation (3 seats)', pay:'Invoice', status:'Registered', opp:'Pledged', ch:''},
    {id:'00vPx04', name:'Ivy Brennan', pay:'Card', status:'Cancelled', opp:'Refunded', ch:'ch_3QxA4'},
    {id:'00vPx05', name:'Tariq Saleh', pay:'Card', status:'Attended', opp:'Closed Won', ch:'ch_3QxA5'}
  ];
  let out = '', scan = '';
  // simple deterministic block pattern used as a stand-in for a QR image
  function code(id) {
    let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    let cells = '';
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      const corner = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5);
      h = (h * 1103515245 + 12345) >>> 0;
      if (corner ? !(x % 2 === 1 && (y % 2 === 1)) : (h >> 16) & 1) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    return `<svg viewBox="-1 -1 11 11" class="qr" aria-hidden="true"><rect x="-1" y="-1" width="11" height="11" fill="#fff"/><g fill="#1f2328">${cells}</g></svg>`;
  }
  function register() {
    const name = root.querySelector('#pd-name').value.trim() || 'New guest';
    const method = root.querySelector('#pd-method').value;
    const card = root.querySelector('#pd-card').value;
    const steps = [];
    if (method === 'Card') {
      steps.push('FormAssembly sends the card to Stripe before anything is saved.');
      if (card === 'declined') {
        steps.push('Stripe declines the card. The form shows an error and the guest can try again.');
        steps.push('Nothing is written to Salesforce, so there is no half-registered guest to clean up.');
        out = `<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>`; render(); return;
      }
      const p = {id:'00vPx' + (people.length + 1).toString().padStart(2,'0'), name, pay:'Card', status:'Registered', opp:'Closed Won', ch:'ch_3Qx' + Math.random().toString(36).slice(2,5)};
      people.push(p);
      steps.push(`Stripe approves $${PRICE}. Charge ID <code>${p.ch}</code>.`);
      steps.push('Salesforce connector runs: find or create the Contact by email, then create or update the Campaign Member as Registered.');
      steps.push(`Create an Opportunity: Ticket, $${PRICE}, Closed Won, with the Stripe charge ID, so finance can match it to the payout.`);
      steps.push('The confirmation email goes out with the receipt and a personal check-in code.');
      out = `<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><div class="em"><p class="em-h">To: ${esc(name)} · Template: Ticket confirmation</p><div class="em-qr">${code(p.id)}<p>Thank you, ${esc(name.split(' ')[0])}. Your ticket is confirmed. Show this code at check-in.<br><span class="muted">Receipt: $${PRICE} · ${p.ch}</span></p></div></div>`;
    } else {
      const p = {id:'00vPx' + (people.length + 1).toString().padStart(2,'0'), name, pay:'Invoice', status:'Registered', opp:'Pledged', ch:''};
      people.push(p);
      steps.push('Guest chooses "Send me an invoice". No card is taken.');
      steps.push('Salesforce connector creates the Contact or Account, the Campaign Member as Registered, and an Opportunity in stage Pledged.');
      steps.push('A flow generates the invoice PDF from a document template and emails it. The seat is held.');
      steps.push('When the check arrives, finance marks the Opportunity Closed Won. Unpaid invoices show on a dashboard a week before the event.');
      out = `<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
    }
    render();
  }
  function checkin(id) {
    const p = people.find(x => x.id === id);
    if (p.status === 'Cancelled') scan = `<p class="warn">${esc(p.name)}: this ticket was cancelled and refunded. Send them to the registration table.</p>`;
    else if (p.status === 'Attended') scan = `<p class="warn">${esc(p.name)} is already checked in.</p>`;
    else { p.status = 'Attended'; scan = `<p class="ok">${esc(p.name)} checked in. Campaign Member status set to Attended.${p.opp === 'Pledged' ? ' Note: invoice still unpaid.' : ''}</p>`; }
    render();
  }
  function render() {
    root.querySelector('#pd-out').innerHTML = out || '<p class="muted">Submit the form to see what each system does.</p>';
    const reg = people.filter(p => p.status !== 'Cancelled').length, here = people.filter(p => p.status === 'Attended').length;
    root.querySelector('#pd-count').innerHTML = `<b>${here}</b> of ${reg} checked in`;
    root.querySelector('#pd-list').innerHTML = people.map(p => `<button class="tk ${p.status.toLowerCase()}" data-id="${p.id}" title="Scan ${esc(p.name)}">${code(p.id)}<span><b>${esc(p.name)}</b><small>${p.pay} · ${p.opp} · ${p.status}</small></span></button>`).join('');
    root.querySelectorAll('#pd-list .tk').forEach(b => b.onclick = () => checkin(b.dataset.id));
    root.querySelector('#pd-scan').innerHTML = scan;
  }
  root.querySelector('#pd-go').onclick = register;
  root.querySelector('#pd-method').onchange = e => { root.querySelector('#pd-card').disabled = e.target.value !== 'Card'; };
  render();
}
