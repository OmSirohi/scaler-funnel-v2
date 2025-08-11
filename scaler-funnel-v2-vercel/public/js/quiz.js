
async function postJSON(url, data){
  const res = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  if(!res.ok) throw new Error('Request failed'); return res.json();
}
document.getElementById("quiz").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const saved = await postJSON('/api/leads', data);
  document.getElementById('leadScore').textContent = saved.grade;
  const recs = {'Data/AI':{title:'Roadmap to Data Engineering',body:'Master pipelines to warehousing. Great for Data/AI roles.',chips:['SQL','ETL','Airflow','Cloud'],url:'https://www.scaler.com/event/roadmap-to-data-engineering-6a/'},'Backend':{title:'Systems Design for Backend',body:'APIs, DBs, caching, scaling patterns.',chips:['APIs','DBs','Caching','Design'],url:'https://www.scaler.com/'},'Frontend':{title:'Modern Frontend Foundations',body:'React, performance and UX.',chips:['React','Perf','UX'],url:'https://www.scaler.com/'} };
  const rec = recs[data.track];
  document.getElementById('recTitle').textContent = rec.title;
  document.getElementById('recBody').textContent = rec.body;
  const chips = document.getElementById('recChips'); chips.innerHTML=''; rec.chips.forEach(c=>{const s=document.createElement('span');s.className='badge';s.textContent=c;chips.appendChild(s);});
  document.getElementById('joinBtn').href = rec.url;
  const emailBtn = document.getElementById('emailBtn');
  emailBtn.addEventListener('click', async (ev)=>{
    ev.preventDefault();
    const draft = await postJSON('/api/email/draft', { email: data.email, track: data.track, grade: saved.grade, classUrl: rec.url });
    const params = new URLSearchParams({ to:data.email, subj:draft.subject, body:draft.body });
    location.href = 'email.html?'+params.toString();
  });
  document.getElementById('result').style.display='block';
});
