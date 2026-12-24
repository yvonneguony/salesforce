// Mentoring match demo. All people, schools, and IDs are fictional.
(function () {
  var root = document.getElementById('nm-demo');
  if (!root) return;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };

  var STUDENTS0 = [
    {id:'s1', name:'Maya Torres', school:'Riverside High', boro:'Bronx', lang:'Spanish', avail:['Weekday evenings'], ints:['Health','Writing'], reviews:[4,5], consent:'Signed', guardian:'Ana Torres'},
    {id:'s2', name:'Kevin Liu', school:'Eastbridge High', boro:'Queens', lang:'Mandarin', avail:['Weekends'], ints:['STEM','Business'], reviews:[5,4], consent:'Signed', guardian:'Hong Liu'},
    {id:'s3', name:'Aaliyah Brooks', school:'Lenox Academy', boro:'Manhattan', lang:'English', avail:['Weekday evenings','Weekends'], ints:['Law','Writing'], reviews:[4,4], consent:'Sent', guardian:'Denise Brooks'},
    {id:'s4', name:'Rafi Hossain', school:'Eastbridge High', boro:'Queens', lang:'Bengali', avail:['Weekday evenings'], ints:['STEM','Health'], reviews:[3,4], consent:'Signed', guardian:'Nasrin Hossain'},
    {id:'s5', name:'Sofia Reyes', school:'Riverside High', boro:'Bronx', lang:'Spanish', avail:['Weekends'], ints:['Arts','Business'], reviews:[5,null], consent:'Signed', guardian:'Luis Reyes'}
  ];
  var MENTORS0 = [
    {id:'m1', name:'Daniel Park', job:'Software engineer', boro:'Queens', langs:['English','Mandarin'], avail:['Weekends'], ints:['STEM','Business'], bg:'Cleared', training:true},
    {id:'m2', name:'Elena Vargas', job:'Nurse practitioner', boro:'Bronx', langs:['English','Spanish'], avail:['Weekday evenings'], ints:['Health','Writing'], bg:'Cleared', training:true},
    {id:'m3', name:'Marcus Bell', job:'Paralegal', boro:'Manhattan', langs:['English'], avail:['Weekday evenings','Weekends'], ints:['Law','Writing'], bg:'Cleared', training:true},
    {id:'m4', name:'Priya Shah', job:'Data analyst', boro:'Queens', langs:['English','Bengali'], avail:['Weekday evenings'], ints:['STEM','Health'], bg:'Pending', training:true},
    {id:'m5', name:'Tom Becker', job:'Small business owner', boro:'Brooklyn', langs:['English'], avail:['Weekends'], ints:['Business','Arts'], bg:'Cleared', training:false},
    {id:'m6', name:'Grace Kim', job:'Designer', boro:'Bronx', langs:['English','Spanish'], avail:['Weekends'], ints:['Arts','Business'], bg:'Cleared', training:true}
  ];
  var model = 'npc', S, M, pairs, sel, log;
  function reset() {
    S = JSON.parse(JSON.stringify(STUDENTS0)); M = JSON.parse(JSON.stringify(MENTORS0));
    pairs = {}; sel = null; log = [];
    render();
  }
  function studentBlock(s) {
    if (pairs[s.id]) return 'Matched';
    if (s.reviews.indexOf(null) > -1) return 'Waiting for second review';
    if (s.consent !== 'Signed') return 'Parent consent not signed';
    return '';
  }
  function mentorBlock(m) {
    if (Object.keys(pairs).some(function (k) { return pairs[k] === m.id; })) return 'Already matched this year';
    if (m.bg !== 'Cleared') return 'Background check pending';
    if (!m.training) return 'Training not finished';
    return '';
  }
  function score(s, m) {
    var parts = [], t = 0;
    if (s.boro === m.boro) { parts.push(['Same borough', 3]); t += 3; }
    var shared = s.ints.filter(function (i) { return m.ints.indexOf(i) > -1; });
    if (shared.length) { parts.push(['Shared interests: ' + shared.join(', '), shared.length * 2]); t += shared.length * 2; }
    if (s.lang !== 'English' && m.langs.indexOf(s.lang) > -1) { parts.push(['Speaks ' + s.lang + ' with the family', 2]); t += 2; }
    var av = s.avail.filter(function (a) { return m.avail.indexOf(a) > -1; });
    if (av.length) { parts.push(['Both free: ' + av.join(', '), 2]); t += 2; }
    else { parts.push(['No shared schedule', -4]); t -= 4; }
    return {total: t, parts: parts};
  }
  function chip(txt, cls) { return '<span class="nm-chip ' + (cls || '') + '">' + esc(txt) + '</span>'; }
  function renderStudents() {
    var h = S.map(function (s) {
      var b = studentBlock(s), avg = s.reviews.indexOf(null) > -1 ? '1 of 2 reviews' : 'Review avg ' + ((s.reviews[0] + s.reviews[1]) / 2).toFixed(1);
      var mt = pairs[s.id] ? M.filter(function (m) { return m.id === pairs[s.id]; })[0] : null;
      return '<button class="nm-card' + (sel === s.id ? ' on' : '') + (b && !mt ? ' blocked' : '') + '" data-s="' + s.id + '">' +
        '<b>' + esc(s.name) + '</b><span>' + esc(s.school) + ' · ' + esc(s.boro) + ' · ' + esc(s.ints.join(', ')) + '</span>' +
        '<span class="nm-chips">' + chip(avg) + chip('Consent: ' + s.consent, s.consent === 'Signed' ? 'nm-ok' : 'nm-warn') + (mt ? chip('Matched with ' + mt.name, 'nm-ok') : '') + '</span>' +
        (b && !mt ? '<em>' + esc(b) + '</em>' : '') + '</button>' +
        (s.consent === 'Sent' && !mt ? '<button class="linkbtn nm-sign" data-sign="' + s.id + '">Simulate: ' + esc(s.guardian) + ' signs in DocuSign</button>' : '') +
        (s.reviews.indexOf(null) > -1 ? '<button class="linkbtn nm-sign" data-rev="' + s.id + '">Simulate: second reviewer scores 4</button>' : '');
    }).join('');
    root.querySelector('#nm-students').innerHTML = h;
  }
  function renderMentors() {
    var box = root.querySelector('#nm-mentors');
    if (!sel) { box.innerHTML = '<p class="muted">Choose a student on the left.</p>'; root.querySelector('#nm-mh').textContent = 'Suggested mentors'; return; }
    var s = S.filter(function (x) { return x.id === sel; })[0];
    root.querySelector('#nm-mh').textContent = 'Suggested mentors for ' + s.name;
    var sb = studentBlock(s);
    var list = M.map(function (m) { return {m: m, sc: score(s, m), b: mentorBlock(m)}; })
      .sort(function (a, b) { return (a.b ? 1 : 0) - (b.b ? 1 : 0) || b.sc.total - a.sc.total; });
    var top = list.filter(function (x) { return !x.b; })[0];
    box.innerHTML = (sb ? '<p class="nm-stop">' + esc(s.name) + ' can\'t be matched yet: ' + esc(sb) + '.</p>' : '') + list.map(function (x) {
      var w = Math.max(0, Math.min(100, (x.sc.total + 4) * 7));
      return '<div class="nm-m' + (x.b ? ' blocked' : '') + '"><div class="nm-mt"><b>' + esc(x.m.name) + '</b>' + (top && top.m.id === x.m.id && !sb ? chip('Top suggestion', 'nm-ok') : '') +
        '<span>' + esc(x.m.job) + ' · ' + esc(x.m.boro) + ' · ' + esc(x.m.langs.join(', ')) + '</span></div>' +
        '<div class="nm-bar"><i style="width:' + w + '%"></i><span>' + x.sc.total + ' pts</span></div>' +
        '<ul class="nm-why">' + x.sc.parts.map(function (p) { return '<li class="' + (p[1] < 0 ? 'neg' : '') + '">' + esc(p[0]) + ' <b>' + (p[1] > 0 ? '+' : '') + p[1] + '</b></li>'; }).join('') + '</ul>' +
        (x.b ? '<em>' + esc(x.b) + '</em>' : (sb ? '' : '<button class="btn primary sm" data-match="' + x.m.id + '">Match</button>')) + '</div>';
    }).join('');
  }
  function recs(s, m) {
    var yr = 'Mentoring 2027';
    if (model === 'npc') return [
      ['Contact Contact Relationship', m.name + ' → ' + s.name + ', role Mentor'],
      ['Contact Contact Relationship', s.name + ' → ' + m.name + ', role Mentee (inverse, created automatically)'],
      ['Program Enrollment', s.name + ' in ' + yr + ', status Active'],
      ['Program Cohort Member', s.name + ' in cohort 2027'],
      ['Benefit Assignment', s.name + ' → Mentor meetings, twice a month'],
      ['Job Position Assignment', m.name + ' → Job Position Mentor, 2027']
    ];
    return [
      ['Relationship (npe4__Relationship__c)', m.name + ' → ' + s.name + ', type Mentor'],
      ['Relationship (reciprocal)', s.name + ' → ' + m.name + ', type Mentee, created by NPSP'],
      ['Program Engagement (PMM)', s.name + ' in ' + yr + ', Cohort field = 2027'],
      ['Service Participant (PMM)', s.name + ' → Mentor meetings'],
      ['Volunteer Hours (V4S)', m.name + ' → Volunteer Job Mentor 2027, status Confirmed']
    ];
  }
  function renderLog() {
    var box = root.querySelector('#nm-log');
    if (!log.length) { box.innerHTML = '<p class="muted">Nothing yet. Make a match, sign a consent, or finish a review.</p>'; return; }
    box.innerHTML = log.slice().reverse().map(function (e) {
      if (e.kind === 'match') {
        var r = recs(e.s, e.m);
        return '<div class="nm-ev"><p class="nm-evh"><b>' + esc(e.s.name) + ' matched with ' + esc(e.m.name) + '</b><span>' + (model === 'npc' ? r.length + ' records, all standard objects' : r.length + ' records across NPSP, PMM, and V4S') + '</span></p>' +
          '<table><tbody>' + r.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join('') +
          '<tr class="tool"><td>DocuSign</td><td>Match agreement sent to ' + esc(e.s.guardian) + ' and ' + esc(e.m.name) + '; DocuSign Status linked to the relationship</td></tr>' +
          '<tr class="tool"><td>Mailchimp</td><td>' + esc(e.m.name) + ' tagged matched-2027 for the mentor update emails</td></tr></tbody></table></div>';
      }
      return '<div class="nm-ev"><p class="nm-evh"><b>' + esc(e.text) + '</b><span>' + esc(e.sub) + '</span></p></div>';
    }).join('');
  }
  function render() { renderStudents(); renderMentors(); renderLog(); }

  root.addEventListener('click', function (ev) {
    var t = ev.target.closest('button'); if (!t) return;
    if (t.dataset.model) { model = t.dataset.model; root.querySelectorAll('[data-model]').forEach(function (b) { b.classList.toggle('on', b === t); }); renderLog(); return; }
    if (t.id === 'nm-reset') { reset(); return; }
    if (t.dataset.s) { sel = t.dataset.s; render(); return; }
    if (t.dataset.sign) {
      var s = S.filter(function (x) { return x.id === t.dataset.sign; })[0]; s.consent = 'Signed';
      log.push({kind: 'note', text: 'DocuSign: ' + s.guardian + ' signed consent for ' + s.name, sub: 'Envelope completed; DocuSign Status updated; signed PDF saved to the application; flow marks consent complete'});
      sel = s.id; render(); return;
    }
    if (t.dataset.rev) {
      var s2 = S.filter(function (x) { return x.id === t.dataset.rev; })[0]; s2.reviews[1] = 4;
      log.push({kind: 'note', text: 'Second review submitted for ' + s2.name, sub: model === 'npc' ? 'Application Form Evaluation saved; flow sets the application to Approved' : 'Review record saved; flow sets the Application to Approved'});
      sel = s2.id; render(); return;
    }
    if (t.dataset.match) {
      var st = S.filter(function (x) { return x.id === sel; })[0], mt = M.filter(function (x) { return x.id === t.dataset.match; })[0];
      if (studentBlock(st) || mentorBlock(mt)) return;
      pairs[st.id] = mt.id; log.push({kind: 'match', s: st, m: mt}); render();
    }
  });
  reset();
})();
