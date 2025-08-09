async function postJSON(url, data){
  const resp = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  if(!resp.ok){
    const txt = await resp.text();
    throw new Error('Server error: ' + resp.status + ' - ' + txt);
  }
  return resp.json();
}

document.getElementById('predictBtn').addEventListener('click', async ()=>{
  const home = document.getElementById('homeInput').value.trim();
  const away = document.getElementById('awayInput').value.trim();
  const date = document.getElementById('dateInput').value || null;
  if(!home || !away){ alert('لازم تدخل اسم المضيف والضيف'); return; }

  const btn = document.getElementById('predictBtn');
  btn.disabled = true; btn.textContent = '...جارٍ التوقع';

  try {
    const data = await postJSON('/api/predict', {home, away, date});
    showResult(data);
  } catch(err){
    alert(err.message);
  } finally {
    btn.disabled = false; btn.textContent = 'توقّع أونلاين';
  }
});

function showResult(pred){
  const resDiv = document.getElementById('resultProb');
  resDiv.innerHTML = '';
  const probEntries = Object.entries(pred.probabilities || {});
  for(const [k,v] of probEntries){
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `<strong>${k}</strong><span>${(v*100).toFixed(1)}%</span>`;
    resDiv.appendChild(el);
  }

  const cc = document.getElementById('cardsCorners');
  cc.innerHTML = '';
  const makeLine = (title, total, h, a) => {
    const el = document.createElement('div'); el.className='item';
    el.innerHTML = `<div>${title}</div><div>إجمالي ${total.toFixed(2)} — مضيف ${h.toFixed(1)}, ضيف ${a.toFixed(1)}</div>`;
    return el;
  };
  cc.appendChild(makeLine('الكروت — شوط 1', pred.y_h1_total, pred.y_h1_home, pred.y_h1_away));
  cc.appendChild(makeLine('الكروت — شوط 2', pred.y_h2_total, pred.y_h2_home, pred.y_h2_away));
  cc.appendChild(makeLine('الركنيات — شوط 1', pred.c_h1_total, pred.c_h1_home, pred.c_h1_away));
  cc.appendChild(makeLine('الركنيات — شوط 2', pred.c_h2_total, pred.c_h2_home, pred.c_h2_away));

  const fdiv = document.getElementById('features');
  fdiv.innerHTML = `<pre>${JSON.stringify(pred.meta || {}, null, 2)}</pre>`;
}

// register service worker for PWA offline caching
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('/sw.js').catch(()=>{ /* ignore */ });
  });
}
