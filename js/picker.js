// Import tool picker
{
  const root = document.getElementById('picker');
  const q = id => root.querySelector(id);
  function go() {
    const n = +q('#pk-n').value, obj = q('#pk-obj').value, op = q('#pk-op').value, repeat = q('#pk-rep').checked;
    let tool = 'Data Import Wizard', why = [];
    if (n > 50000) { tool = 'Data Loader'; why.push('there are more than 50,000 records'); }
    if (obj === 'Opportunity' || obj === 'Other standard object') { tool = 'Data Loader'; why.push(obj === 'Opportunity' ? 'the wizard does not import Opportunities' : 'the wizard covers only some standard objects'); }
    if (op === 'delete') { tool = 'Data Loader'; why.push('the wizard cannot delete'); }
    if (op === 'export') { tool = 'Data Loader (or a report export for small sets)'; why.push('the wizard only imports'); }
    if (repeat) { tool = 'Data Loader (command line, scheduled)'; why.push('it needs to run on a schedule'); }
    if (obj === 'Campaign Member' && tool === 'Data Import Wizard') why.push('match on Contact ID from a report export, since the campaign member import matches on Salesforce ID');
    if (!why.length) why.push('a small, one-time load of an object the wizard supports, with built-in duplicate matching');
    q('#pk-out').innerHTML = `<p><b>${tool}</b></p><p class="muted">Because ${why.join(', ')}.</p>`;
  }
  root.querySelectorAll('input,select').forEach(e => e.oninput = go);
  go();
}
