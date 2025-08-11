
function param(k){ return new URLSearchParams(location.search).get(k)||''; }
document.getElementById('to').value = param('to');
document.getElementById('subj').value = param('subj') || 'Your free live class';
document.getElementById('body').value = param('body') || '';
document.getElementById('copy').addEventListener('click', async ()=>{
  const text = `To: ${document.getElementById('to').value}\nSubject: ${document.getElementById('subj').value}\n\n${document.getElementById('body').value}`;
  await navigator.clipboard.writeText(text); alert('Copied draft email to clipboard!');
});
