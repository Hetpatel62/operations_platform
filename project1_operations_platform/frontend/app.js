// Minimal vanilla JS single-file app to avoid large React setup in this demo.
const api = (path, opts={}) => fetch('http://localhost:4000' + path, opts).then(r=>r.json());

function el(tag, attrs={}, ...children){
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=> e.setAttribute(k,v));
  children.flat().forEach(c => {
    e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return e;
}

async function loadLogs(){
  const logs = await api('/api/logs');
  const list = document.getElementById('logs');
  list.innerHTML = '';
  logs.forEach(l => {
    list.appendChild(el('div',{}, `[${l.level}] ${l.message} — ${l.created_at}`));
  });
}

async function loadContent(){
  const c = await api('/api/content');
  document.getElementById('banner').textContent = c.banner || 'No banner set';
}

async function init(){
  document.body.appendChild(el('h1',{}, 'Digital Ops Platform — Demo'));
  const banner = el('div',{id:'banner', style:'padding:8px;border:1px solid #ddd; margin-bottom:10px;'}, 'Loading...');
  document.body.appendChild(banner);

  const logsTitle = el('h2',{}, 'Recent Logs');
  document.body.appendChild(logsTitle);
  const logs = el('div',{id:'logs'}, 'Loading logs...');
  document.body.appendChild(logs);

  const reloadBtn = el('button',{}, 'Reload Logs');
  reloadBtn.onclick = loadLogs;
  document.body.appendChild(reloadBtn);

  // Manual log submit
  const input = el('input',{id:'logmsg', placeholder:'Log message', style:'margin-left:8px;'});
  const send = el('button',{}, 'Send Log');
  send.onclick = async () => {
    const msg = document.getElementById('logmsg').value;
    await fetch('http://localhost:4000/api/logs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({level:'INFO',message:msg})});
    loadLogs();
  };
  document.body.appendChild(input);
  document.body.appendChild(send);

  loadContent();
  loadLogs();
}

window.addEventListener('load', init);
