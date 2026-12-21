// Reminder timing and capacity demos. Fictional data.
{
  const root = document.getElementById('rem-demo');
  const EVENT = new Date(2027, 0, 14, 18, 0); // Thu Jan 14, 6:00 PM
  const at = (d, h, m) => { const x = new Date(EVENT); x.setDate(x.getDate() - d); x.setHours(h, m || 0, 0, 0); return x; };
  const REM = [
    {name:'3 days before', when: at(3, 9)},
    {name:'1 day before', when: at(1, 9)},
    {name:'3 hours before', when: new Date(EVENT.getTime() - 3 * 3600e3)}
  ];
  const SCEN = [
    {label:'Registers two weeks early', t: new Date(2026, 11, 31, 10, 15)},
    {label:'Registers two days before, late at night', t: new Date(2027, 0, 12, 23, 40)},
    {label:'Registers the morning of the event', t: new Date(2027, 0, 14, 8, 0)},
    {label:'Registers 3.5 hours before', t: new Date(2027, 0, 14, 14, 30)}
  ];
  const fmt = d => d.toLocaleString('en-US', {weekday:'short', month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
  let s = 1, guard = true;
  const sel = root.querySelector('#rm-scen');
  sel.innerHTML = SCEN.map((x, i) => `<option value="${i}"${i === s ? ' selected' : ''}>${x.label}</option>`).join('');
  sel.onchange = e => { s = +e.target.value; draw(); };
  root.querySelector('#rm-guard').onchange = e => { guard = e.target.checked; draw(); };
  function draw() {
    const reg = SCEN[s].t;
    const rows = [{name:'Confirmation', when: reg, st:'Sends right away', cls:'ok'}];
    REM.forEach(r => {
      if (r.when > reg) {
        const runsSoon = (r.when - reg) < 3600e3;
        if (runsSoon && guard) rows.push({name:r.name, when:r.when, st:'Skipped: they registered less than an hour earlier', cls:'skip'});
        else rows.push({name:r.name, when:r.when, st:'Scheduled', cls:'ok'});
      } else {
        if (guard) rows.push({name:r.name, when:r.when, st:'Skipped: its time had passed when they registered', cls:'skip'});
        else rows.push({name:r.name, when:reg, st:'Sends immediately, right after the confirmation', cls:'bad'});
      }
    });
    root.querySelector('#rm-out').innerHTML = `<p class="muted" style="margin:0 0 8px">Event: ${fmt(EVENT)}. Registered: ${fmt(reg)}.</p>` +
      rows.map(r => `<div class="rm-row ${r.cls}"><b>${r.name}</b><span>${fmt(r.when)}</span><em>${r.st}</em></div>`).join('');
  }
  draw();
}
{
  const root = document.getElementById('cap-demo');
  const NAMES = ['Ada Moreno','Ben Hart','Chloe Park','Dev Anand','Elena Ruiz','Felix Grant','Gia Russo','Hugo Lam','Iris Cole','Jonah Webb','Kira Nash','Liam Ortiz'];
  let cap = 5, mode = 'Registered', reg = [], wait = [], log = [], n = 0, alerted = false;
  const L = s => log.unshift(s);
  function add() {
    if (n >= NAMES.length) return;
    const who = NAMES[n++];
    if (mode === 'Waitlist') { wait.push(who); L(`${who} registered. The connector wrote Waitlist, so the waitlist email went out.`); }
    else {
      reg.push(who);
      if (reg.length > cap) L(`${who} registered as Registered and got a confirmation. The room is over capacity: the form hasn't been switched yet.`);
      else L(`${who} registered (${reg.length} of ${cap}). Confirmation sent.`);
      if (reg.length >= cap && !alerted) { alerted = true; L(`Capacity alert emailed to the event lead: ${reg.length} of ${cap} registered.`); }
    }
    draw();
  }
  function sw() {
    if (mode === 'Waitlist') return;
    mode = 'Waitlist'; L('Staff changed the FormAssembly connector status from Registered to Waitlist.'); draw();
  }
  function cancel() {
    if (!reg.length) return;
    const who = reg.shift(); L(`${who} cancelled. Cancellation email sent. A seat is open.`); draw();
  }
  function release() {
    if (!wait.length) { L('No one is on the waitlist.'); return draw(); }
    if (reg.length >= cap) { L('No open seat to release yet.'); return draw(); }
    const who = wait.shift(); reg.push(who);
    L(`Staff moved ${who} from Waitlist to Registered. Confirmation sent and reminders scheduled.`); draw();
  }
  function draw() {
    root.querySelector('#cp-bar').innerHTML = Array.from({length: Math.max(cap, reg.length)}, (_, i) => `<i class="${i < reg.length ? (i >= cap ? 'over' : 'on') : ''}"></i>`).join('');
    root.querySelector('#cp-state').innerHTML = `<b>${reg.length} of ${cap}</b> registered · <b>${wait.length}</b> on the waitlist · Connector writes <b>${mode}</b>` + (reg.length > cap ? ' · <span class="closed">over capacity</span>' : '');
    root.querySelector('#cp-lists').innerHTML = `<div><h4>Registered</h4><ol>${reg.map(x => `<li>${x}</li>`).join('') || '<li class="muted">Empty</li>'}</ol></div><div><h4>Waitlist</h4><ol>${wait.map(x => `<li>${x}</li>`).join('') || '<li class="muted">Empty</li>'}</ol></div>`;
    root.querySelector('#cp-log').innerHTML = log.slice(0, 8).map(x => `<p>${x}</p>`).join('') || '<p class="muted">Add registrations to fill the room.</p>';
  }
  root.querySelector('#cp-add').onclick = add;
  root.querySelector('#cp-switch').onclick = sw;
  root.querySelector('#cp-cancel').onclick = cancel;
  root.querySelector('#cp-release').onclick = release;
  root.querySelector('#cp-cap').onchange = e => { cap = Math.max(1, Math.min(12, +e.target.value || 5)); draw(); };
  draw();
}
