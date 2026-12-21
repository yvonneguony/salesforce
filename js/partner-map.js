// Partner map demo. Fictional data from sample-data.js.
{
  const root = document.getElementById('partner-demo');
  const S = window.SAMPLE;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const COLORS = {'University':'#0b5cab','Community college':'#2f8f83','K-12':'#d07a2d','Museum':'#7a4fa3','Nonprofit':'#3d3d3d'};
  const proj = d3.geoAlbersUsa().scale(1300).translate([487.5, 305]);
  const geo = d3.geoPath(proj);
  const miles = (a, b) => d3.geoDistance([a.lon, a.lat], [b.lon, b.lat]) * 3958.8;

  let campaign = null, picked = null, selected = [], brushOn = false, msg = '';

  const svg = d3.select(root.querySelector('.pm-map')).append('svg').attr('viewBox', '-60 0 1020 620');
  svg.append('g').selectAll('path').data(US_STATES).join('path').attr('d', d => d.p).attr('class', 'st');
  const ring = svg.append('path').attr('class', 'ring');
  const gBrush = svg.append('g').attr('class', 'brush');
  const dots = svg.append('g').selectAll('circle').data(S.partners).join('circle')
    .attr('r', 7).attr('cx', d => proj([d.lon, d.lat])[0]).attr('cy', d => proj([d.lon, d.lat])[1])
    .attr('fill', d => COLORS[d.type]).attr('class', 'dot')
    .on('click', (e, d) => { picked = d; selected = []; msg=''; if (brushOn) gBrush.call(brush.move, null); render(); });
  dots.append('title').text(d => d.name + ', ' + d.city);

  const brush = d3.brush().extent([[-60, 0], [960, 620]]).on('end', ({selection}) => {
    if (!selection) return;
    const [[x0, y0], [x1, y1]] = selection;
    selected = S.partners.filter(d => { const [x, y] = proj([d.lon, d.lat]); return x >= x0 && x <= x1 && y >= y0 && y <= y1; });
    picked = null; msg = ''; render();
  });

  const camSel = root.querySelector('#pm-campaign');
  camSel.innerHTML = '<option value="">None (browsing)</option>' + S.campaigns.map(c => `<option value="${c.id}">${esc(c.name)} · ${esc(c.city)}</option>`).join('');
  camSel.onchange = () => {
    campaign = S.campaigns.find(c => c.id === camSel.value) || null;
    picked = null; msg = '';
    selected = campaign ? S.partners.filter(p => miles(p, campaign) <= campaign.miles).sort((a, b) => miles(a, campaign) - miles(b, campaign)) : [];
    render();
  };
  const brushBtn = root.querySelector('#pm-brush');
  brushBtn.onclick = () => {
    brushOn = !brushOn; brushBtn.classList.toggle('on', brushOn);
    brushBtn.textContent = brushOn ? 'Drawing: drag on the map' : 'Select an area';
    if (brushOn) gBrush.call(brush); else { gBrush.on('.brush', null).selectAll('*').remove(); }
  };
  root.querySelector('.pm-legend').innerHTML = Object.entries(COLORS).map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`).join('');

  function addToCampaign(camId) {
    const c = S.campaigns.find(x => x.id === camId); if (!c) return;
    const fresh = selected.filter(p => !c.members.includes(p.id));
    c.members.push(...fresh.map(p => p.id));
    msg = `Added ${fresh.length} to "${esc(c.name)}" with status Invited.` + (selected.length - fresh.length ? ` Skipped ${selected.length - fresh.length} already in the campaign.` : '');
    render();
  }

  function render() {
    ring.attr('d', campaign ? geo(d3.geoCircle().center([campaign.lon, campaign.lat]).radius(campaign.miles / 69.05)()) : null);
    const selIds = new Set(selected.map(d => d.id));
    dots.classed('dim', d => (selected.length && !selIds.has(d.id)) || (picked && picked.id !== d.id))
        .classed('hit', d => selIds.has(d.id) || (picked && picked.id === d.id));
    const side = root.querySelector('.pm-side');
    if (picked) {
      side.innerHTML = `<p class="k">Account</p><h4>${esc(picked.name)}</h4>
        <dl><dt>Location</dt><dd>${esc(picked.city)}, ${picked.state}</dd><dt>Type</dt><dd>${picked.type}</dd><dt>Partner since</dt><dd>${picked.since}</dd></dl>
        <button class="btn primary sm" id="pm-open">Open in Salesforce</button>
        <p class="path" hidden>Opens <code>/lightning/r/Account/${picked.id}/view</code>. Inside the Visualforce page this is <code>sforce.one.navigateToSObject('${picked.id}')</code>.</p>`;
      side.querySelector('#pm-open').onclick = e => { side.querySelector('.path').hidden = false; e.target.textContent = 'Demo only: link shown below'; };
      return;
    }
    if (!selected.length) {
      side.innerHTML = `<p class="k">Partners</p><h4>${S.partners.length} organizations</h4><p class="muted">Click a dot to see the record. Pick a campaign above to see partners near the event city, or select an area to build a list.</p>`;
      return;
    }
    const camForAdd = campaign ? campaign.id : '';
    side.innerHTML = `<p class="k">${campaign ? 'Within ' + campaign.miles + ' miles of ' + esc(campaign.city) : 'Selected area'}</p><h4>${selected.length} partner${selected.length > 1 ? 's' : ''}</h4>
      <ul class="pm-list">${selected.map(p => `<li><i style="background:${COLORS[p.type]}"></i><span>${esc(p.name)}<small>${esc(p.city)}, ${p.state}${campaign ? ' · ' + Math.round(miles(p, campaign)) + ' mi' : ''}${S.campaigns.some(c => c.id === camForAdd && c.members.includes(p.id)) ? ' · already invited' : ''}</small></span></li>`).join('')}</ul>
      <label class="muted" for="pm-target">Add to campaign</label>
      <div class="row"><select id="pm-target">${S.campaigns.map(c => `<option value="${c.id}"${c.id === camForAdd ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
      <button class="btn primary sm" id="pm-add">Add ${selected.length}</button></div>
      ${msg ? `<p class="ok">${msg}<br><span class="muted">In Salesforce this calls a Flow that creates Campaign Member records, which the event registration flows pick up from there.</span></p>` : ''}`;
    side.querySelector('#pm-add').onclick = () => addToCampaign(side.querySelector('#pm-target').value);
  }
  const q = new URLSearchParams(location.search).get('campaign');
  if (q && S.campaigns.some(c => c.id === q)) { camSel.value = q; camSel.onchange(); } else render();
}
