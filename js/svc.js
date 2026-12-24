/* Service Cloud demos. Each block runs only if its container is on the page. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const seg = (root, attr, fn) => $$('.seg button', root).forEach(b => b.addEventListener('click', () => {
    $$('.seg button', root).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset[attr]);
  }));
  const steps = arr => '<ol class="sv-steps">' + arr.map(([k, t]) => `<li class="sv-${k}">${t}</li>`).join('') + '</ol>';

  /* ---------- Appointments ---------- */
  const ap = $('#svc-appt');
  if (ap) {
    const patients = {}; const cases = {};
    const P = {
      new: { pid: 'P-20418', bid: 'B-88213', first: 'Dana', last: 'Okafor', type: 'Physical Therapy - Initial', start: '2027-01-11T14:30', loc: 'Brooklyn Heights' },
      again: { pid: 'P-20418', bid: 'B-88342', first: 'Dana', last: 'Okafor', type: 'Imaging - MRI', start: '2027-01-14T09:00', loc: 'Midtown' },
      move: { pid: 'P-20418', bid: 'B-88213', first: 'Dana', last: 'Okafor', type: 'Physical Therapy - Initial', start: '2027-01-13T10:00', loc: 'Brooklyn Heights' },
      bad: { pid: '', bid: 'B-88400', first: 'Sam', last: 'Rivera', type: 'Behavioral Health - Intake', start: '2027-01-12T16:00', loc: 'Bronx' },
    };
    const Q = { 'Physical Therapy': ['Physical Therapy queue', 'Normal'], 'Imaging': ['Imaging queue', 'Normal'], 'Behavioral Health': ['Behavioral Health queue', 'High'] };
    let cur = 'new';
    const show = () => {
      const p = P[cur];
      $('#appt-req').textContent = `PATCH …/sobjects/Case/Booking_ID__c/${p.bid}\n\n` + JSON.stringify({
        patient: { Patient_ID__c: p.pid || null, FirstName: p.first, LastName: p.last },
        Appointment_Type__c: p.type, Appointment_Start__c: p.start, Location__c: p.loc
      }, null, 2);
    };
    seg(ap, 'p', k => { cur = k; show(); });
    show();
    $('#appt-send').addEventListener('click', () => {
      const p = P[cur]; const out = $('#appt-out');
      if (!p.pid) {
        out.innerHTML = `<p class="sv-code bad">400 Bad Request</p>` + steps([['no', 'Patient upsert rejected: <code>Patient_ID__c</code> is required.'], ['no', 'Nothing created. The booking system shows the error to its own staff to fix.']]);
        return;
      }
      const newPat = !patients[p.pid]; patients[p.pid] = p;
      const newCase = !cases[p.bid]; const old = cases[p.bid]; cases[p.bid] = p;
      const fam = Object.keys(Q).find(k => p.type.startsWith(k)); const [q, pr] = Q[fam];
      const rows = [
        [newPat ? 'ok' : 'up', newPat ? `Patient <b>${p.first} ${p.last}</b> created (${p.pid})` : `Patient ${p.pid} found and updated, not duplicated`],
        [newCase ? 'ok' : 'up', newCase ? `Case created for booking ${p.bid}` : `Same case updated: time moved from ${old.start.replace('T', ' ')} to ${p.start.replace('T', ' ')}, comment added`],
      ];
      if (newCase) rows.push(['ok', `Flow routed it to <b>${q}</b>, priority ${pr}`]);
      out.innerHTML = `<p class="sv-code ${newCase ? 'good' : 'ok'}">${newCase ? '201 Created' : '200 OK'} <span>"created": ${newCase}</span></p>` + steps(rows) +
        `<p class="sv-lab" style="margin-top:12px">Cases in Salesforce</p><table class="sv-mini"><tr><th>Booking</th><th>Type</th><th>When</th><th>Queue</th></tr>` +
        Object.entries(cases).map(([b, c]) => { const f = Object.keys(Q).find(k => c.type.startsWith(k)); return `<tr><td>${b}</td><td>${esc(c.type)}</td><td>${c.start.replace('T', ' ')}</td><td>${Q[f][0]}</td></tr>`; }).join('') + `</table>`;
    });
  }

  /* ---------- Patient access ---------- */
  const ac = $('#svc-access');
  if (ac) {
    const F = [
      ['Name', 'Dana Okafor', 'desk nurse billing night'],
      ['Mobile', '+1 212 555 0199', 'desk nurse night'],
      ['Insurance', 'Empire Plan · ID ••••4471', 'desk billing'],
      ['Next appointment', 'Jan 11, 2:30 PM · PT', 'desk nurse night'],
      ['Diagnosis', 'Knee strain, right', 'nurse'],
      ['Care notes', 'Week 2: range of motion improving…', 'nurse'],
      ['Balance due', '$45.00', 'billing'],
      ['Behavioral health case', 'Exists', 'none'],
    ];
    const WHY = {
      desk: ['Front desk', 'Checks people in and books visits. Needs contact, insurance, and the next appointment.', 'Diagnosis and care notes are hidden by field-level security.'],
      nurse: ['Nurse', 'Treats the patient. Needs the clinical fields.', 'Insurance and balance are hidden: not needed for care.'],
      billing: ['Billing', 'Collects payment. Needs insurance and balance.', 'No access to the Care Notes object at all, and diagnosis is hidden.'],
      night: ['Answering service', 'Takes messages after hours. Read-only, through a separate permission set.', 'Can create a Message, can\'t edit the patient, can\'t see insurance or anything clinical.'],
    };
    const draw = r => {
      $('#acc-card').innerHTML = '<p class="sv-lab">Patient record</p><dl>' + F.map(([k, v, who]) => {
        const can = who.split(' ').includes(r);
        return `<dt>${k}</dt><dd class="${can ? '' : 'hid'}">${can ? esc(v) : '<span>Hidden</span>'}</dd>`;
      }).join('') + '</dl>';
      const w = WHY[r];
      $('#acc-why').innerHTML = `<p class="sv-lab">Why</p><h4>${w[0]}</h4><p>${w[1]}</p><p class="muted">${w[2]}</p><p class="muted">The behavioral health case is hidden from everyone outside that team by a restriction rule, so it doesn't even show as a row.</p>`;
    };
    seg(ac, 'r', draw); draw('desk');
  }

  /* ---------- SIS ---------- */
  const si = $('#svc-sis');
  if (si) {
    const base = () => [{ id: '—', name: 'Amira Haddad', email: 'amira.h@example.com', prog: '—', status: 'Inquiry', src: 'Web inquiry', bday: '2005-03-02' }];
    let rows, log, done;
    const MSG = [
      { sid: 'S1004417', name: 'Amir Haddad', email: 'ahaddad@uni.example.edu', prog: 'Biology BS', status: 'Enrolled', bday: '2004-11-20' },
      { sid: 'S1004417', name: 'Amir Haddad', email: 'ahaddad@uni.example.edu', prog: 'Chemistry BS', status: 'Enrolled', bday: '2004-11-20' },
      { sid: 'S1004502', name: 'Amira Haddad', email: 'amhaddad@uni.example.edu', prog: 'Nursing BSN', status: 'Enrolled', bday: '2005-03-02' },
      { sid: 'S1004417', name: 'Amir Haddad', email: 'ahaddad@uni.example.edu', prog: 'Chemistry BS', status: 'Withdrawn', bday: '2004-11-20' },
    ];
    const render = () => {
      $('#sis-tbl').innerHTML = '<table class="sv-mini"><tr><th>Student ID</th><th>Name</th><th>Email</th><th>Program</th><th>Status</th></tr>' +
        rows.map(r => `<tr class="${r.flag ? 'flag' : ''}"><td>${r.id}</td><td>${esc(r.name)}${r.flag ? ' <em>possible duplicate</em>' : ''}</td><td>${esc(r.email)}</td><td>${r.prog}</td><td>${r.status}</td></tr>`).join('') + '</table>';
      $('#sis-log').innerHTML = log.map(([k, t]) => `<li class="sv-${k}">${t}</li>`).join('') || '<li class="muted">Nothing sent yet.</li>';
      $$('.seg button', si).forEach((b, i) => { b.disabled = done.includes(i) || (i === 1 && !done.includes(0)) || (i === 3 && !done.includes(0)); b.classList.toggle('on', done.includes(i)); });
    };
    const reset = () => { rows = base(); log = []; done = []; render(); };
    $('#sis-reset').addEventListener('click', reset);
    $$('.seg button', si).forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.m, m = MSG[i]; done.push(i);
      const ex = rows.find(r => r.id === m.sid);
      if (ex) {
        const before = { ...ex }; Object.assign(ex, { prog: m.prog, status: m.status });
        log.push(['up', `<b>200 OK</b>, created: false. ${m.sid} updated${before.prog !== m.prog ? `: program ${before.prog} → ${m.prog}` : ''}${before.status !== m.status ? `: status ${before.status} → ${m.status}` : ''}.`]);
        if (m.status === 'Withdrawn') log.push(['ok', 'Flow closed the open Welcome case and told the advisor.']);
      } else {
        const twin = rows.find(r => r.id === '—' && r.name === m.name && r.bday === m.bday);
        rows.push({ id: m.sid, name: m.name, email: m.email, prog: m.prog, status: m.status, bday: m.bday });
        log.push(['ok', `<b>201 Created</b>. New student ${m.sid}, ${esc(m.name)}.`]);
        if (twin) { twin.flag = true; log.push(['warn', 'Duplicate rule: same name and birthdate as a web inquiry. Saved, and added to the steward\'s review list.']); }
        log.push(['ok', 'Flow opened a Welcome case in the advising queue and emailed Student Services.']);
      }
      render();
    }));
    reset();
  }

  /* ---------- SLA ---------- */
  const sl = $('#svc-sla');
  if (sl) {
    const T = { std: [['First response', 8], ['Resolution', 40]], urgent: [['First response', 2], ['Resolution', 16]] };
    let t = 'std';
    const draw = () => {
      const h = +$('#sla-h').value; $('#sla-hv').textContent = h;
      $('#sla-out').innerHTML = T[t].map(([n, lim]) => {
        const pct = Math.min(100, h / lim * 100);
        const st = h >= lim ? ['bad', 'Violated', 'Office director alerted'] : pct >= 75 ? ['warn', 'At risk', 'Warning sent to the case owner'] : ['good', 'On track', 'No action'];
        return `<div class="sla-row"><div class="sla-h"><b>${n}</b><span>target ${lim} business hours</span><em class="sla-${st[0]}">${st[1]}</em></div><div class="sla-bar"><i class="sla-${st[0]}" style="width:${pct}%"></i><s style="left:75%"></s></div><p class="muted">${st[2]}</p></div>`;
      }).join('');
    };
    seg(sl, 't', k => { t = k; draw(); });
    $('#sla-h').addEventListener('input', draw); draw();
  }

  /* ---------- Legal intake close ---------- */
  const lg = $('#svc-legal');
  if (lg) {
    const SMS = {
      en: 'Your legal help request LA-30521 is now closed. Questions? Call 718-555-0140.',
      es: 'Su solicitud de ayuda legal LA-30521 está cerrada. ¿Preguntas? Llame al 718-555-0140.',
      zh: '您的法律援助申请 LA-30521 已结案。如有问题，请致电 718-555-0140。',
    };
    $('#lg-close').addEventListener('click', () => {
      const down = $('#lg-down').checked, oc = $('#lg-out').value, lang = $('#lg-lang').value;
      const body = JSON.stringify({ referralId: 'R-55190', status: 'CLOSED', outcomeCode: oc, closedDate: '2027-02-03' }, null, 2);
      let h = `<pre class="sv-req">POST callout:Referral_Partner/referrals/R-55190/outcome\n\n${esc(body)}</pre>`;
      if (down) {
        h += steps([['no', 'Partner answered <b>503</b>. Logged on the case.'], ['warn', 'Retry 1 in 15 minutes, retry 2 in 1 hour: both failed.'], ['warn', 'Admin alerted with the case and the error. The case itself stays closed.']]);
      } else {
        h += steps([['ok', 'Partner answered <b>200 OK</b>. Logged on the case with the time.']]);
      }
      h += `<p class="sv-lab" style="margin-top:10px">Text to the client</p><div class="sv-sms">${esc(SMS[lang])}</div><p class="muted" style="font-size:13px">Sent only because the client said yes to texts on the intake form.</p>`;
      $('#lg-res').innerHTML = h;
    });
  }

  /* ---------- Conflict check ---------- */
  const cf = $('#svc-conf');
  if (cf) {
    const PARTIES = [
      ['Parkside Realty LLC', 'Adverse', 'M-2291 · Tenant v. landlord', 'Closed 2025'],
      ['Parkside Realty Management', 'Client', 'M-1874 · Contract review', 'Closed 2023'],
      ['Harbor Management Group', 'Adverse', 'M-2410 · Repairs', 'Open'],
      ['Wei Lin', 'Witness', 'M-2377 · Housing court', 'Open'],
      ['Rosa Delgado', 'Client', 'M-2015 · Benefits appeal', 'Closed 2024'],
      ['Northside Tenants Association', 'Co-party', 'M-2410 · Repairs', 'Open'],
    ];
    const norm = s => s.toLowerCase().replace(/[.,]/g, '').replace(/\bmgmt\b/g, 'management').replace(/\b(llc|inc|corp|co|group)\b/g, '').replace(/\s+/g, ' ').trim();
    const words = s => norm(s).split(' ').filter(Boolean);
    const match = (q, p) => {
      if (!q.trim()) return 0;
      const a = words(q), b = words(p);
      if (norm(q) === norm(p)) return 2;
      const hit = a.filter(w => b.includes(w)).length;
      return hit >= Math.min(2, a.length) ? 2 : hit ? 1 : 0;
    };
    $('#cf-run').addEventListener('click', () => {
      const qs = [['New client', $('#cf-client').value], ['Other side', $('#cf-adverse').value], ['Other party', $('#cf-other').value]].filter(x => x[1].trim());
      const res = [];
      qs.forEach(([role, q]) => PARTIES.forEach(p => { const m = match(q, p[0]); if (m) res.push({ role, q, p, m }); }));
      if (!res.length) { $('#cf-res').innerHTML = '<p class="sv-code good">No matches</p><p>The check is marked Cleared and the search is saved with the matter.</p>'; return; }
      const real = res.some(r => (r.role === 'Other side' && r.p[1] === 'Client') || (r.role === 'New client' && r.p[1] === 'Adverse'));
      $('#cf-res').innerHTML = `<p class="sv-code ${real ? 'bad' : 'ok'}">${res.length} match${res.length > 1 ? 'es' : ''} · sent to the conflicts reviewer</p>` +
        '<table class="sv-mini"><tr><th>Searched</th><th>Found</th><th>Their role</th><th>Matter</th></tr>' +
        res.map(r => `<tr><td>${esc(r.q)}<br><small>${r.role}</small></td><td>${esc(r.p[0])}<br><small>${r.m === 2 ? 'Strong match' : 'Similar name'}</small></td><td>${r.p[1]}</td><td>${r.p[2]}<br><small>${r.p[3]}</small></td></tr>`).join('') + '</table>' +
        (real ? '<p class="muted">The other side was once our client. The reviewer decides whether this is a conflict; the matter can\'t open until they do.</p>' : '<p class="muted">Same side as before, so likely not a conflict. The reviewer confirms.</p>');
    });
  }
})();
