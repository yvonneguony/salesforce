// Speaker finder demo. Fictional data from sample-data.js.
{
  const root = document.getElementById('speaker-demo');
  const S = window.SAMPLE;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const TOPICS = [...new Set(S.people.flatMap(p => p.topics))].sort();
  const STATES = [...new Set(S.people.map(p => p.state))].sort();
  let topics = new Set(), q = '', st = '', onlySpeakers = true, chosen = new Set(), opened = null, msg = '';

  root.querySelector('#sf-topics').innerHTML = TOPICS.map(t => `<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  root.querySelector('#sf-state').innerHTML = '<option value="">All states</option>' + STATES.map(s => `<option>${s}</option>`).join('');
  root.querySelector('#sf-camp').innerHTML = S.campaigns.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  root.querySelector('#sf-topics').onclick = e => { const t = e.target.dataset.t; if (!t) return; topics.has(t) ? topics.delete(t) : topics.add(t); e.target.classList.toggle('on'); render(); };
  root.querySelector('#sf-q').oninput = e => { q = e.target.value.trim().toLowerCase(); render(); };
  root.querySelector('#sf-state').onchange = e => { st = e.target.value; render(); };
  root.querySelector('#sf-only').onchange = e => { onlySpeakers = e.target.checked; render(); };
  root.querySelector('#sf-add').onclick = () => {
    const c = S.campaigns.find(x => x.id === root.querySelector('#sf-camp').value);
    c.people = c.people || [];
    const fresh = [...chosen].filter(id => !c.people.includes(id));
    c.people.push(...fresh);
    msg = `Added ${fresh.length} contact${fresh.length === 1 ? '' : 's'} to "${esc(c.name)}" as Invited Speaker.` + (chosen.size - fresh.length ? ` Skipped ${chosen.size - fresh.length} already there.` : '');
    chosen.clear(); render();
  };

  function render() {
    const list = S.people.filter(p =>
      (!onlySpeakers || p.speaker) && (!st || p.state === st) &&
      (!topics.size || p.topics.some(t => topics.has(t))) &&
      (!q || (p.name + ' ' + p.org + ' ' + p.title + ' ' + p.topics.join(' ')).toLowerCase().includes(q)));
    root.querySelector('#sf-count').textContent = `${list.length} of ${S.people.length} contacts`;
    root.querySelector('.sf-grid').innerHTML = list.map(p => `
      <div class="sf-card${chosen.has(p.id) ? ' on' : ''}">
        <div class="sf-top"><b>${esc(p.name)}</b>${p.speaker ? '<span class="badge">Speaker</span>' : ''}</div>
        <div class="muted">${esc(p.title)}, ${esc(p.org)} · ${p.state}</div>
        <ul class="tags">${p.topics.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="sf-act"><label><input type="checkbox" data-id="${p.id}"${chosen.has(p.id) ? ' checked' : ''}> Select</label><button class="link" data-open="${p.id}">Open contact</button></div>
        ${opened === p.id ? `<p class="path">Opens <code>/lightning/r/Contact/${p.id}/view</code></p>` : ''}
      </div>`).join('') || '<p class="muted">No one matches. Try fewer filters.</p>';
    root.querySelectorAll('.sf-grid input').forEach(i => i.onchange = () => { i.checked ? chosen.add(i.dataset.id) : chosen.delete(i.dataset.id); msg = ''; render(); });
    root.querySelectorAll('.sf-grid [data-open]').forEach(b => b.onclick = () => { opened = opened === b.dataset.open ? null : b.dataset.open; render(); });
    const bar = root.querySelector('.sf-bar');
    bar.hidden = !chosen.size && !msg;
    root.querySelector('#sf-n').textContent = chosen.size ? `${chosen.size} selected` : '';
    root.querySelector('#sf-add').disabled = !chosen.size;
    root.querySelector('#sf-msg').innerHTML = msg;
  }
  render();
}
