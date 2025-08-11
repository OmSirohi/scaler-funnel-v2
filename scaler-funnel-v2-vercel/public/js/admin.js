
async function loadLeads(){ const res = await fetch('/api/leads'); return res.json(); }
async function render(){
  const leads = await loadLeads();
  const filter = document.getElementById('filter').value;
  const tbody = document.querySelector('#tbl tbody'); tbody.innerHTML='';
  leads.filter(l=>!filter || l.grade===filter).forEach(l=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${l.email||''}</td><td>${l.status||''}</td><td>${l.years||''}</td><td>${l.track||''}</td><td>${l.urgency||''}</td><td>${l.slot||''}</td><td>${l.grade}</td><td>${new Date(l.created).toLocaleString()}</td>`;
    tbody.appendChild(tr);
  });
}
document.getElementById('filter').addEventListener('change', render);
document.getElementById('clear').addEventListener('click', async ()=>{
  await fetch('/api/leads', { method: 'DELETE' }); render();
});
render();
