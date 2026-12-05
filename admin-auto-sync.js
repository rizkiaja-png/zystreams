/* Add after the original admin script, before </body>. */
(() => {
  const mount=document.querySelector('main.layout > div');
  const select=document.getElementById('site-id-select');
  if(!mount||!select||typeof db==='undefined') return;
  const card=document.createElement('section');card.className='card card-highlight';
  card.innerHTML=`<div class="card-title"><span>Auto Stream Sync</span><span id="zy-sync-state" style="font-size:.74rem;color:#a78bfa">CONNECTING</span></div>
  <div class="hint" style="margin:0 0 12px">Fanverse API → Firebase · polling server · perubahan sumber terotorisasi</div>
  <div id="zy-sync-event" style="font-weight:700;margin-bottom:8px">—</div>
  <div id="zy-sync-detail" style="font-size:.82rem;color:var(--text-gray);white-space:pre-wrap;overflow-wrap:anywhere">Menunggu data sinkronisasi…</div>
  <div id="zy-sync-time" class="hint"></div>`;
  mount.prepend(card);
  const by=id=>document.getElementById(id);
  let ref,listener,last=0;
  function renderTime(){by('zy-sync-time').textContent=last?`Pemeriksaan terakhir: ${new Date(last).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})} WIB${Date.now()-last>120000?' · worker mungkin offline':''}`:'Belum ada pemeriksaan.';}
  function bind(){if(ref&&listener)ref.off('value',listener);last=0;by('zy-sync-state').textContent='CONNECTING';by('zy-sync-event').textContent='—';by('zy-sync-detail').textContent='Menunggu data sinkronisasi…';renderTime();ref=db.ref(`autoSync/${select.value}`);listener=snap=>{const d=snap.val();if(!d){by('zy-sync-state').textContent='NOT CONFIGURED';return;}by('zy-sync-state').textContent=d.state||'UNKNOWN';by('zy-sync-event').textContent=d.metadata?.title||'—';by('zy-sync-detail').textContent=[`KICK: ${d.kickPresent?'Terdeteksi':'Kosong'}`,`Backup: ${d.backupPresent?'Ada':'Tidak ada'}`,`Auto source: ${d.sourceSyncEnabled?'ON':'OFF'}`,`Field berubah: ${Object.values(d.changedFields||{}).join(', ')||'—'}`,`Mulai: ${d.metadata?.start?new Date(d.metadata.start).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB':'—'}`].join('\n');last=d.checkedAt||0;renderTime();};ref.on('value',listener,()=>{by('zy-sync-state').textContent='READ DENIED';});}
  select.addEventListener('change',bind);bind();setInterval(renderTime,15000);
})();
