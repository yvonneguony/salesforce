// Migration demos: planner, dedupe, reconciliation. All organizations, people, and numbers are fictional.
(function () {
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  // ---------------------------------------------------------------- planner
  var P = {
    npsp: {name:'NPSP (with PMM and V4S)', what:'An existing Salesforce org moving to Nonprofit Cloud. Same platform, different data model.',
      scores:[['Data model gap',4],['History to keep',4],['Duplicate risk',2],['Integrations to redo',4]],
      map:[['Household Account + Contact','Person Account, Household group, Account Contact Relationship'],['Opportunity + Payment','Gift Transaction'],['Recurring Donation','Gift Commitment + schedule'],['GAU Allocation','Gift Transaction Designation'],['Relationship, Affiliation','Contact Contact / Account Contact Relationship'],['PMM Program Engagement, Service Delivery','Program Enrollment, Benefit Disbursement'],['V4S Volunteer Hours','Job Position Assignment']],
      risks:['Person Accounts can\'t be turned on in the NPSP org, so this means a new org.','Rollups are recalculated, not copied; totals will look wrong until they run.','Every connected app needs its Nonprofit Cloud setup.','Reports and dashboards all need rebuilding.'],
      order:['Setup records','Business Accounts','Person Accounts','Groups and relationships','Gift Commitments','Gift Transactions','Designations and soft credits','Program and volunteer records','Activities and files','Recalculate rollups']},
    re: {name:'Raiser\'s Edge NXT (Blackbaud)', what:'A mature fundraising database moving to Salesforce for the first time.',
      scores:[['Data model gap',3],['History to keep',5],['Duplicate risk',3],['Integrations to redo',3]],
      map:[['Constituent (individual)','Person Account'],['Constituent (organization)','Business Account'],['Relationships','Account Contact / Contact Contact Relationship'],['Gift','Gift Transaction; pledges as Gift Commitment'],['Recurring gift','Gift Commitment + schedule'],['Fund','Gift Designation'],['Campaign and Appeal','Campaign, with appeals as child campaigns'],['Package','Outreach source code or a field on the gift'],['Actions','Tasks and Events']],
      risks:['The Campaign, Fund, Appeal, and Package structure has to be redesigned, not copied.','Decades of history: decide what moves and what is archived.','Soft credits and matching gifts need their own mapping.','Finance may post from Raiser\'s Edge to Financial Edge; that link has to be replaced.'],
      order:['Campaigns, designations, source codes','Organizations','Individuals','Relationships','Pledges and recurring gifts','Gifts','Soft credits','Actions and notes']},
    apricot: {name:'Apricot (Bonterra)', what:'Case and program data from a forms-based system, with participants and their service records.',
      scores:[['Data model gap',4],['History to keep',3],['Duplicate risk',3],['Integrations to redo',1]],
      map:[['Tier 1 participant profile','Person Account'],['Guardian fields on the profile','Separate Person Account in a Household group, role Guardian'],['Program enrollment form','Program Enrollment'],['Attendance or service form','Benefit Disbursement on a Benefit Session'],['Case notes form','Interaction Summary'],['Assessment form','Custom score object, or assessment'],['Referral form','Referral']],
      risks:['Data comes out one form at a time; each Tier 2 export carries the parent record ID, which is how records are linked back.','Some system fields, like created date, may not come out of the archive export.','Case notes are sensitive: test access before loading.','Dropdown values drift over years and need cleaning.'],
      order:['Programs, benefits, sessions','Participants','Guardians and household groups','Enrollments','Attendance','Case notes','Assessments and referrals']},
    keela: {name:'Keela', what:'A small-shop donor CRM with contacts, donations, tags, and email.',
      scores:[['Data model gap',2],['History to keep',3],['Duplicate risk',4],['Integrations to redo',2]],
      map:[['Contact','Person Account'],['Organization','Business Account'],['Donation','Gift Transaction'],['Recurring donation','Gift Commitment + schedule'],['Fund or designation','Gift Designation'],['Tags','Campaign membership or Interest Tags'],['Email subscription status','Email opt-out fields']],
      risks:['Tags were used for many things; decide what each one becomes.','Email opt-outs must survive the move.','Households were informal: decide who needs one.','The same donor often also exists in the giving platform.'],
      order:['Designations and campaigns','Organizations','People','Household groups','Recurring gifts','Donations','Tags and opt-outs']},
    gl: {name:'Give Lively', what:'Online giving history and monthly donors from the donation platform.',
      scores:[['Data model gap',2],['History to keep',2],['Duplicate risk',5],['Integrations to redo',4]],
      map:[['Donor (email, name, address)','Matched to an existing Person Account by email first'],['Donation line item','Gift Transaction'],['Original, gross, fee, and net amounts','Gross as the gift amount; fee and net in their own fields'],['Monthly donation','Gift Commitment + schedule'],['Campaign or page','Campaign'],['Donation ID','External ID on the Gift Transaction']],
      risks:['Give Lively\'s Salesforce app is built for NPSP; plan how new gifts will reach Nonprofit Cloud.','Many donors also exist in the donor CRM, under a different email.','Gross vs net: finance and development must agree which number is "the gift".','Monthly donors need the right next charge date.'],
      order:['Campaigns','Match donors to people already loaded','Create the rest','Monthly commitments','Donation history','Turn on the new sync']},
    sheets: {name:'Spreadsheets and Mailchimp', what:'A small team moving off shared spreadsheets, with Mailchimp for email.',
      scores:[['Data model gap',3],['History to keep',1],['Duplicate risk',5],['Integrations to redo',2]],
      map:[['Each spreadsheet tab','A table: people, organizations, events, gifts'],['A person row','Person Account'],['Columns like "Board? Y/N"','Account Contact Relationship or a role'],['Event sign-up sheets','Campaign + Campaign Members'],['Mailchimp audience','Person Accounts with email opt-out, synced back']],
      risks:['No unique IDs: matching is by name and email, so dedupe first.','Columns mean different things to different people.','Unsubscribes in Mailchimp must win.','The real risk is adoption: people keep their spreadsheets.'],
      order:['Agree columns and meanings','Dedupe in the spreadsheet','Organizations','People','Relationships and roles','Events and sign-ups','Connect Mailchimp']}
  };
  var pl = document.getElementById('mig-planner');
  if (pl) {
    var cur = 'apricot';
    var tabs = pl.querySelector('.mp-tabs');
    tabs.innerHTML = Object.keys(P).map(function (k) { return '<button class="chip" data-src="' + k + '">' + esc(P[k].name) + '</button>'; }).join('');
    var draw = function () {
      var p = P[cur], tot = p.scores.reduce(function (a, s) { return a + s[1]; }, 0), lvl = tot >= 15 ? 'High' : tot >= 11 ? 'Moderate' : 'Lower';
      tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.src === cur); });
      pl.querySelector('.mp-body').innerHTML =
        '<p class="mp-what"><b>' + esc(p.name) + ' → Nonprofit Cloud.</b> ' + esc(p.what) + '</p>' +
        '<div class="mp-grid"><div class="mp-card"><h4>Effort</h4><p class="mp-lvl mp-' + lvl.toLowerCase() + '">' + lvl + ' <span>' + tot + ' / 20</span></p>' +
        p.scores.map(function (s) { return '<div class="mp-sc"><span>' + esc(s[0]) + '</span><i>' + '<b></b>'.repeat(s[1]) + '<em></em>'.repeat(5 - s[1]) + '</i></div>'; }).join('') + '</div>' +
        '<div class="mp-card"><h4>Load order</h4><ol>' + p.order.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol></div></div>' +
        '<div class="mp-card"><h4>Object mapping</h4><table><thead><tr><th>' + esc(p.name) + '</th><th>Nonprofit Cloud</th></tr></thead><tbody>' + p.map.map(function (m) { return '<tr><td>' + esc(m[0]) + '</td><td>' + esc(m[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="mp-card mp-risk"><h4>Risks I\'d plan for</h4><ul>' + p.risks.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
    };
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cur = b.dataset.src; draw(); } });
    draw();
  }

  // ---------------------------------------------------------------- dedupe
  var dd = document.getElementById('mig-dedupe');
  if (dd) {
    var REC = [
      {src:'Keela', id:'K-20311', name:'Maria L. Gonzalez', email:'maria.gonzalez@example.org', phone:'(212) 555-0147', addr:'41 Grand St Apt 3, Brooklyn, NY', note:'Tags: Gala 2024, Monthly newsletter · 9 donations'},
      {src:'Give Lively', id:'GL-88412', name:'Maria Gonzalez', email:'MGonzalez@Example.com', phone:'', addr:'41 Grand Street #3, Brooklyn NY 11211', note:'6 online donations · $25 monthly since 2024'},
      {src:'Apricot', id:'APR-1057', name:'Gonzalez, Maria', email:'', phone:'212.555.0147', addr:'41 Grand St. Apt. 3, Brooklyn', note:'Guardian of participant Lucas Gonzalez (Life Skills, Job Skills)'}
    ];
    var step = 0;
    var norm = function (r) {
      var n = r.name.indexOf(',') > -1 ? r.name.split(',')[1].trim() + ' ' + r.name.split(',')[0].trim() : r.name.replace(/ [A-Z]\. /, ' ');
      return {name:n, email:r.email.toLowerCase(), phone:r.phone.replace(/\D/g, ''), addr:r.addr.toLowerCase().replace(/street/g, 'st').replace(/apartment|apt\.?|#/g, 'apt').replace(/[.,]/g, '').replace(/ny 11211/, 'ny').replace(/\s+/g, ' ').replace(/ brooklyn( ny)?$/, ' brooklyn ny')};
    };
    var render = function () {
      var cards = REC.map(function (r) {
        var n = norm(r);
        var show = step >= 1 ? n : r;
        return '<div class="dd-rec' + (step >= 3 ? ' merged' : '') + '"><p class="dd-src">' + esc(r.src) + ' · ' + esc(r.id) + '</p>' +
          '<dl><dt>Name</dt><dd>' + esc(show.name || '—') + '</dd><dt>Email</dt><dd>' + esc(show.email || '—') + '</dd><dt>Phone</dt><dd>' + esc(show.phone || '—') + '</dd><dt>Address</dt><dd>' + esc(show.addr || '—') + '</dd></dl><p class="dd-note">' + esc(r.note) + '</p></div>';
      }).join('');
      var mid = '';
      if (step >= 2) mid = '<div class="dd-match"><b>Match found: 3 records, one person</b><ul>' +
        '<li>Keela ↔ Apricot: same phone and same address <span class="dd-lv">strong</span></li>' +
        '<li>Keela ↔ Give Lively: same name and address, different email <span class="dd-lv">likely</span></li>' +
        '<li>Give Lively ↔ Apricot: same name and address <span class="dd-lv">likely</span></li></ul><p>Rule: phone or email plus address, reviewed by a person before merging.</p></div>';
      var gold = '';
      if (step >= 3) gold = '<div class="dd-gold"><p class="dd-src">Nonprofit Cloud · Person Account</p><h4>Maria Gonzalez</h4><table><tbody>' +
        '<tr><td>Email</td><td>maria.gonzalez@example.org</td><td>Keela: most recent gift and newsletter address</td></tr>' +
        '<tr><td>Other email</td><td>mgonzalez@example.com</td><td>Kept so Give Lively gifts still match</td></tr>' +
        '<tr><td>Phone</td><td>(212) 555-0147</td><td>Keela and Apricot agree</td></tr>' +
        '<tr><td>Address</td><td>41 Grand St, Apt 3, Brooklyn, NY 11211</td><td>Most complete version</td></tr>' +
        '<tr><td>Household</td><td>Gonzalez Household: Maria (Guardian), Lucas (Participant)</td><td>From Apricot</td></tr>' +
        '<tr><td>Giving</td><td>15 Gift Transactions; 1 Gift Commitment, $25 monthly</td><td>9 from Keela, 6 from Give Lively</td></tr>' +
        '<tr><td>Legacy IDs</td><td>K-20311 · GL-88412 · APR-1057</td><td>Every source ID kept</td></tr></tbody></table></div>';
      dd.querySelector('.dd-recs').innerHTML = cards;
      dd.querySelector('.dd-out').innerHTML = mid + gold;
      dd.querySelectorAll('[data-step]').forEach(function (b) { b.classList.toggle('on', +b.dataset.step === step); b.disabled = +b.dataset.step > step + 1; });
    };
    dd.addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) { step = +b.dataset.step; render(); } });
    render();
  }

  // ---------------------------------------------------------------- reconciliation
  var rc = document.getElementById('mig-recon');
  if (rc) {
    var YRS = ['2023', '2024', '2025'], FUNDS = ['Unrestricted', 'Job Skills', 'Life Skills', 'Gala'];
    var SRC = {'2023':[61200, 18500, 12400, 41800], '2024':[64750, 21000, 15200, 46300], '2025':[70180, 24600, 16900, 52400]};
    var DIFF = {
      t1: {'2023|Unrestricted':[2500, 'A $2,500 restricted gift was loaded with no designation, so it landed in Unrestricted.'],
           '2023|Job Skills':[-2500, 'The same $2,500 gift, missing from Job Skills.'],
           '2024|Unrestricted':[1140, 'Twelve Give Lively gifts were also typed into Keela by hand and loaded twice.'],
           '2025|Unrestricted':[-318, 'Give Lively gifts were loaded at net. Gross is the gift; fees go in their own field.'],
           '2025|Gala':[-750, 'Three gala sponsorships paid by check were still in an unposted batch in Keela.']},
      t2: {'2025|Gala':[-750, 'Still missing: the check batch was posted in Keela after the export.']},
      fin: {}
    };
    var load = 't1';
    var money = function (n) { return '$' + Math.abs(n).toLocaleString('en-US'); };
    var draw2 = function () {
      var d = DIFF[load], bad = Object.keys(d).length;
      var rows = YRS.map(function (y) {
        return '<tr><th>' + y + '</th>' + FUNDS.map(function (f, i) {
          var s = SRC[y][i], df = d[y + '|' + f], t = s + (df ? df[0] : 0);
          return '<td class="' + (df ? 'bad' : 'good') + '"' + (df ? ' data-why="' + esc(df[1]) + '" tabindex="0"' : '') + '><span class="rs">' + money(s) + '</span><span class="rt">' + money(t) + '</span>' + (df ? '<em>' + (df[0] > 0 ? '+' : '−') + money(df[0]) + '</em>' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('');
      rc.querySelector('.rc-table').innerHTML = '<table><thead><tr><th></th>' + FUNDS.map(function (f) { return '<th>' + f + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>';
      rc.querySelector('.rc-sum').innerHTML = bad ? '<b class="rc-bad">' + bad + ' cell' + (bad > 1 ? 's' : '') + ' don\'t match.</b> Click a red cell to see why.' : '<b class="rc-good">Every year and fund matches to the dollar.</b> Finance signs off.';
      rc.querySelector('.rc-why').innerHTML = bad ? '<ul>' + Object.keys(d).map(function (k) { return '<li><b>' + k.replace('|', ', ') + ':</b> ' + esc(d[k][1]) + '</li>'; }).join('') + '</ul>' : '';
      rc.querySelectorAll('[data-load]').forEach(function (b) { b.classList.toggle('on', b.dataset.load === load); });
    };
    rc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-load]'); if (b) { load = b.dataset.load; draw2(); return; }
      var c = e.target.closest('td.bad'); if (c) { rc.querySelectorAll('.rc-why li').forEach(function (li) { li.classList.toggle('hl', li.textContent.indexOf(c.dataset.why) > -1); }); }
    });
    draw2();
  }
})();
